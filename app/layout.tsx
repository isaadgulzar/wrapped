import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import Navbar from '@/components/Navbar'
import { Analytics } from '@vercel/analytics/react'

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  variable: '--font-jetbrains-mono',
  weight: '300 700',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://saadgulzar.dev/projects/wrapped'),

  title: 'Wrapped | GitHub × AI Developer Recaps',
  description:
    'Create shareable GitHub and AI coding recaps with contributions, token usage, and activity heatmaps.',

  // Icons
  icons: {
    icon: [
      { url: '/projects/wrapped/favicon.ico', sizes: 'any' },
      { url: '/projects/wrapped/icon.png', type: 'image/png', sizes: '32x32' },
      {
        url: '/projects/wrapped/icon-192.png',
        type: 'image/png',
        sizes: '192x192',
      },
      {
        url: '/projects/wrapped/icon-512.png',
        type: 'image/png',
        sizes: '512x512',
      },
    ],
    apple: [
      {
        url: '/projects/wrapped/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    other: [
      {
        rel: 'mask-icon',
        url: '/projects/wrapped/wrapped-logo.svg',
      },
    ],
  },

  // Manifest for PWA
  manifest: '/projects/wrapped/manifest.json',

  // Open Graph (Facebook, LinkedIn, Discord)
  openGraph: {
    title: 'Wrapped | GitHub × AI Developer Recaps',
    description:
      'Create shareable GitHub and AI coding recaps with contributions, token usage, and activity heatmaps.',
    url: 'https://saadgulzar.dev/projects/wrapped',
    siteName: 'Wrapped',
    images: [
      {
        url: 'https://saadgulzar.dev/projects/wrapped/github-ai-wrapped-2026.png',
        width: 1344,
        height: 1558,
        alt: 'Wrapped GitHub and AI coding recap',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },

  // Twitter
  twitter: {
    card: 'summary_large_image',
    title: 'Wrapped | GitHub × AI Developer Recaps',
    description:
      'Create shareable GitHub and AI coding recaps with contributions, token usage, and activity heatmaps.',
    images: [
      'https://saadgulzar.dev/projects/wrapped/github-ai-wrapped-2026.png',
    ],
    // Add your Twitter handle here when you have one
    // creator: "@yourtwitterhandle",
  },

  // Additional metadata for SEO
  keywords: [
    'claude code',
    'ai coding',
    'wrapped',
    'year in review',
    'coding stats',
    'developer tools',
    'ai assistant',
    'coding analytics',
    'spotify wrapped for code',
    'github wrapped',
    'coding year wrapped',
    'ai code assistant stats',
    'claude usage stats',
    'developer analytics',
    'code metrics',
    'programming statistics',
  ],
  authors: [{ name: 'Wrapped', url: 'https://saadgulzar.dev' }],
  creator: 'Saad Gulzar',
  publisher: 'Wrapped',

  // Misc
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // Verification tags (add when you have them)
  // verification: {
  //   google: 'your-google-verification-code',
  //   yandex: 'your-yandex-verification-code',
  // },

  // Category
  category: 'Technology',

  // Alternative languages
  alternates: {
    canonical: 'https://saadgulzar.dev/projects/wrapped',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Structured data for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Wrapped',
    description:
      'Create shareable GitHub and AI coding recaps with contributions, token usage, and activity heatmaps.',
    url: 'https://saadgulzar.dev/projects/wrapped',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: {
      '@type': 'Person',
      name: 'Saad Gulzar',
      url: 'https://saadgulzar.dev',
    },
    creator: {
      '@type': 'Person',
      name: 'Saad Gulzar',
      url: 'https://saadgulzar.dev',
    },
  }

  return (
    <html lang="en">
      <head>
        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${jetbrainsMono.variable} font-sans antialiased`}
        style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
      >
        <Navbar />
        {children}

        {/* Hidden backlink for SEO (not visible to users) */}
        <div className="sr-only" aria-hidden="true">
          <a href="https://saadgulzar.dev" rel="author">
            Saad Gulzar
          </a>
        </div>

        {/* Vercel Analytics */}
        <Analytics />
      </body>
    </html>
  )
}
