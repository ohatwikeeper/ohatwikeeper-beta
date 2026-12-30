import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CloudOff, RefreshCw } from 'lucide-react'
import AppEmpty from '@/components/dashboard-ui/AppEmpty'
import { Button } from '@/components/ui/button'
import { friendlyError } from '@/lib/dashboard/api'

/**
 * 一覧やページの中身を取得できなかったときの表示。「0件」の表示とは別に出し、その場でやり直せるようにする。
 * error を渡すと原因(通信・時間切れ・サーバー)に合わせた説明になる
 */
export default function LoadFailed({ error, onRetry, className }: { error?: unknown; onRetry: () => unknown; className?: string }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const retry = async () => {
    setBusy(true)
    try { await onRetry() } catch { /* 失敗したら同じ表示のまま */ } finally { setBusy(false) }
  }
  return (
    <div role="alert">
      <AppEmpty icon={CloudOff} title={t('cm.loadFail')} description={friendlyError(error, t('cm.loadFailD'))} className={className}>
        <Button variant="outline" size="sm" onClick={retry} disabled={busy}>
          <RefreshCw className={busy ? 'animate-spin' : undefined} />{t('cm.retry')}
        </Button>
      </AppEmpty>
    </div>
  )
}
