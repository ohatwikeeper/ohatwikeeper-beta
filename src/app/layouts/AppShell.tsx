import SetupBanner from '@/features/onboard/SetupBanner'
import { SetupLock } from '@/features/onboard/OnboardGate'
import { useTranslation } from 'react-i18next'
import { Children, createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useOutlet, useLocation } from 'react-router-dom'
import { LogIn, PanelLeft } from 'lucide-react'
import { motion } from 'motion/react'
import Breadcrumbs from './Breadcrumbs'
import { ScrollArea } from '@/components/arc/scroll-area/scroll-area'
import { TooltipProvider } from '@/components/ui/tooltip'
import { loginHref } from '@/components/dashboard-ui/LoginRequired'
import { useSession } from '@/lib/session'
import SideDrawer from './SideDrawer'
import { useNewYear } from '@/features/newyear/season'
import { BarSunrise } from '@/features/newyear/Sunrise'

const SlotCtx = createContext<((n: ReactNode) => void) | null>(null)

const PAGE_OUT_MS = 160

/**
 * サイドメニューのある全ページ共通の外枠。サイドバーの枠・スクロール領域はページ間移動でも作り直さず、
 * 各レイアウトが SidebarSlot でサイドバーの中身だけを差し込む(リロード感なし)。
 */
/** ページ切り替え演出の単位。設定画面のタブ(/settings/notify など)は同じページとして扱い、作り直さない */
const pageKeyOf = (p: string) => (/^\/settings(\.php|_api)?(\/[^/]+)?\/?$/.test(p) ? '/settings' : p)

export default function AppShell() {
  const { t: tr } = useTranslation()
  const { pathname, hash, search } = useLocation()
  const sess = useSession()
  const newYear = useNewYear()
  const pageKey = pageKeyOf(pathname)
  const [side, setSide] = useState<ReactNode>(null)
  // ページ移動: 前のページをブラーで消してから、新しいページをブラーで表示する
  const outlet = useOutlet()
  const [shownKey, setShownKey] = useState(pageKey)
  const frozen = useRef(outlet)
  if (shownKey === pageKey) frozen.current = outlet
  const leaving = shownKey !== pageKey
  const pageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (shownKey === pageKey) return
    const t = setTimeout(() => setShownKey(pageKey), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : PAGE_OUT_MS)
    return () => clearTimeout(t)
  }, [pageKey, shownKey])
  // ローディング表示が出ている間はブラーを保留し、消えた時点で表示アニメーションを始める
  useLayoutEffect(() => {
    const el = pageRef.current
    if (!el || leaving || !el.querySelector('[data-page-loader]')) return
    el.classList.add('is-loading')
    const done = () => queueMicrotask(() => {
      if (el.querySelector('[data-page-loader]')) return
      el.classList.remove('is-loading')
      void el.offsetWidth
      window.removeEventListener('ohax:page-loader-gone', done)
    })
    window.addEventListener('ohax:page-loader-gone', done)
    return () => window.removeEventListener('ohax:page-loader-gone', done)
  }, [shownKey, leaving])
  // ページ移動で新しく現れる項目は、先にスケルトンを出して少し後に中身へ置き換える(レイアウトがガクつかないように)
  // サイドメニューの開閉(PC幅のみ)。選択は端末に保存
  const [open, setOpen] = useState(() => { try { return localStorage.getItem('ohax_side_open') !== '0' } catch { return true } })
  const toggle = () => setOpen((o) => { try { localStorage.setItem('ohax_side_open', o ? '0' : '1') } catch { /* 保存不可は無視 */ } return !o })
  const [wide, setWide] = useState(() => matchMedia('(min-width: 1024px)').matches)
  useEffect(() => { const m = matchMedia('(min-width: 1024px)'); const f = () => setWide(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  // スマホ幅ではサイドメニューを本文の前に並べず、上のバーのボタンから引き出す。ページを移ったら閉じる
  const [drawer, setDrawer] = useState(false)
  useEffect(() => { setDrawer(false) }, [pathname, wide])
  // スマホ幅では、未ログインの訪問者のためにログインのボタンを上のバーに出す
  const guestBar = !wide && sess.ready && !sess.logged_in
  const mainRef = useRef<HTMLDivElement>(null)

  // ページ移動時は右側(スマホ幅はページ全体)のスクロールを先頭に戻す
  useEffect(() => {
    if (hash) return
    mainRef.current?.scrollTo(0, 0)
    if (!matchMedia('(min-width: 1024px)').matches) window.scrollTo(0, 0)
  }, [pageKey, hash])

  const blocks = (
    <div className="flex flex-col gap-8">
      {Children.toArray(side).map((c) => (
        // 上のブロックの高さが変わっても、下のブロックが跳ばずに滑って追従する
        <motion.div key={String((c as { key?: string }).key)} className="empty:hidden" layout="position" transition={{ duration: 0.25, ease: 'easeOut' }}>{c}</motion.div>
      ))}
    </div>
  )

  return (
    <TooltipProvider>
      <div className="dash-scope dash-shell max-lg:overflow-x-clip">
        <div className="mx-auto w-full max-w-[1400px] px-8 max-[640px]:px-4 lg:flex lg:h-full lg:min-h-0 lg:flex-col">
          <div className="relative grid min-h-0 grid-cols-[var(--side-w)_minmax(0,1fr)] gap-x-[var(--side-gap)] transition-[grid-template-columns,column-gap] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] max-lg:grid-cols-1 lg:flex-1"
            style={{ '--side-w': open ? '320px' : '0px', '--side-gap': open ? '48px' : '0px' } as React.CSSProperties}>
            {wide ? (
              <aside className={`min-h-0 min-w-0 overflow-hidden transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${open ? '' : 'pointer-events-none -translate-x-6 opacity-0'}`} inert={!open || undefined}>
                <ScrollArea fade={0} className="h-full w-[320px]" viewportClassName="pt-6 pb-8 pr-4">{blocks}</ScrollArea>
              </aside>
            ) : <SideDrawer open={drawer} onOpenChange={setDrawer}>{blocks}</SideDrawer>}
            <main className="relative flex min-h-0 min-w-0 flex-col">
            <div className={`flex ${newYear ? 'bar-mizuhiki' : 'bar-rule'} h-12 shrink-0 items-center gap-3 max-lg:sticky max-lg:top-0 max-lg:z-30 max-lg:-mx-8 max-lg:bg-d-bg/85 max-lg:px-8 max-lg:backdrop-blur-md max-[640px]:-mx-4 max-[640px]:px-4 lg:pr-3`}>
            <button type="button" id="side-menu-button" onClick={wide ? toggle : () => setDrawer(true)} aria-label={(wide ? open : drawer) ? tr('cn.sideClose') : tr('cn.sideOpen')} aria-expanded={wide ? open : drawer} aria-haspopup={wide ? undefined : 'dialog'}
              className="grid size-8 shrink-0 place-items-center rounded-md text-d-text2 transition-colors hover:bg-d-light hover:text-d-text max-lg:-ml-1.5">
              <PanelLeft className="size-4" />
            </button>
            <span className="h-5 w-px shrink-0 bg-d-border" />
            <Breadcrumbs />
            {/* ログインのボタンが後から出て日が横へ動かないよう、狭い幅ではログインの判定を待つ */}
            {(wide || sess.ready) && <BarSunrise tight={guestBar} />}
            {guestBar && (
              <a href={loginHref(pathname + search)} className={`${newYear ? 'relative' : 'ml-auto'} inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-d-accent px-3 text-[13px] leading-5 font-bold !text-d-accent-fg transition hover:brightness-110`}>
                <LogIn className="size-4 shrink-0" />{tr('guest.login')}
              </a>
            )}
          </div>
              {/* ページ全体を送る領域。端まで送ったあとの動き(引っ張って更新など)はブラウザに任せる */}
              <ScrollArea chain fade={0} className="min-h-0 flex-1" viewportClassName="pb-8 fab-clear lg:pr-3" viewportRef={mainRef}>
                <SlotCtx.Provider value={setSide}>
                  <SetupBanner />
                  <div key={shownKey} ref={pageRef} className={leaving ? 'page-blur-out' : 'page-blur-in'}>{leaving ? frozen.current : outlet}</div>
                </SlotCtx.Provider>
              </ScrollArea>
            <SetupLock />
            </main>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

/** サイドバーの中身を AppShell の常設枠へ渡す。key が同じ要素は作り直さず、増減した要素だけフェードする */
export function SidebarSlot({ children }: { children: ReactNode }) {
  const set = useContext(SlotCtx)
  useLayoutEffect(() => { set?.(children) })
  return null
}
