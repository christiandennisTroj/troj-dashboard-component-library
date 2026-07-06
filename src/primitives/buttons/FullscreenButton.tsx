import { useState, useEffect } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'

interface Props {
  size?: number
  className?: string
}

export default function FullscreenButton({ size = 15, className = '' }: Props) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    function onChange() { setIsFullscreen(!!document.fullscreenElement) }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  function toggle() {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      document.documentElement.requestFullscreen()
    }
  }

  return (
    <button
      onClick={toggle}
      title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Enter fullscreen'}
      className={[
        'flex items-center justify-center w-7 h-7 rounded-md',
        'text-content-muted hover:text-accent hover:bg-accent/10',
        'transition-colors duration-150 cursor-pointer',
        className,
      ].join(' ')}
    >
      {isFullscreen ? <Minimize2 size={size} /> : <Maximize2 size={size} />}
    </button>
  )
}
