import React, { useEffect, useLayoutEffect, useState } from 'react'
import { Maximize, Minimize, Presentation, X } from 'lucide-react'

export function useProjector() {
  const [projector, setProjector] = useState(
    () => localStorage.projector === 'true',
  )
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('projector', projector)
    localStorage.projector = String(projector)
  }, [projector])
  useEffect(() => {
    if (!projector) return
    const handleKey = (event) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        event.isComposing ||
        document.fullscreenElement ||
        document.querySelector('dialog[open]')
      )
        return
      setProjector(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [projector])
  return { projector, projectorMode: () => setProjector((active) => !active) }
}

export function ProjectorButton({ onClick }) {
  return (
    <button
      className="projectorOpen"
      aria-label="Режим проектора"
      title="Режим проектора"
      onClick={onClick}
    >
      <Presentation size={20} aria-hidden="true" />
      <span>Проектор</span>
    </button>
  )
}

export function ProjectorBar({ exit, children }) {
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [error, setError] = useState(false)
  useEffect(() => {
    const changed = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])
  async function toggleFull() {
    setError(false)
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setError(true)
    }
  }
  const action = full ? 'Свернуть' : 'На весь экран'
  return (
    <div className="projectorBar" role="group" aria-label="Управление показом">
      <strong>
        <Presentation size={23} aria-hidden="true" />
        Проектор
      </strong>
      {children}
      {document.fullscreenEnabled && (
        <button
          type="button"
          className="projectorFull"
          title={action}
          aria-label={action}
          onClick={toggleFull}
        >
          {full ? <Minimize size={21} /> : <Maximize size={21} />}
          <span>{action}</span>
        </button>
      )}
      <button
        className="projectorExit"
        type="button"
        aria-label="Выключить режим проектора"
        title="Выключить режим проектора (Esc)"
        onClick={() => {
          if (document.fullscreenElement)
            document.exitFullscreen().catch(() => {})
          exit()
        }}
      >
        <X size={20} aria-hidden="true" />
        <span>Выйти</span>
      </button>
      {error && (
        <small role="status">Браузер заблокировал полноэкранный режим.</small>
      )}
    </div>
  )
}
