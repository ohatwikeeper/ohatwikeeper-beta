import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Drawer } from '@base-ui/react/drawer'
import { PanelLeft } from 'lucide-react'
import NewYearLogo from '@/features/newyear/NewYearLogo'
import { useNewYear } from '@/features/newyear/season'

/**
 * スマホ幅のサイドメニュー。PC 幅で左に常設している中身(プロフィール、セットアップ、ページ一覧、共有欄)を、同じ並びのまま左から引き出す。
 * 開閉・フォーカスの閉じ込め・背面のスクロール止め・左へ払って閉じる操作は Base UI の Drawer に任せ、動きは index.css の .side-drawer で付ける。
 * 上端の行は本文側のバーと同じ高さ・同じ並びにして、開くボタンと同じ位置・同じアイコンで閉じられるようにする
 */
export default function SideDrawer({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) {
  const { t } = useTranslation()
  const newYear = useNewYear()
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection="left">
      <Drawer.Portal>
        <Drawer.Backdrop className="side-drawer-backdrop" />
        <Drawer.Viewport className="fixed inset-0 z-50">
          <Drawer.Popup className="side-drawer dash-scope">
            <div className={`sticky top-0 z-10 ${newYear ? 'bar-mizuhiki' : 'bar-rule'} flex h-12 items-center gap-3 bg-d-bg/85 px-4 backdrop-blur-md`}>
              <Drawer.Close aria-label={t('cn.sideClose')} className="-ml-1.5 grid size-8 shrink-0 place-items-center rounded-md text-d-text2 transition-colors hover:bg-d-light hover:text-d-text">
                <PanelLeft className="size-4" />
              </Drawer.Close>
              <span className="h-5 w-px shrink-0 bg-d-border" />
              <NewYearLogo><Link to="/" className="truncate text-sm font-extrabold tracking-tight !text-d-text no-underline">おはツイKeeper</Link></NewYearLogo>
            </div>
            <Drawer.Content className="flex flex-col gap-8 px-4 pt-5 pb-10">
              <Drawer.Title className="sr-only">{t('cn.sideMenu')}</Drawer.Title>
              {children}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
