# Auth fix changelog

## Why login was broken
1. **Redirect loop** – `middleware/index.ts` sent logged-out users to `/`, but `/` was itself protected by the same middleware, so it redirected to itself forever. Now redirects to `/sign-in` (file moved to the documented `middleware.ts`).
2. **Silent failures** – server actions returned `{success:false}` instead of throwing, and both pages only handled the throw path, so a failed sign-up/sign-in showed nothing. Pages now toast the real error ("User already exists", "Invalid email or password", ...).
3. **Sign-up reported failure after creating the account** – the Inngest welcome-email call shared a try/catch with account creation. If Inngest keys were missing, the account was saved but the user saw "Sign up failed", retried, and hit "user already exists". Inngest is now best-effort and cannot fail a sign-up.
4. **Email regex rejected real emails** – `/^\w+@\w+\.\w+$/` blocked dots/plus in the name and multi-part domains (`first.last@nsut.ac.in`). Replaced with a sane pattern (`lib/validation.ts`).
5. **Sign-in blocked on password length** – removed the `minLength: 8` check from the login form (only sign-up should enforce it).
6. Removed an unused server-only import (`better-auth/api`) from a client component.

## New flow
- Sign up -> account saved in MongoDB -> **auto signed in** -> dashboard.
- If auto sign-in doesn't produce a session -> redirected to `/sign-in` with the email prefilled and an "Account created" toast.

## Extras
- Fixed 9 TypeScript errors (`User.image`, missing `UserForNewsEmail`) and removed `ignoreBuildErrors` from `next.config.ts`, which was hiding them.
