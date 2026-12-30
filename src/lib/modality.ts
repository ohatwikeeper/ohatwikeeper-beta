// キーボードで移動しているあいだだけ <html data-modality="keyboard"> を付ける。フォーカスの枠(index.css)はこの印があるときだけ出す。
// :focus-visible だけに任せると、入力欄はマウスで押しても枠が出る。操作の手段で分けて、マウスとタッチでは出さない
const MOVE = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'])

const editable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !/^(button|checkbox|radio|range|submit|reset|file|color|image)$/.test(el.type)))

const CLIPS = /hidden|auto|scroll|clip/
/** 外側に出す枠(太さ 2px + すき間 2px)が、はみ出しを切る親に切られるか。切られるなら枠を内側に出す */
function clipped(el: Element) {
  const r = el.getBoundingClientRect()
  if (!r.width || !r.height) return false
  const g = 4
  for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
    const s = getComputedStyle(p)
    const x = CLIPS.test(s.overflowX), y = CLIPS.test(s.overflowY)
    if (!x && !y) continue
    const q = p.getBoundingClientRect()
    if ((x && (r.left - g < q.left || r.right + g > q.right)) || (y && (r.top - g < q.top || r.bottom + g > q.bottom))) return true
  }
  return false
}

export function watchModality() {
  const root = document.documentElement
  const set = (keyboard: boolean) => { if (keyboard) root.dataset.modality = 'keyboard'; else delete root.dataset.modality }
  // 文字を打つ欄の中の矢印キーは、カーソルの移動なので数えない。Tab はどこで押しても移動
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Tab' || (MOVE.has(e.key) && !editable(e.target))) set(true)
  }, true)
  // 枠の出し方は、フォーカスが移るたびに決め直す。フォーカスで広がる部品(アイコンの列など)があるので、動きが終わった後にも見直す。離れたら印を外す
  const INSET = 'data-focus-inset'
  const fit = (el: Element) => { if (document.activeElement === el && root.dataset.modality === 'keyboard') el.toggleAttribute(INSET, el.hasAttribute(INSET) || clipped(el)) }
  window.addEventListener('focusin', (e) => {
    const el = e.target
    if (!(el instanceof Element)) return
    fit(el)
    requestAnimationFrame(() => fit(el))
    setTimeout(() => fit(el), 350)
  }, true)
  window.addEventListener('focusout', (e) => { if (e.target instanceof Element) e.target.removeAttribute(INSET) }, true)
  for (const type of ['pointerdown', 'mousedown', 'touchstart'] as const) window.addEventListener(type, () => set(false), { capture: true, passive: true })
}
