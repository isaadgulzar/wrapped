'use client'

import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { fetchGitHubUserStats } from '@/lib/github-service'
import { parseGitHubStats } from '@/lib/github-parser'
import { parseCcusageDailyJson } from '@/lib/ccusage-daily-parser'
import { formatNumber } from '@/lib/parser'
import CombinedCard from '@/components/CombinedCard'
import GitHubWrappedCard from '@/components/GitHubWrappedCard'

function RecapCard({
  view,
  github,
  ai,
  username,
  year,
}: {
  view: 'combined' | 'github'
  github: any
  ai: any
  username: string
  year: string
}) {
  return view === 'github' ? (
    <GitHubWrappedCard github={github} username={username} year={year} />
  ) : (
    <CombinedCard github={github} ai={ai} username={username} year={year} />
  )
}

function CombinedSkeleton() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black px-4 py-8">
      <div className="mx-auto max-w-4xl animate-pulse">
        <div className="mx-auto mb-6 flex w-fit gap-2 rounded-lg border border-gray-700 bg-gray-900/80 p-1">
          <div className="h-10 w-44 rounded-md bg-gray-700" />
          <div className="h-10 w-28 rounded-md bg-gray-800" />
        </div>
        <div className="mx-auto w-full max-w-2xl rounded-3xl border border-gray-700 bg-gray-800/60 p-6">
          <div className="mx-auto h-10 w-10 rounded-full bg-gray-700" />
          <div className="mx-auto mt-4 h-8 w-48 rounded bg-gray-700" />
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[1, 2, 3].map(item => (
              <div key={item} className="h-20 rounded-xl bg-gray-700/70" />
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[1, 2].map(item => (
              <div key={item} className="h-[420px] rounded-xl bg-gray-900/70" />
            ))}
          </div>
        </div>
        <div className="mx-auto mt-4 flex w-full max-w-2xl gap-1">
          <div className="h-11 flex-1 rounded-xl bg-gray-700" />
          <div className="h-11 flex-1 rounded-xl bg-gray-700" />
          <div className="h-11 flex-1 rounded-xl bg-gray-700" />
        </div>
      </div>
    </main>
  )
}

export default function CombinedWrapped({ year }: { year: string }) {
  const [username, setUsername] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [agent, setAgent] = useState<'all' | 'claude' | 'codex' | 'gemini'>(
    'all'
  )
  const [github, setGithub] = useState<any>(null)
  const [ai, setAi] = useState<any>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hydrating, setHydrating] = useState(true)
  const [view, setView] = useState<'combined' | 'github'>('combined')
  const [githubOnly, setGithubOnly] = useState(false)
  const [copyStatus, setCopyStatus] = useState<
    'idle' | 'copying' | 'copied' | 'error'
  >('idle')
  const [downloadStatus, setDownloadStatus] = useState<
    'idle' | 'working' | 'done' | 'error'
  >('idle')
  const [shareStatus, setShareStatus] = useState<
    'idle' | 'working' | 'done' | 'copied' | 'error'
  >('idle')
  const [actionError, setActionError] = useState('')
  const cardRef = useRef<HTMLDivElement>(null)

  const generate = async () => {
    if (!username.trim() || !file) {
      setError('Add a GitHub username and ccusage JSON export.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const aiStats = parseCcusageDailyJson(JSON.parse(await file.text()))
      const githubRaw = await fetchGitHubUserStats(
        username.trim(),
        Number(year)
      )
      setGithub(parseGitHubStats(githubRaw, Number(year)))
      setAi(aiStats)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to create the combined recap.'
      )
    } finally {
      setLoading(false)
    }
  }

  const usageCommand =
    agent === 'all'
      ? `npx ccusage@latest daily --sections daily,monthly,session --by-agent --since ${year}0101 --until ${year}1231 --json > ~/Desktop/my-wrapped-${year}.json`
      : `npx ccusage@latest ${agent} daily --since ${year}0101 --until ${year}1231 --json > ~/Desktop/my-wrapped-${year}-${agent}.json`

  const getCardImage = async () => {
    if (!cardRef.current) return null
    const card = cardRef.current.firstElementChild as HTMLElement | null
    if (!card) return null
    const dataUrl = await toPng(card, {
      pixelRatio: 2,
      cacheBust: true,
      style: { borderRadius: '0' },
    })
    return { dataUrl, blob: await (await fetch(dataUrl)).blob() }
  }

  useEffect(() => {
    const storedUsername = sessionStorage.getItem('combinedUsername')
    const storedJson = sessionStorage.getItem('combinedJson')
    const requestedTab = new URLSearchParams(window.location.search).get('tab')
    if (requestedTab === 'github') setView('github')
    if (
      requestedTab === 'github' &&
      sessionStorage.getItem('uploadTab') === 'github' &&
      sessionStorage.getItem('githubOnlyYear') === year
    ) {
      const savedStats = sessionStorage.getItem('wrappedStats')
      const savedUsername = sessionStorage.getItem('githubUsername')
      if (savedStats && savedUsername) {
        setGithub(JSON.parse(savedStats))
        setAi({ totalTokens: 0, totalCost: 0, dailyData: [] })
        setUsername(savedUsername)
        setGithubOnly(true)
        setHydrating(false)
        return
      }
    }
    if (!storedUsername || !storedJson) {
      window.location.replace('/projects/wrapped/?tab=githubxai')
      return
    }
    setUsername(storedUsername)
    setFile(
      new File([storedJson], `my-wrapped-${year}.json`, {
        type: 'application/json',
      })
    )
    void (async () => {
      setLoading(true)
      try {
        const aiStats = parseCcusageDailyJson(JSON.parse(storedJson))
        const githubRaw = await fetchGitHubUserStats(
          storedUsername,
          Number(year)
        )
        setGithub(parseGitHubStats(githubRaw, Number(year)))
        setAi(aiStats)
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'Unable to create the combined recap.'
        )
      } finally {
        setLoading(false)
        setHydrating(false)
      }
    })()
  }, [year])

  const switchView = (next: 'combined' | 'github') => {
    setView(next)
    window.history.pushState(
      {},
      '',
      `/projects/wrapped/${year}?tab=${next === 'combined' ? 'githubxai' : 'github'}`
    )
  }

  if (hydrating) {
    return <CombinedSkeleton />
  }

  if (loading && !github) {
    return <CombinedSkeleton />
  }

  const copyCard = async () => {
    if (!cardRef.current) return
    setActionError('')
    setCopyStatus('copying')
    try {
      const card = cardRef.current.firstElementChild as HTMLElement | null
      if (!card) throw new Error('Recap card is missing')
      const item = new ClipboardItem({
        'image/png': toPng(card, {
          pixelRatio: 2,
          cacheBust: true,
          style: { borderRadius: '0' },
        })
          .then(dataUrl => fetch(dataUrl))
          .then(response => response.blob()),
      })
      await navigator.clipboard.write([item])
      setCopyStatus('copied')
    } catch {
      setCopyStatus('error')
      setActionError('Could not copy the image. Try Download instead.')
    }
    window.setTimeout(() => setCopyStatus('idle'), 2500)
  }

  const downloadCard = async () => {
    setActionError('')
    setDownloadStatus('working')
    try {
      const image = await getCardImage()
      if (!image) throw new Error('Recap card is missing')
      const url = URL.createObjectURL(image.blob)
      const link = document.createElement('a')
      link.download = `GitHub-AI-wrapped-${year}.png`
      link.href = url
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      setDownloadStatus('done')
    } catch {
      setDownloadStatus('error')
      setActionError('Could not download the image. Please try again.')
    }
    window.setTimeout(() => setDownloadStatus('idle'), 2500)
  }

  const shareCard = async () => {
    setActionError('')
    setShareStatus('working')
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: `GitHub × AI Wrapped ${year}`, url })
        setShareStatus('done')
      } else {
        await navigator.clipboard.writeText(url)
        setShareStatus('copied')
      }
    } catch (cause) {
      if (cause instanceof Error && cause.name === 'AbortError') {
        setShareStatus('idle')
        return
      }
      setShareStatus('error')
      setActionError('Could not share the recap. Try Copy or Download instead.')
    }
    window.setTimeout(() => setShareStatus('idle'), 2500)
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-gray-900 via-gray-800 to-black px-4 py-8 text-white">
      <div className="mx-auto max-w-4xl">
        {!githubOnly && (
          <div className="mb-6 flex justify-center">
            <div className="recap-tabs flex gap-1.5 rounded-lg border border-gray-700 bg-gray-900/80 p-1">
              <button
                onClick={() => switchView('combined')}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold sm:text-base ${view === 'combined' ? 'tab-active-gradient text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <span className="flex -space-x-1">
                  <img
                    src="/projects/wrapped/github-mark.svg"
                    alt="GitHub"
                    className="h-4 w-4"
                  />
                  <img
                    src="/projects/wrapped/claude-logo.svg"
                    alt="Claude"
                    className="h-4 w-4"
                  />
                  <img
                    src="/projects/wrapped/codex-logo.svg"
                    alt="Codex"
                    className="h-4 w-4"
                  />
                </span>
                GitHub × AI
              </button>
              <button
                onClick={() => switchView('github')}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold sm:text-base ${view === 'github' ? 'tab-active-gradient text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <img
                  src="/projects/wrapped/github-mark.svg"
                  alt="GitHub"
                  className="h-4 w-4"
                />
                GitHub
              </button>
            </div>
          </div>
        )}

        {!github && (
          <div className="mt-6 rounded-lg border border-gray-700 bg-gray-800/50 p-3 sm:p-4">
            <h3 className="mb-4 font-semibold text-orange-400 text-sm sm:text-base">
              📋 Combined setup
            </h3>
            <div className="space-y-3">
              <div className="rounded-lg border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-pink-600/10 p-4">
                <div className="flex items-start gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold">
                    1
                  </div>
                  <div className="flex-1">
                    <p className="mb-3 text-sm font-semibold">
                      Enter your GitHub username
                    </p>
                    <input
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      placeholder="e.g., isaadgulzar"
                      className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
                    />
                    <p className="mt-2 text-xs text-gray-400">
                      💡 Your GitHub profile must be public.
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-pink-600/10 p-4">
                <div className="flex items-start gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold">
                    2
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">
                        Export your AI usage JSON
                      </p>
                      <div className="flex rounded-lg border border-gray-700 bg-gray-900/80 p-1">
                        {(
                          [
                            ['all', 'All agents'],
                            ['claude', 'Claude'],
                            ['codex', 'Codex'],
                            ['gemini', 'Gemini'],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            key={value}
                            onClick={() => setAgent(value)}
                            className={`rounded-md px-2 py-1 text-[10px] font-semibold sm:px-3 sm:text-xs ${agent === value ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'}`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="mb-2 text-xs text-gray-400">
                      Run this command in your terminal:
                    </p>
                    <pre className="whitespace-pre-wrap break-all rounded bg-gray-900 p-2 text-[10px] leading-5 text-green-400 sm:text-xs">
                      {usageCommand}
                    </pre>
                    <p className="mt-2 text-xs text-gray-400">
                      {agent === 'all'
                        ? 'Includes Claude Code, Codex, Gemini CLI, and other supported agents.'
                        : `Exports ${agent === 'claude' ? 'Claude Code' : agent === 'codex' ? 'Codex' : 'Gemini CLI'} usage only.`}
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-pink-600/10 p-4">
                <div className="flex items-start gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold">
                    3
                  </div>
                  <div className="flex-1">
                    <p className="mb-2 text-sm font-semibold">
                      Upload your JSON file
                    </p>
                    <label className="flex min-h-28 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-600 bg-gray-900/50 text-center transition-colors hover:border-orange-500">
                      <input
                        type="file"
                        accept="application/json,.json"
                        onChange={e => setFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <span className="text-sm text-gray-300">
                        {file ? (
                          `📄 ${file.name}`
                        ) : (
                          <>
                            📁 Drag &amp; drop here
                            <br />
                            <span className="text-xs text-gray-500">
                              or click to browse · JSON files only
                            </span>
                          </>
                        )}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
            <button
              onClick={generate}
              disabled={loading}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-orange-500 to-pink-600 px-4 py-3 font-semibold shadow-lg shadow-orange-500/20 disabled:opacity-50"
            >
              {loading ? 'Creating recap…' : 'Create combined recap'}
            </button>
          </div>
        )}

        {github && (ai || githubOnly) && (
          <>
            <div
              ref={cardRef}
              className={`mx-auto w-full ${view === 'github' ? 'max-w-[540px]' : 'max-w-2xl'}`}
            >
              <RecapCard
                view={view}
                github={github}
                ai={ai}
                username={username}
                year={year}
              />
            </div>
            <div className="mt-4 mx-auto flex w-full max-w-lg items-stretch gap-1.5">
              <button
                onClick={copyCard}
                className={`rounded-lg px-3 py-2 text-sm font-semibold flex-1 ${copyStatus === 'copied' ? 'bg-green-500 text-white' : copyStatus === 'error' ? 'bg-red-500 text-white' : 'bg-white text-gray-900'}`}
              >
                {copyStatus === 'copied'
                  ? '✓ Copied'
                  : copyStatus === 'error'
                    ? 'Copy failed'
                    : copyStatus === 'copying'
                      ? 'Copying…'
                      : 'Copy'}
              </button>
              <button
                onClick={downloadCard}
                disabled={downloadStatus === 'working'}
                className={`rounded-lg px-3 py-2 text-sm font-semibold text-white flex-1 disabled:opacity-70 ${downloadStatus === 'done' ? 'bg-green-500' : downloadStatus === 'error' ? 'bg-red-500' : 'bg-gradient-to-r from-orange-500 to-pink-600'}`}
              >
                {downloadStatus === 'working'
                  ? 'Preparing…'
                  : downloadStatus === 'done'
                    ? '✓ Downloaded'
                    : downloadStatus === 'error'
                      ? 'Download failed'
                      : 'Download'}
              </button>
              <button
                onClick={shareCard}
                disabled={shareStatus === 'working'}
                className={`rounded-lg px-3 py-2 text-sm font-semibold text-white flex-1 disabled:opacity-70 ${shareStatus === 'done' || shareStatus === 'copied' ? 'bg-green-500' : shareStatus === 'error' ? 'bg-red-500' : 'bg-gradient-to-r from-blue-500 to-purple-600'}`}
              >
                {shareStatus === 'working'
                  ? 'Preparing…'
                  : shareStatus === 'done'
                    ? '✓ Shared'
                    : shareStatus === 'copied'
                      ? '✓ Link copied'
                      : shareStatus === 'error'
                        ? 'Share failed'
                        : 'Share'}
              </button>
            </div>
            {actionError && (
              <p role="alert" className="mt-2 text-center text-sm text-red-400">
                {actionError}
              </p>
            )}
            <div className="hidden mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-700 bg-gray-900/70 p-5">
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  GitHub Wrapped
                </p>
                <p className="mt-3 text-3xl font-bold">
                  {github.totalTokens.toLocaleString()}
                </p>
                <p className="mt-1 text-sm text-gray-400">contributions</p>
                <p className="mt-4 text-sm text-gray-400">
                  Longest streak:{' '}
                  <span className="text-white">
                    {github.longestStreak} days
                  </span>
                </p>
              </div>
              <div className="rounded-2xl border border-gray-700 bg-gray-900/70 p-5">
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  AI Wrapped
                </p>
                <p className="mt-3 text-3xl font-bold">
                  {formatNumber(ai.totalTokens)}
                </p>
                <p className="mt-1 text-sm text-gray-400">tokens</p>
                <p className="mt-4 text-sm text-gray-400">
                  Estimated API cost:{' '}
                  <span className="text-white">${ai.totalCost.toFixed(2)}</span>
                </p>
              </div>
            </div>
            <div className="hidden mt-4 rounded-2xl border border-gray-700 bg-gray-900/70 p-5">
              <p className="text-sm text-gray-300">
                @{username} · {year}
              </p>
              <p className="mt-2 text-sm text-gray-400">
                GitHub contributions and AI token usage are shown side by side
                and should not be interpreted as equivalent measures.
              </p>
              <button
                onClick={() => window.print()}
                className="mt-5 rounded-lg bg-purple-600 px-4 py-3 font-semibold"
              >
                Generate recap card
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
