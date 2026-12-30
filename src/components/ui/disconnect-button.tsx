import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** 解除 → (アニメーションで)確認 → 実行。操作がなければ元に戻る(既定は4秒)。
 *  確認のあいだだけ説明を出す行は、onAskChange で確認中かどうかを受け取り、読めるよう holdMs で時間を延ばす */
export function DisconnectButton({ onConfirm, onAskChange, holdMs = 4000 }: { onConfirm: () => void; onAskChange?: (ask: boolean) => void; holdMs?: number }) {
  const { t } = useTranslation()
  const [ask, setAsk] = useState(false)
  useEffect(() => {
    onAskChange?.(ask)
    if (!ask) return
    const id = window.setTimeout(() => setAsk(false), holdMs)
    return () => window.clearTimeout(id)
  }, [ask, holdMs, onAskChange])
  return (
    <Button
      variant="destructive" size="sm"
      onClick={() => { if (ask) { setAsk(false); onConfirm() } else setAsk(true) }}
      className={`relative min-w-[5.5rem] overflow-hidden border-red-500/30 transition-[background-color,color,box-shadow] duration-300 ${ask ? 'bg-red-500 text-white shadow-[0_0_14px_rgba(239,68,68,.5)] hover:bg-red-500' : ''}`}
    >
      {/* 2つの文言を同じ枠に重ねて、幅を長いほうに合わせる(言語によって確認側のほうが長い) */}
      <span className="grid place-items-center">
        <span aria-hidden={ask} className={`col-start-1 row-start-1 transition-all duration-300 ease-out ${ask ? '-translate-y-6 opacity-0' : 'translate-y-0 opacity-100'}`}>{t('st.unlink')}</span>
        <span aria-hidden={!ask} className={`col-start-1 row-start-1 transition-all duration-300 ease-out ${ask ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>{t('st.unlinkAsk')}</span>
      </span>
    </Button>
  )
}
