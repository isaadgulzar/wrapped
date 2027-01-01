import { notFound } from 'next/navigation'
import CombinedWrapped from '@/components/CombinedWrapped'
import GitHubPage from '@/app/[year]/github/page'
import UploadPage from '@/app/[year]/upload/page'

const platforms = new Set(['github', 'claude', 'codex', 'githubxai'])

export default async function WrappedPlatformPage({
  params,
}: {
  params: Promise<{ platform: string; year: string }>
}) {
  const { platform, year } = await params
  if (!platforms.has(platform) || !/^20\d{2}$/.test(year)) notFound()
  if (platform === 'github') return <GitHubPage />
  if (platform === 'claude' || platform === 'codex') return <UploadPage />
  return <CombinedWrapped year={year} />
}
