import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { User } from "firebase/auth";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "@/lib/firebase";
import {
  BLUEPRINT_LIMITS,
  type FeatureKey,
  sanitizePinnedFeatures,
} from "@/lib/featuresCatalog";

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  pinnedFeatures: FeatureKey[];
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileReady: boolean;
  signingIn: boolean;
  authError: string | null;
  justSignedIn: boolean;
  clearJustSignedIn: () => void;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  togglePinFeature: (featureKey: FeatureKey) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function sanitizeProfileStrings(user: User) {
  const rawName = (user.displayName || user.email?.split("@")[0] || "Founder").trim();
  const displayName = rawName.slice(0, BLUEPRINT_LIMITS.MAX_DISPLAY_NAME_LENGTH) || "Founder";
  const email = (user.email || "").trim().slice(0, BLUEPRINT_LIMITS.MAX_EMAIL_LENGTH);
  const photoURL = (user.photoURL || "").trim().slice(0, BLUEPRINT_LIMITS.MAX_PHOTO_URL_LENGTH);
  return { displayName, email, photoURL };
}

function mapAuthErrorMessage(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "Google sign-in window was closed before completing. Please try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.";
    case "auth/cancelled-popup-request":
      return "Another sign-in popup is already open. Please finish or close it first.";
    case "auth/network-request-failed":
      return "Network error while contacting Google. Please check your connection and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Google Sign-In in Firebase Authentication.";
    default:
      return "Unable to sign in with Google right now. Please try again.";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [justSignedIn, setJustSignedIn] = useState(false);
  const syncInFlightRef = useRef<string | null>(null);

  const syncUserProfile = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    if (!BLUEPRINT_LIMITS.ID_PATTERN.test(uid) || uid.length > BLUEPRINT_LIMITS.MAX_ID_LENGTH) {
      return;
    }
    if (syncInFlightRef.current === uid) return;
    syncInFlightRef.current = uid;

    const path = `users/${uid}`;
    const userRef = doc(db, "users", uid);
    const { displayName, email, photoURL } = sanitizeProfileStrings(firebaseUser);

    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        const pinnedFeatures = Array.isArray(data.pinnedFeatures)
          ? sanitizePinnedFeatures(data.pinnedFeatures.map(String))
          : [];

        const nextProfile: UserProfile = {
          uid,
          displayName,
          email,
          photoURL,
          pinnedFeatures,
        };
        setProfile(nextProfile);
        setProfileReady(true);

        if (
          data.displayName !== displayName ||
          data.email !== email ||
          data.photoURL !== photoURL
        ) {
          try {
            await updateDoc(userRef, {
              displayName,
              email,
              photoURL,
              updatedAt: serverTimestamp(),
            });
          } catch (updateError) {
            handleFirestoreError(updateError, OperationType.UPDATE, path);
          }
        }
      } else {
        const defaultPinned: FeatureKey[] = ["automation", "analytics", "validation"];
        try {
          await setDoc(userRef, {
            uid,
            displayName,
            email,
            photoURL,
            pinnedFeatures: defaultPinned,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (createError) {
          handleFirestoreError(createError, OperationType.CREATE, path);
        }
        setProfile({
          uid,
          displayName,
          email,
          photoURL,
          pinnedFeatures: defaultPinned,
        });
        setProfileReady(true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    } finally {
      syncInFlightRef.current = null;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        void syncUserProfile(firebaseUser).catch((err) => {
          console.error("Failed to sync user profile:", err);
          const { displayName, email, photoURL } = sanitizeProfileStrings(firebaseUser);
          setProfile({
            uid: firebaseUser.uid,
            displayName,
            email,
            photoURL,
            pinnedFeatures: ["automation", "analytics", "validation"],
          });
          setProfileReady(true);
        });
      } else {
        setProfile(null);
        setProfileReady(false);
      }
    });
    return unsubscribe;
  }, [syncUserProfile]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await syncUserProfile(result.user);
        setJustSignedIn(true);
        return true;
      }
      return false;
    } catch (err) {
      setAuthError(mapAuthErrorMessage(err));
      return false;
    } finally {
      setSigningIn(false);
    }
  }, [syncUserProfile]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setJustSignedIn(false);
    await signOut(auth);
  }, []);

  const togglePinFeature = useCallback(
    async (featureKey: FeatureKey) => {
      if (!user || !profile) return;
      const exists = profile.pinnedFeatures.includes(featureKey);
      const nextPinned = exists
        ? profile.pinnedFeatures.filter((k) => k !== featureKey)
        : sanitizePinnedFeatures([...profile.pinnedFeatures, featureKey]);

      const previousProfile = profile;
      setProfile({ ...profile, pinnedFeatures: nextPinned });

      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, "users", user.uid), {
          pinnedFeatures: nextPinned,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        setProfile(previousProfile);
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [profile, user]
  );

  const clearJustSignedIn = useCallback(() => setJustSignedIn(false), []);
  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        profileReady,
        signingIn,
        authError,
        justSignedIn,
        clearJustSignedIn,
        clearAuthError,
        signInWithGoogle,
        signOutUser,
        togglePinFeature,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
