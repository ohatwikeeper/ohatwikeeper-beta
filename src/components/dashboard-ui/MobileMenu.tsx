import type { ReactNode } from 'react'

/** サイドメニューのリンク集の枠。使い方ツアーがこの枠を指す。行の高さは、以前この枠だった折りたたみ部品と同じ値を継がせる */
export default function MobileMenu({ children }: { children: ReactNode }) {
  return <div id="site-links-box" className="text-sm leading-relaxed text-d-text">{children}</div>
}
