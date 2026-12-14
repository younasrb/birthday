# Firestore Security Specification

## Phase 0: Data Invariants & Access Matrix

### Collections & Ownership
1. `/siteSettings/config` (Non-PII singleton)
   - `get`: Publicly readable (contains zero PII; needed for countdown screen lock state & live synced visual/experience settings before sign-in).
   - `list`: Denied (`false`).
   - `create` / `update`: Admin only (`isAdmin()`), strict schema (`hasAll` + `hasOnly`) validating `lockBeforeBirthday`, `allowBirthdayGirlEarlyAccess`, `allowGuestsSiteAccess`, `countdownNote` (<= 300 chars), `guestDefaultSections`, `darkMode` (bool), `floatingWishesVisible` (bool), `catGuideVisible` (bool), `unlockAllChapters` (bool), `birthdayModeActive` (bool), `fireworksPulse` (int 0..9999999999999), `updatedAt == request.time`, `updatedBy == request.auth.uid`.
   - `delete`: Denied (`false`).

2. `/users/{userId}` (Contains PII: `email`, `displayName`, `photoURL`)
   - `get`: Owner (`request.auth.uid == userId`) or Admin (`isAdmin()`). Never readable by other signed-in users.
   - `list`: Bootstrap Admin only (`isBootstrapAdmin()` — zero `get()`/`exists()` inside `allow list`).
   - `create`: Owner only (`request.auth.uid == userId`), `email_verified == true`, strict schema (`hasAll` + `hasOnly`), `uid == userId`, `email == request.auth.token.email.lower()`, `createdAt == request.time`, `updatedAt == request.time`. Role & permissions are verified server-side:
     - Bootstrap admin (`hanibirthdayteam@gmail.com`) -> `role == 'admin'`, `accessAllowed == true`, `canBypassCountdown == true`.
     - Pre-invited email (`/roleInvites/{email}` exists) -> `role`, `accessAllowed`, `canBypassCountdown`, and `sections` MUST exactly equal the admin-authored invite document.
     - Uninvited visitor -> `role == 'guest'`, `canBypassCountdown == false`, `accessAllowed` must match `/siteSettings/config.allowGuestsSiteAccess` (or `false` if config does not exist yet), and `sections` must be a valid 7-boolean map.
   - `update`:
     - Admin (`isAdmin()`): May update `role`, `accessAllowed`, `canBypassCountdown`, `sections`, `displayName`, `photoURL`, `updatedAt`. `uid`, `email`, `createdAt` are immutable. Bootstrap admin cannot be demoted from `admin`.
     - Owner (`request.auth.uid == userId`): May ONLY update `displayName`, `photoURL`, `updatedAt`. All privilege fields (`uid`, `email`, `role`, `accessAllowed`, `canBypassCountdown`, `sections`, `createdAt`) MUST remain unchanged.
   - `delete`: Admin only (`isAdmin()`), and cannot delete own admin record (`userId != request.auth.uid`).

3. `/roleInvites/{emailId}` (Contains PII: invited user email)
   - `get`: Admin (`isAdmin()`) OR verified user whose own lowercase email equals `emailId`. Never readable by other users.
   - `list`: Bootstrap Admin only (`isBootstrapAdmin()` — zero `get()`/`exists()` inside `allow list`).
   - `create` / `update`: Admin only (`isAdmin()`), strict schema, `email == emailId`, `role in ['birthday_girl', 'guest']`, `updatedAt == request.time`.
   - `delete`: Admin only (`isAdmin()`).

4. `/admins/{userId}` (Admin directory)
   - `get`: Bootstrap Admin or own record (`request.auth.uid == userId`).
   - `list`: Bootstrap Admin only.
   - `create` / `update` / `delete`: Bootstrap Admin only.

5. `/preWishes/{wishId}` (Public non-PII Pre-Birthday Wishes wall on the home countdown screen)
   - `get` / `list`: Publicly readable ONLY where `resource.data.visibility == 'public'` (zero PII stored; no email or photoURL).
   - `create`: Any verified signed-in visitor (`isSignedIn()`), `isValidId(wishId)`, strict `isValidPreWish(request.resource.data)` schema (`hasAll` + `hasOnly`), `authorUid == request.auth.uid`, `authorName` 1..50 chars, `relation` 0..40 chars, `message` 1..280 chars, `accentIndex` integer 0..4, `visibility == 'public'`, `createdAt == request.time`.
   - `update`: Denied (`false` — wishes are immutable once posted).
   - `delete`: Author (`resource.data.authorUid == request.auth.uid`) or Admin (`isAdmin()`).

6. `/siteSettings/playlist` (Public non-PII Admin-curated music playlist & live playback control singleton)
   - `get`: Publicly readable (`docId == 'playlist'`).
   - `list`: Denied (`false`).
   - `create` / `update`: Admin only (`isAdmin()`), strict `isValidPlaylistConfig` (`tracks.size() <= 30`, `isValidTrackItem` validating `https://` audioUrl, string length bounds, integer duration, `activeTrackId` <= 100 chars, `playbackCommand in ['play', 'pause', 'none']`, `commandAt` int 0..9999999999999, `updatedAt == request.time`, `updatedBy == request.auth.uid`).
   - `delete`: Denied (`false`).

## Dirty Dozen Adversarial Payloads (Must All Be DENIED)
1. **Unauthenticated user reading `/users/{uid}`**: Denied (`request.auth == null`).
2. **Guest A reading Guest B's `/users/{uidB}`**: Denied (PII isolation: `uid != userId && !isAdmin()`).
3. **Guest listing `/users`**: Denied (`!isBootstrapAdmin()`).
4. **Guest self-creating `/users/{uid}` with `role: 'admin'`**: Denied (not bootstrap admin).
5. **Uninvited Guest self-creating `/users/{uid}` with `role: 'birthday_girl'` or `canBypassCountdown: true`**: Denied (no matching `/roleInvites/{email}`).
6. **Guest updating own `/users/{uid}` to set `canBypassCountdown: true` or `accessAllowed: true`**: Denied (privilege fields immutable on self-update).
7. **Guest updating own `/users/{uid}` to enable hidden sections (`sections.letter: true`)**: Denied (`sections` immutable on self-update).
8. **Guest reading another user's `/roleInvites/{otherEmail}`**: Denied (`request.auth.token.email.lower() != emailId`).
9. **Guest modifying `/siteSettings/config` (`lockBeforeBirthday: false`)**: Denied (`!isAdmin()`).
10. **Payload with extra unknown keys (`isSuperAdmin: true`) on `/users/{uid}`, `/siteSettings/config`, or `/preWishes/{wishId}`**: Denied (`hasOnly`).
11. **Backdated or forged timestamp (`createdAt` != `request.time`) or spoofed `authorUid` on `/preWishes/{wishId}`**: Denied (`createdAt == request.time` and `authorUid == request.auth.uid`).
12. **Unverified email token or oversized message (>280 chars) creating `/preWishes/{wishId}`, or Guest deleting another user's pre-wish**: Denied (`isSignedIn()`, `message.size() <= 280`, `authorUid == request.auth.uid || isAdmin()`).
