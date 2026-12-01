import { publicToolMetadata } from '@/lib/seo';
import { ToolPage } from '@/components/mindpulse/tool-page';
import { toolsByMode } from '@/lib/mindpulse/tools';
import { getCurrentUser, publicUser } from '@/lib/server/auth';

export const metadata = publicToolMetadata(toolsByMode.study);
export const dynamic = 'force-dynamic';

export default async function StudyPage() {
  const user = await getCurrentUser();
  return (
    <ToolPage tool={toolsByMode.study} user={user ? publicUser(user) : null} />
  );
}
