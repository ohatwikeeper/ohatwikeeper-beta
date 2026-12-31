import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Tip from '@/components/dashboard-ui/Tip'
import { TooltipProvider } from '@/components/ui/tooltip'

// 自動で昇るのは、ページを開いてから最初に見えた1つだけ。まだ見えていないほかの印は、昇った状態にする
let risen = false
const waiting = new Set<() => void>()

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('dash-reduce-motion')

/** 初日の出の印。押すたびに、日が水平線の下から昇り直す(動きは index.css の .sunrise) */
export default function Sunrise() {
  const { t } = useTranslation()
  const clip = useId()
  const ref = useRef<HTMLButtonElement>(null)
  // 0 = 動かさない。1 以上 = 昇った回数。key に使い、途中で押しても最初から描き直す
  const [runs, setRuns] = useState(0)
  const [wait, setWait] = useState(() => !risen && !calm())

  useEffect(() => {
    if (!wait) return
    const stop = () => setWait(false)
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      risen = true
      setRuns(1)
      waiting.forEach((f) => f())
    }, { threshold: 1 })
    waiting.add(stop)
    io.observe(ref.current!)
    return () => { waiting.delete(stop); io.disconnect() }
  }, [wait])

  return (
    <TooltipProvider>
      <Tip label={t('ny.replay')}>
        <button ref={ref} type="button" aria-label={t('ny.replay')} onClick={() => setRuns((n) => n + 1)} className="sunrise" data-state={runs ? 'rise' : wait ? 'wait' : 'up'}>
          <svg key={runs} viewBox="0 1.5 20 20" className="size-5" fill="none" aria-hidden>
            <clipPath id={clip}><path d="M0 0h20v13H0z" /></clipPath>
            <g clipPath={`url(#${clip})`}>
              <circle className="sunrise-glow" cx="10" cy="9.5" r="8" />
              <circle className="sunrise-sun" cx="10" cy="9.5" r="5.75" />
            </g>
            <path className="sunrise-horizon" d="M1 14h18" />
            <path className="sunrise-water" d="M5.5 16.5h9" />
            <path className="sunrise-water" d="M8 19h4" />
          </svg>
        </button>
      </Tip>
    </TooltipProvider>
  )
}
