'use client';

import { Suspense, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import InputField from '@/components/forms/InputField';
import FooterLink from '@/components/forms/FooterLink';
import { signInWithEmail } from '@/lib/actions/auth.actions';
import { EMAIL_PATTERN } from '@/lib/validation';

const SignInForm = () => {
    const router = useRouter();
    const params = useSearchParams();
    const justRegistered = params.get('registered') === '1';

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignInFormData>({
        defaultValues: {
            // Prefilled after sign-up so the user only types their password.
            email: params.get('email') ?? '',
            password: '',
        },
        mode: 'onBlur',
    });

    useEffect(() => {
        if (justRegistered) toast.success('Account created', { description: 'Sign in to continue.' });
    }, [justRegistered]);

    const onSubmit = async (data: SignInFormData) => {
        const result = await signInWithEmail(data);

        if (!result.success) {
            toast.error('Sign in failed', { description: result.error });
            return;
        }

        router.push('/');
        router.refresh();
    };

    return (
        <>
            <h1 className="form-title">Welcome back</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <InputField
                    name="email"
                    label="Email"
                    placeholder="Enter your E-mail"
                    register={register}
                    error={errors.email}
                    validation={{ required: 'Email is required', pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address' } }}
                />

                <InputField
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    type="password"
                    register={register}
                    error={errors.password}
                    validation={{ required: 'Password is required' }}
                />

                <Button type="submit" disabled={isSubmitting} className="yellow-btn w-full mt-5">
                    {isSubmitting ? 'Signing In' : 'Sign In'}
                </Button>

                <FooterLink text="Don't have an account?" linkText="Create an account" href="/sign-up" />
            </form>
        </>
    );
};

// useSearchParams requires a Suspense boundary for production builds.
const SignIn = () => (
    <Suspense fallback={null}>
        <SignInForm />
    </Suspense>
);

export default SignIn;
