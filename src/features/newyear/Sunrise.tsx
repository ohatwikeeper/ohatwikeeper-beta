import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Tip from '@/components/dashboard-ui/Tip'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useNewYear } from './season'

// 自動で昇るのは、ページを開いてから1回だけ。ページ移動で作り直されても、昇った状態のまま出す
let risen = false

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('dash-reduce-motion')

const CHECK_MS = 100
/** 自動の動きを始める前に、画面が落ち着いた状態がこの時間続くのを待つ */
const SETTLE_MS = 700
/** 読み込み表示が消えなくても、この時間で始める */
const LOADING_MAX_MS = 6000

/**
 * 押すたびに日が昇り直すボタン。中の絵は、data-state(wait = 昇る前、rise = 昇っている、up = 昇った状態)に応じて index.css で動かす。
 * auto なら、読み込み表示が消え、お知らせなどの窓にも隠れていない状態になってから、自動で1回昇る
 */
function SunriseButton({ auto = false, side, className, children }: { auto?: boolean; side?: 'top' | 'bottom'; className: string; children: ReactNode }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLButtonElement>(null)
  // 0 = 動かさない。1 以上 = 昇った回数。key に使い、途中で押しても最初から描き直す
  const [runs, setRuns] = useState(0)
  const [wait, setWait] = useState(() => auto && !risen && !calm())

  useEffect(() => {
    if (!wait) return
    let quiet = 0, waited = 0
    const timer = setInterval(() => {
      const r = ref.current!.getBoundingClientRect()
      const seen = !document.hidden && ref.current!.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      waited += CHECK_MS
      quiet = seen && (waited >= LOADING_MAX_MS || !document.querySelector('[data-page-loader]')) ? quiet + CHECK_MS : 0
      if (quiet < SETTLE_MS) return
      risen = true
      setWait(false)
      if (!calm()) setRuns((n) => n || 1) // 待つ間に、保存済みの設定で動きが切られることがある
    }, CHECK_MS)
    return () => clearInterval(timer)
  }, [wait])

  return (
    <TooltipProvider>
      <Tip label={t('ny.replay')} side={side}>
        <button ref={ref} type="button" aria-label={t('ny.replay')} onClick={() => { if (auto) risen = true; setWait(false); setRuns((n) => n + 1) }} className={className} data-state={wait ? 'wait' : runs ? 'rise' : 'up'}>
          <Fragment key={runs}>{children}</Fragment>
        </button>
      </Tip>
    </TooltipProvider>
  )
}

/** ロゴの横に置く、初日の出の小さな印 */
export function SunriseMark({ auto }: { auto?: boolean }) {
  const clip = useId()
  return (
    <SunriseButton auto={auto} className="sunrise">
      <svg viewBox="0 1.5 20 20" className="size-5" fill="none" aria-hidden>
        <clipPath id={clip}><path d="M0 0h20v13H0z" /></clipPath>
        <g clipPath={`url(#${clip})`}>
          <circle className="sunrise-glow" cx="10" cy="9.5" r="8" />
          <circle className="sunrise-sun" cx="10" cy="9.5" r="5.75" />
        </g>
        <path className="sunrise-horizon" d="M1 14h18" />
        <path className="sunrise-water" d="M5.5 16.5h9" />
        <path className="sunrise-water" d="M8 19h4" />
      </svg>
    </SunriseButton>
  )
}

/** 上のバーの右側に置く初日の出。バーの下の水引の線を水平線に見立て、その向こうから昇る。tight は、右隣にボタンがある狭い幅で、パンくずの幅を残すために前後を詰める */
export function BarSunrise({ tight }: { tight?: boolean }) {
  const { t } = useTranslation()
  const id = useId()
  if (!useNewYear()) return null
  return (
    <div className={`flex min-w-9 shrink-[9999] items-center self-stretch ${tight ? '-mx-2 grow justify-end' : 'ml-auto'}`}>
      {/* 幅が足りなければ、年賀の言葉は次の行へ送って隠す。パンくずより先に縮める */}
      <div className="flex h-5 min-w-0 flex-wrap justify-end overflow-hidden text-xs leading-5 font-medium text-d-text2">
        <span className="h-5 w-0" /><span className="pr-2 whitespace-nowrap">{t('ny.greet')}</span>
      </div>
      <SunriseButton auto side="bottom" className="bar-sunrise -mx-1.5">
        {/* 高さ 45px = バー(48px)から水引の線(3px)を除いた分。下端が水平線になる */}
        <svg viewBox="0 0 80 45" width="80" height="45" aria-hidden>
          <defs>
            <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stopColor="var(--ny-sun)" /><stop offset=".8" stopColor="var(--ny-sun-low)" /></linearGradient>
            <radialGradient id={`${id}g`}><stop offset=".4" stopColor="var(--ny-sun-low)" stopOpacity=".55" /><stop offset="1" stopColor="var(--ny-sun-low)" stopOpacity="0" /></radialGradient>
          </defs>
          <circle className="bar-sunrise-glow" cx="40" cy="36" r="38" fill={`url(#${id}g)`} />
          <circle className="bar-sunrise-sun" cx="40" cy="35" r="17" fill={`url(#${id}d)`} />
        </svg>
      </SunriseButton>
    </div>
  )
}
