'use client'

import { useState } from 'react'
import { formatNumber } from '@/lib/parser'

const monthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function Activity({
  data,
  year,
  kind,
}: {
  data: any[]
  year: string
  kind: 'github' | 'ai'
}) {
  const counts = new Map<string, number>(
    (data || []).map(day => [day.date, Number(day.tokens || 0)])
  )
  const max = Math.max(1, ...counts.values())
  const colors =
    kind === 'github'
      ? ['#1d2935', '#0e4429', '#006d32', '#26a641', '#39d353']
      : ['#30272b', '#743c25', '#ad5528', '#e5681d', '#ff7417']

  return (
    <div className="min-w-0 rounded-xl bg-[#121a27] p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-2">
        <strong className="text-[10px] tracking-widest text-slate-300 sm:text-xs">
          {kind === 'github' ? 'GITHUB ACTIVITY' : 'AI ACTIVITY'}
        </strong>
        <span
          className={`text-[10px] sm:text-xs ${kind === 'github' ? 'text-emerald-400' : 'text-orange-400'}`}
        >
          {kind === 'github' ? 'Contributions' : 'Tokens'}
        </span>
      </div>
      <div className="grid grid-cols-12 gap-[2px] sm:gap-[3px]">
        {monthNames.map((month, monthIndex) => (
          <div
            key={month}
            className="flex min-w-0 flex-col items-center gap-[2px] sm:gap-[3px]"
          >
            <span className="w-full text-center text-[8px] leading-3 text-slate-500 sm:text-[9px]">
              <span className="sm:hidden">{month[0]}</span>
              <span className="hidden sm:inline">{month}</span>
            </span>
            {Array.from({ length: 31 }, (_, index) => {
              const day = index + 1
              const valid =
                day <= new Date(Number(year), monthIndex + 1, 0).getDate()
              const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const count = counts.get(date) || 0
              const level = count
                ? Math.min(4, Math.max(1, Math.ceil((count / max) * 4)))
                : 0
              return (
                <span
                  key={date}
                  className={`block w-full max-w-[10px] rounded-full ${valid ? '' : 'invisible'}`}
                  style={{
                    aspectRatio: '1 / 1',
                    backgroundColor: colors[level],
                  }}
                  title={`${date}: ${count}`}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CombinedCard({
  github,
  ai,
  username,
  year,
}: {
  github: any
  ai: any
  username: string
  year: string
}) {
  const [languageIndex, setLanguageIndex] = useState(0)
  const languages = (github.topModels || []).filter(
    (item: any) => item.model && item.model !== 'N/A'
  )
  const language = languages[languageIndex]?.model || 'N/A'

  return (
    <div
      className="w-full min-w-0 overflow-hidden rounded-3xl border border-slate-700 bg-[#172131] p-4 text-white sm:p-6"
      style={{
        boxSizing: 'border-box',
        backgroundImage:
          'radial-gradient(circle at top right, #34234f 0%, transparent 45%)',
      }}
    >
      <div className="flex items-center justify-center gap-2">
        <div className="flex shrink-0 items-center -space-x-1">
          <img
            src="https://cdn.simpleicons.org/github/ffffff"
            alt="GitHub"
            className="h-7 w-7 sm:h-8 sm:w-8"
          />
          <img
            src="/projects/wrapped/claude-logo.svg"
            alt="Claude"
            className="h-7 w-7 sm:h-8 sm:w-8"
          />
          <img
            src="/projects/wrapped/codex-logo.svg"
            alt="Codex"
            className="h-7 w-7 sm:h-8 sm:w-8"
          />
        </div>
        <span className="min-w-0 truncate rounded-full border border-slate-600 bg-slate-700/40 px-3 py-1 text-sm text-slate-300 sm:text-base">
          @{username}
        </span>
      </div>
      <h2 className="mt-4 text-center text-[clamp(15px,4.5vw,36px)] font-bold leading-tight tracking-wide text-orange-500 whitespace-nowrap">
        GitHub × AI Wrapped {year}
      </h2>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-6 sm:grid-cols-3 sm:gap-3">
        <div className="col-span-2 min-w-0 rounded-xl bg-slate-700/50 p-3 sm:col-span-1">
          <p className="text-[10px] uppercase tracking-widest text-white">
            Top language
          </p>
          {languages.length > 1 ? (
            <select
              aria-label="Top language"
              value={languageIndex}
              onChange={event => setLanguageIndex(Number(event.target.value))}
              className="mt-2 w-full bg-transparent text-lg font-bold text-slate-400 outline-none sm:text-xl"
            >
              {languages.map((item: any, index: number) => (
                <option key={item.model} value={index} className="bg-slate-800">
                  {item.model}
                </option>
              ))}
            </select>
          ) : (
            <p className="mt-2 truncate text-lg font-bold text-slate-400 sm:text-xl">
              {language}
            </p>
          )}
        </div>
        <div className="min-w-0 rounded-xl bg-slate-700/50 p-3">
          <p className="text-[10px] uppercase tracking-widest text-white">
            Contributions
          </p>
          <p className="mt-2 truncate text-lg font-bold text-[#39d353] sm:text-xl">
            {Number(github.totalTokens || 0).toLocaleString()} 🏆
          </p>
        </div>
        <div className="min-w-0 rounded-xl bg-slate-700/50 p-3">
          <p className="text-[10px] uppercase tracking-widest text-white">
            AI tokens
          </p>
          <p className="mt-2 truncate text-lg font-bold text-orange-500 sm:text-xl">
            {formatNumber(ai.totalTokens)}
          </p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-6 sm:gap-3">
        <Activity data={github.dailyData} year={year} kind="github" />
        <Activity data={ai.dailyData} year={year} kind="ai" />
      </div>
      <a
        href="https://saadgulzar.dev/projects/wrapped"
        className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-sky-400 hover:text-sky-300 sm:text-xs"
      >
        <svg
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" />
        </svg>
        https://saadgulzar.dev/projects/wrapped
      </a>
    </div>
  )
}
