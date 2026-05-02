interface CodeInputProps {
  code: string
  onChange: (code: string) => void
}

export default function CodeInput({ code, onChange }: CodeInputProps) {
  return (
    <div className="relative">
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        placeholder={"// paste your code here\n// we'll tell you what's wrong with it"}
        className="w-full min-h-[400px] bg-code-bg border border-border-main rounded-[4px] p-4 text-fg font-code text-[13px] leading-relaxed resize-y placeholder:text-muted-text/40 focus:border-border-hover transition-colors"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
      />
      <div className="absolute bottom-3 right-3 flex items-center gap-1">
        <span
          className={`text-[11px] font-mono tabular-nums ${
            code.length > 8000
              ? 'text-grief'
              : code.length > 5000
              ? 'text-warn'
              : 'text-muted-text'
          }`}
        >
          {code.length.toLocaleString()} / 10,000
        </span>
      </div>
    </div>
  )
}
