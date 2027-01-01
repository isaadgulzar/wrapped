'use client'

import { useState } from 'react'

const ordinal = (n: number) =>
  n % 100 >= 11 && n % 100 <= 13
    ? 'th'
    : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] || 'th'

export default function GitHubWrappedCard({
  github,
  username,
  year,
}: {
  github: any
  username: string
  year: string
}) {
  const [languageIndex, setLanguageIndex] = useState(0)
  const languages = (github.topModels || []).filter(
    (item: any) => item.model && item.model !== 'N/A'
  )
  const counts = new Map<string, number>(
    (github.dailyData || []).map(
      (day: any) => [day.date, Number(day.tokens || 0)] as [string, number]
    )
  )
  const max = Math.max(...counts.values(), 1)
  const months = Array.from({ length: 12 }, (_, index) => index)

  return (
    <div className="mx-auto w-full max-w-[540px] rounded-2xl border border-gray-700/50 bg-gray-800/30 p-5 text-white shadow-2xl md:p-8">
      <div className="flex gap-8">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2 text-sm">
            <img
              src="https://cdn.simpleicons.org/github/ffffff"
              alt="GitHub"
              className="h-6 w-6"
            />
            <strong>GitHub</strong>
            <span className="truncate text-gray-400">/{username}</span>
          </div>
          <div className="mt-5 whitespace-nowrap text-lg font-bold text-orange-400">
            🎯 {github.yearsOfCoding || 0}
            <sup>{ordinal(github.yearsOfCoding || 0)}</sup> Year In Code
          </div>
          <div className="mt-9 space-y-5">
            <div>
              <p className="text-sm text-gray-400">Top Language</p>
              {languages.length > 1 ? (
                <select
                  value={languageIndex}
                  onChange={event =>
                    setLanguageIndex(Number(event.target.value))
                  }
                  className="mt-1 w-full bg-transparent text-2xl outline-none"
                >
                  {languages.map((item: any, index: number) => (
                    <option
                      className="bg-gray-800"
                      key={item.model}
                      value={index}
                    >
                      {item.model}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="mt-1 text-2xl">{languages[0]?.model || 'N/A'}</p>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Stars</p>
              <p className="mt-1 text-2xl">{github.totalStars ?? 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Peak Month</p>
              <p className="mt-1 text-2xl">{github.mostActiveMonth || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Peak Day</p>
              <p className="mt-1 text-2xl">{github.mostActiveDay || 'N/A'}</p>
            </div>
          </div>
          <div className="mt-8 flex gap-7">
            <div>
              <p className="text-sm text-gray-400">Contributions</p>
              <p className="mt-1 whitespace-nowrap text-2xl font-bold text-orange-500">
                {Number(github.totalTokens || 0).toLocaleString()}🏆
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Streak</p>
              <p className="mt-1 whitespace-nowrap text-2xl">
                {github.longestStreak || 0}🔥
              </p>
            </div>
          </div>
          <div className="mt-auto pt-10">
            <img
              src="/projects/wrapped/wrapped-logo.svg"
              alt="Wrapped"
              className="h-8 w-auto"
            />
            <p className="mt-2 whitespace-nowrap text-xs text-gray-400">
              saadgulzar.dev/projects/wrapped/{year}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-[5px]">
          {months.map(month => (
            <div key={month} className="flex flex-col gap-[5px]">
              {Array.from({ length: 31 }, (_, index) => {
                const day = index + 1
                const valid =
                  day <= new Date(Number(year), month + 1, 0).getDate()
                const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                const count = counts.get(date) || 0
                const level = count
                  ? Math.min(4, Math.max(1, Math.ceil((count / max) * 4)))
                  : 0
                const colors = [
                  'rgba(55,65,81,.3)',
                  '#0e4429',
                  '#006d32',
                  '#26a641',
                  '#39d353',
                ]
                return (
                  <span
                    key={date}
                    className={`h-3.5 w-3.5 rounded-full ${valid ? '' : 'invisible'}`}
                    style={{ backgroundColor: colors[level] }}
                    title={`${date}: ${count} contributions`}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
