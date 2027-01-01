import { notFound } from 'next/navigation'
import CombinedWrapped from '@/components/CombinedWrapped'

export default async function WrappedYearPage({
  params,
}: {
  params: Promise<{ year: string }>
}) {
  const { year } = await params
  if (!/^20\d{2}$/.test(year)) notFound()
  return <CombinedWrapped year={year} />
}
