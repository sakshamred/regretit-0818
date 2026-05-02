import { useState, useCallback } from 'react'
import type { ReviewResult } from '../lib/types'
import Header from '../components/Header'
import CodeInput from '../components/CodeInput'
import ReviewOutput from '../components/ReviewOutput'

const LANGUAGES = [
  'Auto-detect',
  'JavaScript',
  'TypeScript',
  'Python',
  'Rust',
  'Go',
  'Java',
  'C++',
  'Other',
]

type Status = 'idle' | 'loading' | 'streaming' | 'done' | 'error'

function parseReviewJSON(text: string): ReviewResult | null {
  // Strip markdown code fences if present
  let cleaned = text.trim()
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7)
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3)
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3)
  }
  cleaned = cleaned.trim()

  try {
    const parsed = JSON.parse(cleaned)
    if (typeof parsed.griefScore === 'number' && parsed.summary && parsed.issues) {
      return parsed as ReviewResult
    }
    return null
  } catch {
    return null
  }
}

export default function Index() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('Auto-detect')
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<ReviewResult | null>(null)
  const [streamingText, setStreamingText] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = useCallback(async () => {
    if (!code.trim() || code.length > 10000) return

    setStatus('loading')
    setResult(null)
    setStreamingText('')
    setErrorMsg('')

    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language: language === 'Auto-detect' ? undefined : language,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }))
        setErrorMsg(err.error || `HTTP ${res.status}`)
        setStatus('error')
        return
      }

      setStatus('streaming')

      const reader = res.body?.getReader()
      if (!reader) {
        setErrorMsg('No response stream')
        setStatus('error')
        return
      }

      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim()
            if (data === '[DONE]') continue
            try {
              const parsed = JSON.parse(data)
              if (parsed.text) {
                accumulated += parsed.text
                setStreamingText(accumulated)
              }
              if (parsed.error) {
                setErrorMsg(parsed.error)
                setStatus('error')
                return
              }
            } catch {
              // skip unparseable lines
            }
          }
        }
      }

      // Try to parse the full accumulated text
      const reviewResult = parseReviewJSON(accumulated)
      if (reviewResult) {
        setResult(reviewResult)
        setStatus('done')
      } else {
        setErrorMsg('Failed to parse review. The AI might have returned invalid JSON.')
        setStatus('error')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error')
      setStatus('error')
    }
  }, [code, language])

  const isDisabled = !code.trim() || code.length > 10000 || status === 'loading' || status === 'streaming'

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Header />

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* LEFT PANEL — INPUT */}
        <div className="lg:w-1/2 border-r border-border-main flex flex-col">
          <div className="px-6 pt-8 pb-4">
            <h1 className="font-mono text-2xl font-bold text-fg tracking-tight">
              regretit
            </h1>
            <p className="text-muted-text text-sm font-sans mt-1">
              paste your code. get the truth.
            </p>
          </div>

          <div className="px-6 pb-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-surface border border-border-main rounded-[4px] px-3 py-2 text-fg text-xs font-mono cursor-pointer hover:border-border-hover transition-colors"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 px-6 pb-3">
            <CodeInput code={code} onChange={setCode} />
          </div>

          <div className="px-6 pb-6 space-y-3">
            <button
              onClick={handleSubmit}
              disabled={isDisabled}
              className={`w-full font-mono text-sm py-3 rounded-[4px] border transition-all duration-200 ${
                isDisabled
                  ? 'border-border-main text-muted-text cursor-not-allowed bg-transparent'
                  : 'border-grief text-fg bg-transparent hover:bg-grief hover:text-bg cursor-pointer'
              }`}
            >
              {status === 'loading' || status === 'streaming'
                ? 'analyzing...'
                : 'run autopsy →'}
            </button>
            <p className="text-[11px] text-muted-text text-center font-sans">
              no data stored. no account needed. just truth.
            </p>
          </div>
        </div>

        {/* RIGHT PANEL — OUTPUT */}
        <div className="lg:w-1/2 bg-bg flex flex-col min-h-[500px]">
          <ReviewOutput
            status={status}
            result={result}
            streamingText={streamingText}
            error={errorMsg}
          />
        </div>
      </div>
    </div>
  )
}
