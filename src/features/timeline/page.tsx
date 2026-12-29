import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Plus, Trash2, History } from 'lucide-react'
import { Pagination } from '@/components/arc/pagination/pagination'
import { TimelinePanel } from './TimelinePanel'
import PageHeader from '@/components/dashboard-ui/PageHeader'

type Item = { id: number; action: 'add' | 'delete'; at: string; public_uuid: string; name: string; screen_name: string; avatar_url: string; url?: string; text?: string; count?: number; gone?: boolean; record?: Rec | null }
type Rec = { detail_id: string; date: string; likes: number; reposts: number; replies: number; views: number; image_url?: string | null; video_url?: string | null }

const dt = (s: string) => new Date(s.replace(' ', 'T') + (s.includes('Z') || s.includes('+') ? '' : '+09:00'))
const full = (s: string, lang: string) => dt(s).toLocaleString(lang, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
const dayKey = (s: string, lang: string) => dt(s).toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })

export default function TimelinePage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [items, setItems] = useState<Item[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [sel, setSel] = useState<Item | null>(null)

  useEffect(() => { document.title = `${t('tml.title')} - おはツイKeeper` }, [t])
  useEffect(() => {
    // ページを続けて切り替えたとき、遅れて届いた前のページの応答で上書きしない
    let alive = true
    setLoading(true)
    fetch(`/app-api/view/timeline?page=${page}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        if (!alive) return
        if (!Array.isArray(j?.items)) throw new Error('bad response')
        setItems(j.items); setPages(Number(j.pages) || 1); setFailed(false)
        document.querySelector('main')?.scrollTo({ top: 0 }); window.scrollTo({ top: 0 })
      })
      .catch(() => { if (alive) { setItems([]); setFailed(true) } })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [page])

  let last = ''
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <PageHeader icon={History} title={t('tml.title')} desc={t('tml.desc')} />
      {loading && <p className="text-sm text-d-text3">{t('tml.loading')}</p>}
      {!loading && failed && <p role="alert" className="text-sm text-d-danger">{t('tml.fail')}</p>}
      {!loading && !failed && !items.length && <p className="text-sm text-d-text3">{t('tml.empty')}</p>}
      <ol className="relative ml-4 border-l border-d-border">
        {items.map((it) => {
          const day = dayKey(it.at, lang), head = day !== last
          last = day
          const add = it.action === 'add'
          return (
            <li key={it.id} className="pb-5 pl-6">
              {head && <div className="-ml-6 mb-3 pl-6 pt-2 text-xs font-semibold text-d-text3">{day}</div>}
              <span className={`absolute -left-[11px] flex size-5 items-center justify-center rounded-full border border-d-border bg-d-bg ${add ? 'text-green-400' : 'text-red-400'}`}>
                {add ? <Plus className="size-3" /> : <Trash2 className="size-3" />}
              </span>
              <div className="@container rounded-xl border border-d-border bg-d-bg px-4 py-3">
                {/* 枠が狭いときは名前・動作・日時を折り返す。1行に並べると名前の幅が無くなり、日時がはみ出す */}
                <div className="flex items-start gap-2 text-sm @md:items-center">
                  <img src={it.avatar_url} alt="" className="size-6 shrink-0 rounded-full" loading="lazy" />
                  <div className="flex min-h-6 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 @md:contents">
                    <Link to={`/${it.public_uuid}`} className="max-w-full truncate leading-6 font-semibold text-d-text hover:underline @md:leading-5" data-user-card={it.public_uuid}>{it.name}</Link>
                    <span className="text-d-text2 @md:shrink-0">{add ? t('tml.added') : it.count && it.count > 1 ? t('tml.deletedN', { n: it.count }) : t('tml.deleted')}</span>
                    <time className="w-full text-xs text-d-text3 tabular-nums @md:ml-auto @md:w-auto @md:shrink-0" title={full(it.at, lang)}>{full(it.at, lang)}</time>
                  </div>
                </div>
                {add && it.text && (
                  <button type="button" onClick={() => setSel(it)} className="mt-2 block w-full cursor-pointer text-left line-clamp-3 break-words text-sm text-d-text2 hover:text-d-text">{it.text}</button>
                )}
                {add && it.gone && <p className="mt-2 text-sm text-d-text3">{t('tml.gone')}</p>}
              </div>
            </li>
          )
        })}
      </ol>
      {pages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-d-text2">
          <span className="tabular-nums">{page} / {pages}</span>
          <Pagination page={page} pageCount={pages} onPageChange={setPage} label={t('tml.title')} />
        </div>
      )}
      <TimelinePanel item={sel} onClose={() => setSel(null)} />
    </div>
  )
}
