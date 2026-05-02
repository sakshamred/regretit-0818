import { Github } from 'lucide-react'

export default function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border-main bg-bg">
      <div className="font-mono text-lg font-bold text-fg tracking-tight">
        regretit
      </div>
      <div className="flex items-center gap-4">
        <span className="text-muted-text text-xs font-sans hidden sm:inline">
          built with regret
        </span>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-text hover:text-fg transition-colors"
        >
          <Github size={16} />
        </a>
      </div>
    </header>
  )
}
