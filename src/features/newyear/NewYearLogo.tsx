import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SunriseMark } from './Sunrise'
import { useNewYear } from './season'

/** 文字ロゴ(children)に、正月の間だけ初日の出の印と年賀の言葉を添える。期間が過ぎれば children だけに戻る。
 *  日は押すと昇る。上のバー(BarSunrise)が無いページでは、auto を付けて自動でも昇らせる */
export default function NewYearLogo({ auto, children }: { auto?: boolean; children: ReactNode }) {
  const { t } = useTranslation()
  if (!useNewYear()) return children
  return (
    <div className="flex min-w-0 items-center gap-2">
      <SunriseMark auto={auto} />
      {/* 幅が足りなければ、年賀の言葉は次の行へ送って隠す。ロゴは縮めない */}
      <div className="flex h-5 min-w-0 flex-wrap items-baseline gap-x-2 overflow-hidden text-sm leading-5">
        {children}
        <span className="text-[11px] leading-5 font-medium whitespace-nowrap text-d-text2">{t('ny.greet')}</span>
      </div>
    </div>
  )
}
