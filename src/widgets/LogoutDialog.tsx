import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/shadcn-alert-dialog'
import { submitLogout } from '@/lib/logout'

const EVT = 'ohatwi:logout'
export const askLogout = () => window.dispatchEvent(new Event(EVT))

/** ログアウト前の確認ダイアログ(ヘッダーのボタン/メニュー/コマンドパレットから askLogout() で開く) */
export function LogoutDialog() {
  const { t: tr } = useTranslation()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const h = () => setOpen(true)
    window.addEventListener(EVT, h)
    // 古いリンク(/logout)で来た人には、サーバーが ?logout=1 を付けて送ってくる。印を URL から消して、確認を開く
    const q = new URLSearchParams(window.location.search)
    if (q.get('logout') === '1') {
      q.delete('logout')
      window.history.replaceState(window.history.state, '', window.location.pathname + (q.size ? `?${q}` : '') + window.location.hash)
      setOpen(true)
    }
    return () => window.removeEventListener(EVT, h)
  }, [])
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{tr('cn.loTitle')}</AlertDialogTitle>
          <AlertDialogDescription>{tr('cn.loDesc')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tr('lg.cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={() => { void submitLogout() }}>{tr('nb.logout')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
