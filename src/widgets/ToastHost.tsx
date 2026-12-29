import { useEffect } from 'react'
import { ToastStack, ToastStackProvider, useToastStack } from '@/components/arc/toast-stack/toast-stack'
import { setToastApi } from '@/lib/toast'
import UpdateWatcher from '@/widgets/UpdateWatcher'

function Bridge() {
  const { toast, update, dismiss } = useToastStack()
  useEffect(() => {
    setToastApi({ toast, update, dismiss })
    return () => setToastApi(null)
  }, [toast, update, dismiss])
  return null
}

/** Arc ToastStack を提供し、lib/toast の命令的 API と接続する。 */
export default function ToastHost({ children }: { children: React.ReactNode }) {
  return (
    <ToastStackProvider>
      {children}
      <Bridge />
      <UpdateWatcher />
      {/* スマホ幅ではトーストが下端の全幅に出る。右下の操作ボタンがある画面では、その上へ逃がす(ボタン 24+54px、間隔 14px) */}
      <ToastStack position="bottom-left" className="max-[30rem]:[body:has(.aw-container)_&]:!bottom-[5.75rem]" />
    </ToastStackProvider>
  )
}
