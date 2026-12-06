# Security Specification — Nexora Firestore Rules

## 1. Data Invariants

1. **Private PII Isolation**: A user profile document at `/users/{userId}` contains PII (`email`, `displayName`). Only the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may `get`, `create`, `update`, or `delete` their own profile. Listing `/users` is unconditionally denied (`allow list: if false`).
2. **Master Gate Relational Sync**: A `WorkspaceItem` at `/users/{userId}/workspaceItems/{itemId}` cannot exist or be accessed unless the parent `/users/{userId}` document exists and its `uid` strictly matches `request.auth.uid`.
3. **Strict Schema & No Shadow Fields**: Both `UserProfile` and `WorkspaceItem` enforce exact required and allowed key sets on `create`, and action-based `affectedKeys().hasOnly(...)` allowlists on `update`.
4. **Immutable Identity & Temporal Integrity**: `uid`, `ownerId`, `featureKey`, and `createdAt` cannot be modified after creation. `createdAt == request.time` on `create`, and `updatedAt == request.time` on both `create` and `update`.
5. **Terminal State Locking**: Once a `WorkspaceItem` transitions from `status: "active"` to `status: "completed"`, no further updates are permitted.
6. **Bounded Arrays & String Lengths**: `pinnedFeatures` is bounded to `size() <= 6` and restricted via `.hasOnly(['automation', 'analytics', 'content', 'validation', 'cofounder', 'security'])`. Every string field has an explicit `.size()` ceiling.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated Profile Read**: Anonymous client attempts `GET /users/uid_alice` -> `PERMISSION_DENIED`.
2. **Cross-User PII Leak**: Authenticated `uid_bob` attempts `GET /users/uid_alice` -> `PERMISSION_DENIED`.
3. **Collection Scraping**: Authenticated `uid_alice` attempts `LIST /users` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts `CREATE /users/uid_unverified` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Profile Create**: `uid_alice` creates `/users/uid_alice` with extra ghost field `{"isAdmin": true}` -> `PERMISSION_DENIED`.
6. **Invalid Pinned Feature Array Poisoning**: `uid_alice` updates `pinnedFeatures` with `["automation", "malicious_feature"]` or > 6 elements -> `PERMISSION_DENIED`.
7. **Immutable Timestamp Tampering**: `uid_alice` updates `/users/uid_alice` attempting to alter `createdAt` -> `PERMISSION_DENIED`.
8. **Client-Forged Timestamp**: `uid_alice` creates `/users/uid_alice/workspaceItems/item1` with a client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
9. **Orphaned Subcollection Write**: `uid_alice` creates `/users/uid_alice/workspaceItems/item1` before `/users/uid_alice` exists -> `PERMISSION_DENIED`.
10. **Identity Spoofing on Workspace Item**: `uid_alice` creates `/users/uid_alice/workspaceItems/item1` with `ownerId: "uid_bob"` -> `PERMISSION_DENIED`.
11. **Resource Poisoning via Oversized ID or String**: `uid_alice` creates item with `itemId` containing invalid characters or `title` > 120 chars -> `PERMISSION_DENIED`.
12. **Terminal State Bypass**: `uid_alice` attempts to update `notes` or revert `status` to `"active"` on an item where `existing().status == "completed"` -> `PERMISSION_DENIED`.
