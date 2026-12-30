import { CONFIG } from '@/lib/config'

/** 読み込みを打ち切るまでの時間。これを過ぎたら失敗として扱い、画面は失敗の表示と再試行へ進む */
const LIMIT_MS = 20_000

const apiOrigins = () => {
  const out = new Set([location.origin])
  try { if (CONFIG.API_BASE) out.add(new URL(CONFIG.API_BASE, location.origin).origin) } catch { /* 不正な設定は無視 */ }
  return out
}

/**
 * 自サイトの API への読み込み(GET)に時間切れを付ける。応答が来ないまま「読み込み中」で止まるのを防ぐ。
 * 取得は各画面が fetch を直接呼んでいるので、ここ 1 か所で全体に効かせる。
 * 書き込み(POST など)は対象外: 途中で打ち切ってもサーバー側の処理は止まらず、結果を取り違えるため。
 * 呼び出し側が自分で signal を渡したときも、その指定を優先して何もしない。
 */
export function installFetchTimeout() {
  const origins = apiOrigins()
  const native = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (input instanceof Request || init?.signal || (init?.method ?? 'GET').toUpperCase() !== 'GET') return native(input, init)
    let url: URL
    try { url = new URL(String(input), location.href) } catch { return native(input, init) }
    if (!origins.has(url.origin) || !/^\/(app-api|api)\//.test(url.pathname)) return native(input, init)
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(new DOMException('The request timed out', 'TimeoutError')), LIMIT_MS)
    return native(input, { ...init, signal: ctl.signal }).finally(() => clearTimeout(timer))
  }
}
