import UploadPage from './[year]/upload/page'
import { Suspense } from 'react'

export default function Home() {
  return (
    <Suspense fallback={null}>
      <UploadPage initialYear="2026" />
    </Suspense>
  )
}
