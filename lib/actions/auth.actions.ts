'use server';

import {auth} from "@/lib/better-auth/auth";
import {inngest} from "@/lib/inngest/client";
import {headers} from "next/headers";

type AuthResult =
    | { success: true; signedIn: boolean }
    | { success: false; error: string };

// better-auth throws APIError with a human-readable `message`
// (e.g. "User already exists", "Invalid email or password"). Surface it.
const errorMessage = (e: unknown, fallback: string) =>
    e instanceof Error && e.message ? e.message : fallback;

export const signUpWithEmail = async ({ email, password, fullName, country, investmentGoals, riskTolerance, preferredIndustry }: SignUpFormData): Promise<AuthResult> => {
    let response;
    try {
        // autoSignIn is enabled in auth.ts, so a successful sign-up also sets the session cookie.
        response = await auth.api.signUpEmail({ body: { email, password, name: fullName } });
    } catch (e) {
        console.error('Sign up failed', e);
        return { success: false, error: errorMessage(e, 'Sign up failed') };
    }

    // The account now exists. A failure in the welcome-email job must NOT
    // report the sign-up as failed, otherwise the user retries and hits
    // "user already exists" for an account they can't get into.
    try {
        await inngest.send({
            name: 'app/user.created',
            data: { email, name: fullName, country, investmentGoals, riskTolerance, preferredIndustry }
        });
    } catch (e) {
        console.error('Welcome email job could not be queued', e);
    }

    // `token` is only present when better-auth actually created a session.
    return { success: true, signedIn: Boolean(response?.token) };
};

export const signInWithEmail = async ({ email, password }: SignInFormData): Promise<AuthResult> => {
    try {
        await auth.api.signInEmail({ body: { email, password } });
        return { success: true, signedIn: true };
    } catch (e) {
        console.error('Sign in failed', e);
        return { success: false, error: errorMessage(e, 'Invalid email or password') };
    }
};

export const signOut = async () => {
    try {
        await auth.api.signOut({ headers: await headers() });
    } catch (e) {
        console.error('Sign out failed', e);
        return { success: false, error: 'Sign out failed' };
    }
};
