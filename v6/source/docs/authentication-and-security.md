# RESRIDE authentication audit (legacy root application)

Reviewed `index.html`, `script.js`, and `README.md` on `main` on 2027-01-01. This describes the **existing code**, not a verified deployed security configuration.

## Components
- `index.html:14-43`: modal with email/password fields; sign-in, registration, Google provider button, reset-password action.
- `index.html:333-358`: Firebase Web SDK 10.7.1 initializes Firebase App, Auth, and Firestore; exposes Auth and Firestore methods on `window`. Firebase's web app configuration including `apiKey` is in client HTML; **Firebase Web API keys are identifiers, not private admin secrets**. Restrict keys appropriately, configure Auth authorized domains, and use Firestore rules/App Check.
- `index.html:362-402`: `onAuthStateChanged` observes the user, updates modal/profile, and invokes `syncUserData(user.uid)`.
- `script.js:120-171`: Google popup login and email/password register/login call Firebase Auth SDK.
- `script.js:174-190`: reset email and sign-out.
- `script.js:38-109`: Firestore read/write logic for `users/{uid}`; client caches wallet, points, history in localStorage.

## Request and data flow
1. User enters email/password or clicks Google login.
2. Firebase Auth SDK sends credential exchange to Firebase Identity Platform over HTTPS; the code does not implement its own password database.
3. Firebase Auth updates `auth.currentUser` and `onAuthStateChanged` fires.
4. UI hides the login modal and `syncUserData(uid)` calls Firestore `getDoc(doc(db,"users",uid))`.
5. If absent, browser creates the user document with `wallet:0`, `points:0`, and `history:[]`. If present, those values are copied to JavaScript variables and to localStorage.
6. Subsequent browser changes call `updateDoc` to mutate wallet/points/history in the same Firestore user document.
7. `signOut` clears client-side data and reloads the page.

## Credentials and tokens
- Email/password are read directly from form fields and passed to Firebase Auth SDK. The repository does not show a custom password storage or token persistence implementation.
- Google's consent/sign-in exchange uses the Firebase `GoogleAuthProvider` and `signInWithPopup`.
- The Firebase Auth SDK manages user sessions and ID-token refresh under its configured persistence behavior. The application does **not** explicitly call `getIdToken`, send JWTs to its own API, set cookie attributes, or verify tokens on a custom server. Firestore SDK normally handles signed-in Firebase Auth credentials for requests.
- **Do not claim** the source implements custom JWT encryption, secure backend session cookies, or server verification: it does not.
- The `isVaultLocked` / `isDataDownloaded` flags are client-side sequencing checks, **not authorization boundaries**. A user can modify JavaScript state.
- The source includes a publicly visible Firebase Web configuration. No server/service-account private key was observed in the inspected repository tree. A browser Firebase apiKey must be constrained to intended APIs but is not by itself a secret.
- Client `localStorage` contains wallet, points, trip history—not passwords in the reviewed code. The Firebase SDK decides where to persist auth state; this is not documented in application code.

## Critical findings and changes required
1. **Wallet tampering risk**: `rechargeWallet` in `script.js` directly increments `wallet`, then `saveToCloud` writes it. A user-controlled browser must not be authorized to credit money. Move wallet credit/debit to server-side verified payment webhooks and Firestore transactions. Freeze any real-money use.
2. **Authorization unknown**: repository contains no `firestore.rules`. The deployed project's security rules cannot be verified from the source. Apply least-privilege Firestore rules (deny client wallet mutations and unauthorized cross-user access). Rules need testing with Firebase Emulator.
3. **Profile XSS risk**: `syncUserData` writes `user.displayName` with `innerHTML`. Use `textContent`/DOM creation instead.
4. **Sign-in UI is not a firewall**: hiding the modal does not prevent direct SDK calls. Enforce rules and verify Firebase ID tokens in server code.
5. **Data initialization race/overwrite**: register and sync both create a user document; use an idempotent backend profile initializer that cannot reset account value.
6. **Session and privacy**: avoid `localStorage.clear()` (clears unrelated origin data); clear only namespaced keys. Add privacy policy, consent for GPS, per-trip location retention and controlled sharing.
7. **Financial recordkeeping**: keep an append-only, trusted payment ledger; never rely on a browser-visible balance as source of truth.
8. **No driver authorization or trip claim**: build driver roles, admin approval, expiring dispatch offers, and atomic assignment with idempotent state transitions.

## Proposed server auth flow
```text
Rider signs in -> Firebase Auth receives credentials
  -> rider gets Firebase ID token through SDK
  -> POST /api/rides with Authorization: Bearer <id_token>
  -> Cloud Run verifies ID token with Firebase Admin SDK
  -> checks requester uid, role, App Check / rate limits
  -> validates pickup + destination and searches real eligible fleet
  -> atomic trip creation + driver offer
  -> Firestore updates observed by authorized rider/driver
```
Use server-only service-account credentials in a managed secret store. Never bundle them or a Google Routes **server key** into web JavaScript.

References: [Firebase Authentication Web](https://firebase.google.com/docs/auth/web/start), [Firebase Security Rules](https://firebase.google.com/docs/firestore/security/get-started), [Verify ID Tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens).
