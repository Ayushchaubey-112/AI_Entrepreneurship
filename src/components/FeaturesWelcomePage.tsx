import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Loader2,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import {
  BLUEPRINT_LIMITS,
  FEATURES_CATALOG,
  type FeatureKey,
  isFeatureKey,
} from "@/lib/featuresCatalog";
import { cn } from "@/utils/cn";

interface WorkspaceItem {
  id: string;
  ownerId: string;
  featureKey: FeatureKey;
  title: string;
  notes: string;
  status: "active" | "completed";
  createdAtMs: number;
}

type FilterOption = "all" | "pinned" | "Operations" | "Intelligence" | "Growth" | "Governance";

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: "all", label: "All Features" },
  { value: "pinned", label: "Pinned" },
  { value: "Operations", label: "Operations" },
  { value: "Intelligence", label: "Intelligence" },
  { value: "Growth", label: "Growth" },
  { value: "Governance", label: "Governance" },
];

interface FeaturesWelcomePageProps {
  onGoHome: () => void;
}

export function FeaturesWelcomePage({ onGoHome }: FeaturesWelcomePageProps) {
  const {
    user,
    profile,
    authReady,
    profileReady,
    justSignedIn,
    clearJustSignedIn,
    signOutUser,
    togglePinFeature,
  } = useAuth();

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [filter, setFilter] = useState<FilterOption>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<FeatureKey>("automation");
  const [pinBusyKey, setPinBusyKey] = useState<FeatureKey | null>(null);

  // Workspace items state (persisted in Firestore)
  const [items, setItems] = useState<WorkspaceItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemTitle, setItemTitle] = useState("");
  const [itemNotes, setItemNotes] = useState("");
  const [savingItem, setSavingItem] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [formFeedback, setFormFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const uid = user?.uid ?? null;
  const displayName = profile?.displayName || user?.displayName || "Founder";
  const firstName = displayName.trim().split(/\s+/)[0] || "Founder";
  const email = profile?.email || user?.email || "";
  const photoURL = profile?.photoURL || user?.photoURL || "";
  const pinnedFeatures = profile?.pinnedFeatures ?? [];

  const initials = useMemo(() => {
    const parts = displayName.trim().split(/\s+/);
    if (parts.length === 0) return "F";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [displayName]);

  // Move focus to the welcome heading upon arrival so keyboard & screen reader users are greeted immediately
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    headingRef.current?.focus();
  }, []);

  // Subscribe to user's private workspace items only when auth and parent user profile are ready
  useEffect(() => {
    if (!authReady || !profileReady || !uid) {
      return;
    }

    setItemsLoading(true);
    const colPath = `users/${uid}/workspaceItems`;
    const itemsQuery = query(
      collection(db, "users", uid, "workspaceItems"),
      where("ownerId", "==", uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const loaded: WorkspaceItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const featureKey = typeof d.featureKey === "string" && isFeatureKey(d.featureKey) ? d.featureKey : "automation";
          const createdTs = d.createdAt as Timestamp | null | undefined;
          loaded.push({
            id: docSnap.id,
            ownerId: String(d.ownerId || uid),
            featureKey,
            title: String(d.title || ""),
            notes: String(d.notes || ""),
            status: d.status === "completed" ? "completed" : "active",
            createdAtMs: createdTs?.toMillis ? createdTs.toMillis() : Date.now(),
          });
        });
        loaded.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setItems(loaded);
        setItemsLoading(false);
      },
      (error) => {
        setItemsLoading(false);
        handleFirestoreError(error, OperationType.LIST, colPath);
      }
    );

    return unsubscribe;
  }, [authReady, profileReady, uid]);

  const filteredFeatures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FEATURES_CATALOG.filter((feature) => {
      if (filter === "pinned" && !pinnedFeatures.includes(feature.key)) return false;
      if (filter !== "all" && filter !== "pinned" && feature.category !== filter) return false;
      if (!q) return true;
      return (
        feature.title.toLowerCase().includes(q) ||
        feature.summary.toLowerCase().includes(q) ||
        feature.category.toLowerCase().includes(q) ||
        feature.capabilities.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [filter, pinnedFeatures, searchQuery]);

  const selectedFeature = useMemo(
    () => FEATURES_CATALOG.find((f) => f.key === selectedKey) ?? FEATURES_CATALOG[0],
    [selectedKey]
  );

  const featureItems = useMemo(
    () => items.filter((item) => item.featureKey === selectedFeature.key),
    [items, selectedFeature.key]
  );

  const activeCount = useMemo(() => items.filter((i) => i.status === "active").length, [items]);
  const completedCount = useMemo(() => items.filter((i) => i.status === "completed").length, [items]);

  const handleTogglePin = async (featureKey: FeatureKey) => {
    setPinBusyKey(featureKey);
    try {
      await togglePinFeature(featureKey);
    } finally {
      setPinBusyKey(null);
    }
  };

  const handleUseStarter = () => {
    setItemTitle(selectedFeature.starterTitle.slice(0, BLUEPRINT_LIMITS.MAX_TITLE_LENGTH));
    setItemNotes(selectedFeature.starterNotes.slice(0, BLUEPRINT_LIMITS.MAX_NOTES_LENGTH));
    setFormFeedback(null);
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !profileReady) return;

    const cleanTitle = itemTitle.trim().slice(0, BLUEPRINT_LIMITS.MAX_TITLE_LENGTH);
    const cleanNotes = itemNotes.trim().slice(0, BLUEPRINT_LIMITS.MAX_NOTES_LENGTH);

    if (!cleanTitle) {
      setFormFeedback({ type: "error", text: "Please enter a short title before saving." });
      return;
    }

    setSavingItem(true);
    setFormFeedback(null);

    const newDocRef = doc(collection(db, "users", uid, "workspaceItems"));
    const docPath = `users/${uid}/workspaceItems/${newDocRef.id}`;

    try {
      await setDoc(newDocRef, {
        ownerId: uid,
        featureKey: selectedFeature.key,
        title: cleanTitle,
        notes: cleanNotes,
        status: "active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setItemTitle("");
      setItemNotes("");
      setFormFeedback({ type: "success", text: `Saved to ${selectedFeature.title}.` });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    } finally {
      setSavingItem(false);
    }
  };

  const handleCompleteItem = async (item: WorkspaceItem) => {
    if (!uid || item.status === "completed") return;
    setActionBusyId(item.id);
    const docPath = `users/${uid}/workspaceItems/${item.id}`;
    try {
      await updateDoc(doc(db, "users", uid, "workspaceItems", item.id), {
        status: "completed",
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteItem = async (item: WorkspaceItem) => {
    if (!uid) return;
    setActionBusyId(item.id);
    const docPath = `users/${uid}/workspaceItems/${item.id}`;
    try {
      await deleteDoc(doc(db, "users", uid, "workspaceItems", item.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#07061a] pb-20 pt-24 text-slate-200">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Post-login success banner */}
        {justSignedIn && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                Signed in with Google as <strong className="font-semibold text-white">{email}</strong>. Welcome to your
                Nexora Features workspace.
              </span>
            </div>
            <button
              type="button"
              onClick={clearJustSignedIn}
              aria-label="Dismiss welcome message"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-emerald-200 transition hover:bg-emerald-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Personalized Welcome Header */}
        <section
          aria-labelledby="welcome-features-heading"
          className="rounded-2xl border border-white/10 bg-[#0e0c26] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 sm:items-center">
              {photoURL && !avatarFailed ? (
                <img
                  src={photoURL}
                  alt={`${displayName} profile`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-14 w-14 shrink-0 rounded-xl border border-white/15 object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 text-lg font-bold text-white"
                >
                  {initials}
                </div>
              )}

              <div>
                <p className="text-xs font-semibold tracking-wide text-violet-300">Nexora Features Hub</p>
                <h1
                  id="welcome-features-heading"
                  ref={headingRef}
                  tabIndex={-1}
                  className="mt-1 text-2xl font-extrabold tracking-tight text-white outline-none sm:text-3xl"
                >
                  Welcome to Nexora Features, {firstName}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                  <span>{email}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{pinnedFeatures.length} pinned</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeCount} active items</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{completedCount} completed</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/12 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Back to Landing Page
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/12 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <LogOut size={16} aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        </section>

        {/* Filter and Search Toolbar */}
        <section aria-label="Filter features" className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0e0c26] p-1">
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(opt.value)}
                  className={cn(
                    "min-h-[36px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
                    active
                      ? "bg-violet-600 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="features-search" className="sr-only">
              Search Nexora features
            </label>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="features-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search features or capabilities…"
              className="min-h-[42px] w-full rounded-xl border border-white/10 bg-[#0e0c26] py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            />
          </div>
        </section>

        {/* Main 2-Column Features Catalog & Interactive Launch Panel */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
          {/* Left: Feature Cards Grid */}
          <section aria-label="Nexora AI features" className="lg:col-span-7">
            {filteredFeatures.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0e0c26] p-10 text-center">
                <p className="text-base font-semibold text-white">No features match your current filter</p>
                <p className="mt-1.5 text-sm text-slate-400">
                  Clear your search query or switch back to All Features to explore the full platform.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setSearchQuery("");
                  }}
                  className="btn-primary mt-5 inline-flex min-h-[40px] items-center rounded-xl px-5 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredFeatures.map((feature) => {
                  const Icon = feature.icon;
                  const isSelected = selectedFeature.key === feature.key;
                  const isPinned = pinnedFeatures.includes(feature.key);
                  const countForFeature = items.filter((i) => i.featureKey === feature.key).length;

                  return (
                    <article
                      key={feature.key}
                      className={cn(
                        "flex flex-col rounded-2xl border p-6 transition",
                        isSelected
                          ? "border-violet-500/70 bg-[#141136]"
                          : "border-white/10 bg-[#0e0c26] hover:border-white/20"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            "grid h-11 w-11 shrink-0 place-items-center rounded-xl border",
                            isSelected
                              ? "border-violet-400/50 bg-violet-600 text-white"
                              : "border-violet-500/30 bg-violet-500/10 text-violet-300"
                          )}
                        >
                          <Icon size={20} aria-hidden="true" />
                        </span>
                        <button
                          type="button"
                          aria-pressed={isPinned}
                          aria-label={isPinned ? `Unpin ${feature.title}` : `Pin ${feature.title}`}
                          disabled={pinBusyKey === feature.key}
                          onClick={() => void handleTogglePin(feature.key)}
                          className={cn(
                            "inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
                            isPinned
                              ? "bg-violet-500/20 text-violet-200 hover:bg-violet-500/30"
                              : "text-slate-400 hover:bg-white/5 hover:text-white"
                          )}
                        >
                          {isPinned ? (
                            <BookmarkCheck size={15} aria-hidden="true" />
                          ) : (
                            <Bookmark size={15} aria-hidden="true" />
                          )}
                          <span>{isPinned ? "Pinned" : "Pin"}</span>
                        </button>
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                        <span>{feature.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {countForFeature} {countForFeature === 1 ? "saved item" : "saved items"}
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-lg font-bold text-white">{feature.title}</h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">{feature.summary}</p>
                      <p className="mt-3 text-xs text-slate-400">{feature.typicalOutcome}</p>

                      <div className="mt-5 border-t border-white/10 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedKey(feature.key);
                            setFormFeedback(null);
                          }}
                          className={cn(
                            "min-h-[40px] w-full rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
                            isSelected
                              ? "btn-primary text-white"
                              : "border border-white/12 bg-white/5 text-white hover:bg-white/10"
                          )}
                        >
                          {isSelected ? "Active in Workspace" : "Open Feature Workspace"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Interactive Feature Detail & Saved Items Panel */}
          <aside
            aria-labelledby="selected-feature-title"
            className="rounded-2xl border border-white/10 bg-[#0e0c26] p-6 lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-violet-300">{selectedFeature.category}</p>
                <h2 id="selected-feature-title" className="mt-1 text-xl font-bold text-white">
                  {selectedFeature.title}
                </h2>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                <selectedFeature.icon size={20} aria-hidden="true" />
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">{selectedFeature.description}</p>

            <div className="mt-5 border-t border-white/10 pt-5">
              <h3 className="text-xs font-semibold text-slate-300">Key capabilities</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                {selectedFeature.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5">
                    <Check size={16} className="mt-0.5 shrink-0 text-violet-400" aria-hidden="true" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick-Start Action Creator */}
            <form onSubmit={(e) => void handleCreateItem(e)} className="mt-6 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Create Quick-Start Item</h3>
                <button
                  type="button"
                  onClick={handleUseStarter}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition hover:text-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  <Sparkles size={13} aria-hidden="true" />
                  Use starter template
                </button>
              </div>

              <div className="mt-3 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <label htmlFor="workspace-item-title" className="font-medium text-slate-300">
                      Action title
                    </label>
                    <span className="tabular-nums">
                      {itemTitle.length}/{BLUEPRINT_LIMITS.MAX_TITLE_LENGTH}
                    </span>
                  </div>
                  <input
                    id="workspace-item-title"
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.MAX_TITLE_LENGTH}
                    value={itemTitle}
                    onChange={(e) => setItemTitle(e.target.value)}
                    placeholder={selectedFeature.starterTitle}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/12 bg-[#07061a] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <label htmlFor="workspace-item-notes" className="font-medium text-slate-300">
                      Goal or notes (optional)
                    </label>
                    <span className="tabular-nums">
                      {itemNotes.length}/{BLUEPRINT_LIMITS.MAX_NOTES_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="workspace-item-notes"
                    rows={2}
                    maxLength={BLUEPRINT_LIMITS.MAX_NOTES_LENGTH}
                    value={itemNotes}
                    onChange={(e) => setItemNotes(e.target.value)}
                    placeholder={selectedFeature.starterNotes}
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#07061a] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                  />
                </div>

                {formFeedback && (
                  <div
                    role={formFeedback.type === "error" ? "alert" : "status"}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium",
                      formFeedback.type === "error"
                        ? "border border-rose-500/30 bg-rose-500/10 text-rose-200"
                        : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    )}
                  >
                    {formFeedback.type === "error" ? (
                      <AlertCircle size={15} aria-hidden="true" />
                    ) : (
                      <CheckCircle2 size={15} aria-hidden="true" />
                    )}
                    <span>{formFeedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingItem || !profileReady}
                  className="btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-60"
                >
                  {savingItem ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      <span>Saving…</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} aria-hidden="true" />
                      <span>Save to {selectedFeature.title}</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Saved Items for Selected Feature */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Saved in {selectedFeature.title}</h3>
                <span className="text-xs text-slate-400 tabular-nums">{featureItems.length} total</span>
              </div>

              {itemsLoading ? (
                <div className="mt-3 space-y-2.5" aria-busy="true" aria-label="Loading saved items">
                  <div className="h-14 animate-pulse rounded-xl bg-white/5" />
                  <div className="h-14 animate-pulse rounded-xl bg-white/5" />
                </div>
              ) : featureItems.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-white/12 px-4 py-6 text-center">
                  <p className="text-sm font-medium text-slate-300">No saved items for this feature yet</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Click “Use starter template” above to save your first founder workflow.
                  </p>
                </div>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {featureItems.map((item) => {
                    const isCompleted = item.status === "completed";
                    const busy = actionBusyId === item.id;
                    return (
                      <li
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-[#07061a] p-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                "text-sm font-semibold",
                                isCompleted ? "text-slate-400 line-through" : "text-white"
                              )}
                            >
                              {item.title}
                            </p>
                            {item.notes && (
                              <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.notes}</p>
                            )}
                            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                              {isCompleted ? (
                                <CheckCircle2 size={13} className="text-emerald-400" aria-hidden="true" />
                              ) : (
                                <Sparkles size={13} className="text-violet-400" aria-hidden="true" />
                              )}
                              <span>{isCompleted ? "Completed" : "Active"}</span>
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            {!isCompleted && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleCompleteItem(item)}
                                aria-label={`Mark "${item.title}" as completed`}
                                title="Mark completed"
                                className="grid h-8 w-8 place-items-center rounded-lg text-slate-300 transition hover:bg-emerald-500/15 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-50"
                              >
                                <Check size={15} aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDeleteItem(item)}
                              aria-label={`Delete "${item.title}"`}
                              title="Delete item"
                              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-50"
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
