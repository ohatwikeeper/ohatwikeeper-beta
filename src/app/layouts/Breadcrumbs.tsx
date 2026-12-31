import { Fragment } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'
import { useCrumbs, useCrumbLabels } from './crumbStore'

// 先頭セグメント → 翻訳キー or 固定ラベル(それ以外は公開UUIDとして扱う)
const TOP: Record<string, string> = {
  dashboard: 'nav.dashboard', folder: 'nav.folder', notification: 'nav.notification', 'r-links': 'nav.rlinks', settings: 'nav.settings', security: 'sec.tab',
  settings_api: 'bc.settingsApi', recap: 'nav.dashboard', tools: 'nav.tools', search: 'nav.search', dev: 'nav.dev',
  terminal: 'nav.terminal', howtouse: 'nav.howtouse', patchnote: 'nav.patchnote', terms: 'nav.terms', policy: 'nav.policy',
  ranking: 'nav.ranking', cli: 'nav.cli', diff: 'nav.diff', survey: 'nav.survey', extensions: 'nav.extension', extension: 'nav.extension', details: 'bc.details', u: 'bc.user',
  beta: 'nav.beta', timeline: 'nav.timeline', 'api-docs': 'nav.apidocs',
}
const SUB: Record<string, string> = {
  get_tweeturl: 'bc.tweeturl', search_ohatwi: 'bc.searchOhatwi', 'api-docs': 'bc.apiDocs', today: 'bc.today', webhook: 'Webhook', log: 'bc.log',
  result: 'bc.result', awards: 'bc.awards', graph: 'bc.graph', gallery: 'bc.gallery', recap: 'bc.recap', folders: 'bc.folder', folder: 'bc.folder', grass: 'bc.graph',
}
// /settings 直下のタブ(ほかのページの同名スラッグに当たらないよう、設定の下だけで使う)
const SETTINGS_SUB: Record<string, string> = {
  account: 'st.tabAccount', notify: 'st.tabNotify', apikey: 'st.tabApi', api: 'st.tabApi', webhooks: 'Webhook', widgets: 'st.wgHead', theme: 'tab.theme', security: 'sec.tab', sessions: 'sec.tab', email: 'bc.settingsEmail',
}
// 実在しない中間パスは、リンク先をここへ寄せる
const LINK_TO: Record<string, string> = { '/tools/get_tweeturl/search': '/tools/get_tweeturl', '/settings/webhook': '/settings' }

/** 現在のパスをパンくずで表示する(全ページ共通)。幅が足りないときは、今いるページの名前が読めるよう、上の階層から先に縮める */
export default function Breadcrumbs() {
  const { pathname } = useLocation()
  const { t, i18n } = useTranslation()
  // 対応表の値が翻訳キーなら訳し、固定ラベル(Webhook など)はそのまま出す
  const tr = (k: string) => (i18n.exists(k) ? t(k) : k)
  const segs = pathname.replace(/\.php$/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const label = (seg: string, i: number) => {
    if (names[seg]) return names[seg]
    if (i === 0) { const k = TOP[seg]; return k ? tr(k) : seg }
    if (segs[0] === 'tools' && seg === 'search') return t('bc.filter')
    if (segs[0] === 'settings' && i === 1 && SETTINGS_SUB[seg]) return tr(SETTINGS_SUB[seg])
    if (segs[0] === 'settings' && segs[1] === 'apikey' && seg === 'usage') return t('au.docTitle')
    return SUB[seg] ? tr(SUB[seg]) : seg
  }
  const over = useCrumbs()
  const names = useCrumbLabels()
  const crumbs = segs.length ? segs : ['']
  let acc = ''
  if (over) return <CrumbList items={over} />
  return (
    <nav aria-label={t('bc.label')} className="flex min-w-0 items-center gap-2 text-sm">
      {crumbs.map((seg, i) => {
        acc += seg ? '/' + encodeURIComponent(seg) : ''
        const last = i === crumbs.length - 1
        const text = seg ? label(seg, i) : t('nav.dashboard')
        const to = LINK_TO[acc] ?? (acc || '/')
        return (
          <Fragment key={i}>
            {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-d-text3" />}
            {last
              ? <span className="truncate font-medium text-d-text" aria-current="page">{text}</span>
              : <Link to={to} className="shrink-[99999] truncate text-d-text2 transition-colors hover:text-d-text">{text}</Link>}
          </Fragment>
        )
      })}
    </nav>
  )
}

function CrumbList({ items }: { items: { label: string; to?: string }[] }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('bc.label')} className="flex min-w-0 items-center gap-2 text-sm">
      {items.map((c, i) => (
        <Fragment key={i}>
          {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-d-text3" />}
          {c.to && i < items.length - 1
            ? <Link to={c.to} className="shrink-[99999] truncate text-d-text2 transition-colors hover:text-d-text">{c.label}</Link>
            : <span className={`truncate ${i === items.length - 1 ? 'font-medium text-d-text' : 'text-d-text2'}`} aria-current={i === items.length - 1 ? 'page' : undefined}>{c.label}</span>}
        </Fragment>
      ))}
    </nav>
  )
}
