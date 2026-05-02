import type { Issue, Severity } from '../lib/types'

const severityStyles: Record<Severity, { bg: string; text: string; border: string }> = {
  fatal: { bg: 'rgba(255,59,59,0.12)', text: '#FF3B3B', border: 'rgba(255,59,59,0.25)' },
  serious: { bg: 'rgba(255,128,0,0.12)', text: '#FF8000', border: 'rgba(255,128,0,0.25)' },
  warning: { bg: 'rgba(255,184,0,0.12)', text: '#FFB800', border: 'rgba(255,184,0,0.25)' },
  fine: { bg: 'rgba(102,102,102,0.12)', text: '#666666', border: 'rgba(102,102,102,0.25)' },
}

interface IssueCardProps {
  issue: Issue
  index: number
}

export default function IssueCard({ issue, index }: IssueCardProps) {
  const style = severityStyles[issue.severity]

  return (
    <div
      className="border border-border-main rounded-[4px] p-4 mb-3 animate-fade-in"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-center gap-3 flex-wrap">
        <span
          className="text-[10px] uppercase tracking-[0.1em] font-mono font-bold px-2 py-0.5 rounded-[2px]"
          style={{
            backgroundColor: style.bg,
            color: style.text,
            border: `1px solid ${style.border}`,
          }}
        >
          {issue.severity}
        </span>
        <span className="font-mono text-sm font-bold text-fg">
          {issue.title}
        </span>
        {issue.line && (
          <span className="text-[11px] text-muted-text font-mono">
            line {issue.line}
          </span>
        )}
      </div>

      <p className="text-[13px] text-muted-text font-sans mt-2 leading-relaxed">
        {issue.description}
      </p>

      {issue.fix && (
        <div className="mt-3 bg-code-bg rounded-[4px] p-3 border border-border-main">
          <span className="text-good text-[11px] font-mono font-bold">→ fix:</span>
          <span className="text-fg text-[12px] font-code ml-2">{issue.fix}</span>
        </div>
      )}
    </div>
  )
}
