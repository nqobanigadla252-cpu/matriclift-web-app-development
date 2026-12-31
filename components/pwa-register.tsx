'use client'

import { useEffect, useState } from 'react'
import { Share, Smartphone, X } from 'lucide-react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'matriclift-install-dismissed'

export function PwaRegister() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [ios, setIos] = useState(false)
  const [installed, setInstalled] = useState(true)
  const [dismissed, setDismissed] = useState(true)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})

    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
    setInstalled(standalone)
    setDismissed(localStorage.getItem(DISMISS_KEY) === '1')
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios|edgios/i.test(navigator.userAgent)
    setIos(isIos && !standalone)

    const onPrompt = (event: Event) => { event.preventDefault(); setDeferred(event as BeforeInstallPromptEvent) }
    const onInstalled = () => { setDeferred(null); setInstalled(true) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled) }
  }, [])

  const hide = () => { setDismissed(true); localStorage.setItem(DISMISS_KEY, '1') }
  const install = async () => {
    if (!deferred || busy) return
    setBusy(true)
    try {
      await deferred.prompt()
      const choice = await deferred.userChoice
      if (choice.outcome === 'accepted') { setDeferred(null); setInstalled(true) }
      else hide()
    } finally { setBusy(false) }
  }

  const showIosHint = ios && !installed
  const canPrompt = Boolean(deferred) && !installed
  if ((!canPrompt && !showIosHint) || dismissed) return null

  return (
    <div className="install-banner" role="dialog" aria-label="Install MatricLift">
      <span className="install-icon"><Smartphone size={20} /></span>
      <span className="install-copy">
        <strong>Get the MatricLift app</strong>
        {canPrompt
          ? <small>Install it on your device — opens like an app, works offline and saves data.</small>
          : <small>Tap <Share size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> Share, then choose <b>Add to Home Screen</b>.</small>}
      </span>
      {canPrompt && <button className="install-btn" onClick={() => void install()} disabled={busy}>{busy ? 'Opening…' : 'Install'}</button>}
      <button className="install-close" onClick={hide} aria-label="Not now"><X size={16} /></button>
    </div>
  )
}
