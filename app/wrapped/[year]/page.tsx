import { notFound, redirect } from 'next/navigation'

export default async function WrappedYearPage({
  params,
  searchParams,
}: {
  params: Promise<{ year: string }>
  searchParams: Promise<{ tab?: string }>
}) {
  const { year } = await params
  if (!/^20\d{2}$/.test(year)) notFound()
  const { tab } = await searchParams
  redirect(`/${year}${tab === 'github' ? '?tab=github' : '?tab=githubxai'}`)
}
