import { apiSend } from '@/lib/dashboard/api'

/** title / description は翻訳キー(表示側で t() する)。fallback は element が画面に無いときに代わりに指す要素 */
export const TOUR_STEPS: { element: string; fallback?: string; title: string; description: string }[] = [
  { element: '#tour-center', title: 'tu.0t', description: 'tu.0d' },
  { element: '#share-url-block', title: 'tu.1t', description: 'tu.1d' },
  // スマホ幅ではリンク集がサイドメニューの中にあるので、それを開くボタンを指す
  { element: '#site-links-box', fallback: '#side-menu-button', title: 'tu.2t', description: 'tu.2d' },
  { element: '.add-post-form', title: 'tu.3t', description: 'tu.3d' },
  { element: '#bulk-add-btn', title: 'tu.4t', description: 'tu.4d' },
  { element: '#update-month-btn', title: 'tu.5t', description: 'tu.5d' },
  { element: '#streak-hero', title: 'tu.6t', description: 'tu.6d' },
  { element: '#contribution-graph', title: 'tu.7t', description: 'tu.7d' },
  { element: '.summary-stats', title: 'tu.8t', description: 'tu.8d' },
  { element: '#records-container', title: 'tu.9t', description: 'tu.9d' },
  { element: '#ohax-cli-card', title: 'tu.10t', description: 'tu.10d' },
]

/** ステップが指す要素。無ければ fallback、それも無ければ null */
export function tourTarget(step: { element: string; fallback?: string } | undefined): HTMLElement | null {
  if (!step) return null
  return document.querySelector<HTMLElement>(step.element) ?? (step.fallback ? document.querySelector<HTMLElement>(step.fallback) : null)
}

/** 使い方ツアーを開始する(実体は TourHost。終了時に完了フラグをサーバーへ送る) */
export function startTour() {
  window.dispatchEvent(new Event('ohatwi:tour'))
}

export function completeTour() {
  apiSend('complete_tour', 'POST').catch(() => {})
}
