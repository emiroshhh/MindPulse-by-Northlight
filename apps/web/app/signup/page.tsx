import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth-form';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Create account',
  robots: { index: false, follow: true },
};

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
