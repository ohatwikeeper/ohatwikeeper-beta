import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { safeInternalPath } from '@/lib/safe-redirect'

// Lapount から #access_token 付きで戻るページ。API で1回だけ検証し、結果の遷移先へ移動する
export default function LapountCallbackPage() {
  const { t } = useTranslation()
  const [err, setErr] = useState('')
  useEffect(() => { document.title = `${t('lg.title')} - おはツイKeeper` }, [t])
  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const token = h.get('access_token')
    history.replaceState(null, '', window.location.pathname)
    if (!token) { setErr(t('lc.fail')); return }
    fetch('/app-api/auth/lapount/verify', {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ access_token: token }),
    })
      .then(async (r) => ({ ok: r.ok, j: await r.json().catch(() => ({})) }))
      .then(({ ok, j }) => {
        if (ok && j.redirect) window.location.replace(safeInternalPath(j.redirect))
        else setErr(j.error || t('lc.fail'))
      })
      .catch(() => setErr(t('lc.fail')))
  }, [])
  return (
    <div className="dash-scope grid min-h-screen place-items-center bg-d-bg px-6 text-d-text">
      {err ? <div className="text-center"><p className="text-sm text-red-400">{err}</p><a href="/login" className="mt-4 inline-block text-sm underline">{t('lc.back')}</a></div> : <p className="text-sm text-d-text2">{t('lc.wait')}</p>}
    </div>
  )
}
