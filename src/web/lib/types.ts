export type Severity = 'fatal' | 'serious' | 'warning' | 'fine'

export interface Issue {
  severity: Severity
  title: string
  description: string
  line?: number
  fix?: string
}

export interface ReviewResult {
  griefScore: number
  summary: string
  issues: Issue[]
  goodParts: string[]
  verdict: string
}
