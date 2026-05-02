import type { ReviewResult } from '../lib/types'
import GriefScore from './GriefScore'
import IssueCard from './IssueCard'

interface ReviewOutputProps {
  status: 'idle' | 'loading' | 'streaming' | 'done' | 'error'
  result: ReviewResult | null
  streamingText: string
  error?: string
}

const EXAMPLE_VERDICTS = [
  '"a 200-line useEffect that does 7 things. this is not a hook, this is a hostage situation."',
  '"you\'re storing the API key in localStorage. a 14-year-old with devtools could own your users."',
  '"this works. it shouldn\'t. you got lucky and you will get unlucky."',
]

const LOADING_MESSAGES = [
  'reading your sins...',
  'finding the problems...',
  'counting the regrets...',
  'preparing the autopsy...',
  'assessing the damage...',
]

function IdleState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] px-6">
      <div className="text-muted-text text-2xl font-mono mb-8">no regrets yet</div>
      <div className="space-y-4 max-w-lg">
        {EXAMPLE_VERDICTS.map((v, i) => (
          <div
            key={i}
            className="text-[13px] text-muted-text font-sans italic leading-relaxed pl-4 border-l-2 border-border-main"
          >
            {v}
          </div>
        ))}
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
      <div className="font-mono text-sm text-muted-text animate-pulse-slow">
        {LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]}
        <span className="cursor-blink ml-0.5">▌</span>
      </div>
    </div>
  )
}

function StreamingState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] px-6">
      <div className="font-mono text-sm text-muted-text mb-4 animate-pulse-slow">
        analyzing...
        <span className="cursor-blink ml-0.5">▌</span>
      </div>
      {text && (
        <pre className="text-[11px] text-muted-text font-code max-h-48 overflow-auto w-full bg-code-bg rounded-[4px] p-3 border border-border-main opacity-30">
          {text.slice(0, 200)}...
        </pre>
      )}
    </div>
  )
}

function ErrorState({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
      <div className="text-grief font-mono text-sm">
        error: {message || 'something went wrong'}
      </div>
      <div className="text-muted-text text-xs font-sans mt-2">try again</div>
    </div>
  )
}

function sortIssues(issues: ReviewResult['issues']) {
  const order = { fatal: 0, serious: 1, warning: 2, fine: 3 }
  return [...issues].sort((a, b) => order[a.severity] - order[b.severity])
}

function DoneState({ result }: { result: ReviewResult }) {
  const sortedIssues = sortIssues(result.issues)

  return (
    <div className="space-y-6 pb-8">
      <GriefScore score={result.griefScore} summary={result.summary} />

      {sortedIssues.length > 0 && (
        <div>
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-text font-mono mb-3">
            issues ({sortedIssues.length})
          </h3>
          {sortedIssues.map((issue, i) => (
            <IssueCard key={i} issue={issue} index={i} />
          ))}
        </div>
      )}

      {result.goodParts && result.goodParts.length > 0 && (
        <div>
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-good font-mono mb-3">
            things that don't suck
          </h3>
          <div className="space-y-2">
            {result.goodParts.map((part, i) => (
              <div
                key={i}
                className="text-[13px] text-good/80 font-sans pl-4 border-l-2 border-good/30 animate-fade-in"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {part}
              </div>
            ))}
          </div>
        </div>
      )}

      {result.verdict && (
        <div className="pt-4 border-t border-border-main">
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-text font-mono mb-2">
            verdict
          </div>
          <p className="text-lg font-mono italic text-fg leading-relaxed">
            "{result.verdict}"
          </p>
        </div>
      )}
    </div>
  )
}

export default function ReviewOutput({ status, result, streamingText, error }: ReviewOutputProps) {
  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      {status === 'idle' && <IdleState />}
      {status === 'loading' && <LoadingState />}
      {status === 'streaming' && <StreamingState text={streamingText} />}
      {status === 'done' && result && <DoneState result={result} />}
      {status === 'error' && <ErrorState message={error} />}
    </div>
  )
}
