import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { FlaskConical, GitCommitHorizontal } from 'lucide-react'
import PageHeader from '@/components/dashboard-ui/PageHeader'

interface BetaInfo { generatedAt: string; base: string; notes: string; count: number; fileCount: number }

function useBetaInfo() {
  const [info, setInfo] = useState<BetaInfo | null>(null)
  useEffect(() => {
    const load = () => fetch('/app-api/beta-info').then((r) => r.json()).then(setInfo).catch(() => {})
    load()
    const id = setInterval(load, 30_000)
    return () => clearInterval(id)
  }, [])
  return info
}

/** 閲覧者の時刻での年月日(YYYY-MM-DD) */
const day = (s: string) => (s ? new Date(s).toLocaleDateString('sv-SE') : '')

export default function BetaPage() {
  const { t } = useTranslation()
  const info = useBetaInfo()
  const diff = useLocation().pathname.replace(/\/$/, '') === '/beta/diff'
  useEffect(() => { document.title = `${diff ? t('bt.titleDiff') : t('bt.titleNew')} - おはツイKeeper` }, [diff, t])
  const lines = (info?.notes ?? '').split('\n').map((l) => l.replace(/^\s*[-*]\s*/, '').trim()).filter(Boolean)
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageHeader
        icon={diff ? GitCommitHorizontal : FlaskConical}
        title={diff ? t('bt.titleDiff') : t('bt.titleNew')}
        desc={diff ? t('bt.descDiff', { base: info?.base || t('bt.latest') }) : t('bt.descNew')}
        right={<span className="flex items-center gap-4 text-sm">
          {diff
            ? <Link to="/beta" className="text-d-text2 underline">{t('bt.toList')}</Link>
            : <Link to="/beta/diff" className="text-d-text2 underline">{t('bt.toDiff')}</Link>}
          <a href="https://beta.ohatwikeeper.com/dashboard" className="text-d-text underline">{t('bt.try')}</a>
        </span>}
      />
      {!info && <p className="text-sm text-d-text3">{t('tml.loading')}</p>}
      {info && !diff && (lines.length
        ? <ul className="flex flex-col gap-2">{lines.map((l, i) => <li key={i} className="rounded-lg border border-d-border px-4 py-3 text-sm text-d-text">{l}</li>)}</ul>
        : <p className="text-sm text-d-text3">{t('bt.noNotes')}</p>)}
      {info && diff && (info.count || info.fileCount
        ? <p className="flex items-baseline gap-3 rounded-lg border border-d-border px-4 py-3 text-sm">
            <span className="grow text-d-text">{t('bt.counts', { c: info.count, f: info.fileCount })}</span>
            <time className="text-xs text-d-text3">{day(info.generatedAt)}</time>
          </p>
        : <p className="text-sm text-d-text3">{t('bt.noDiff')}</p>)}
    </div>
  )
}
