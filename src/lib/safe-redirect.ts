/**
 * ログイン後などの戻り先として、同一サイト内のパスだけを認める。
 * ブラウザは URL 中のタブ・改行を取り除いて解釈するため、"/\t/evil.example" は "//evil.example"(外部サイト)になる。
 * 先頭の文字だけの検査では防げないので、制御文字を拒否したうえで実際に解決した先のオリジンも確かめる。
 * さらに "/./" や "/x/../" は解釈で消え、"/.//evil.example" が "//evil.example" に変わる。返すパスにも先頭の検査をかける。
 */
export function safeInternalPath(r: unknown, fallback = '/dashboard'): string {
  if (typeof r !== 'string' || !/^\/(?![/\\])/.test(r)) return fallback
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(r)) return fallback
  try {
    const u = new URL(r, window.location.origin)
    if (u.origin !== window.location.origin) return fallback
    const out = u.pathname + u.search + u.hash
    return /^\/(?![/\\])/.test(out) ? out : fallback
  } catch { return fallback }
}
