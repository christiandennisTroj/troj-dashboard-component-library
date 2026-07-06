import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { nord } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface Props {
  value: string | object | null | undefined
  className?: string
  emptyLabel?: string
}

function toJsonString(value: string | object | null | undefined): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  return JSON.stringify(value, null, 2)
}

export default function JsonCodeBlock({ value, className = '', emptyLabel = 'No data.' }: Props) {
  const code = toJsonString(value)
  if (!code) {
    return <p className="text-sm text-content-muted">{emptyLabel}</p>
  }

  return (
    <div className={`min-h-0 w-full overflow-auto rounded-lg shadow-md text-xs font-mono ${className}`}>
      <SyntaxHighlighter
        language="json"
        style={nord}
        showLineNumbers
        wrapLongLines={false}
        customStyle={{
          margin: 0,
          padding: '8px',
          fontSize: 'inherit',
          fontFamily: 'inherit',
          lineHeight: 1.66667,
          borderRadius: 0,
          overflow: 'visible',
        }}
        lineNumberStyle={{
          display: 'inline-block',
          minWidth: '2.25em',
          paddingRight: '1em',
          textAlign: 'right',
          userSelect: 'none',
          color: '#4c566a',
          fontFamily: 'inherit',
          fontStyle: 'italic',
        }}
        codeTagProps={{
          style: {
            whiteSpace: 'pre',
            fontSize: 'inherit',
            fontFamily: 'inherit',
            lineHeight: 1.66667,
            padding: 0,
          },
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
