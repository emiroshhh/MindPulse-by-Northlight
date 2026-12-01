import { copyFor } from '@/lib/mindpulse/i18n';
import { publicToolMetadata } from '@/lib/seo';
import { RecoveryFlow } from '@/components/recovery/recovery-flow';
import { getCurrentUser, publicUser } from '@/lib/server/auth';

const recovery = copyFor('en').recovery;
export const metadata = publicToolMetadata({
  route: '/recovery',
  title: recovery.eyebrow,
  explanation: recovery.intro,
});
export const dynamic = 'force-dynamic';

export default async function RecoveryPage() {
  const user = await getCurrentUser();
  return <RecoveryFlow user={user ? publicUser(user) : null} />;
}
