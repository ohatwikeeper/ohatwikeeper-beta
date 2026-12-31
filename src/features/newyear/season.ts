import { useSyncExternalStore } from 'react'

/** 2027年の正月表示(ロゴ、上のバーの線、初おはツイの印)の終わり。端末の時間帯によらず 2027-01-08 00:00 JST に元へ戻す */
const END = Date.parse('2027-01-08T00:00:00+09:00')
const active = () => Date.now() < END

// 終わりの時刻に知らせる。端末がスリープするとタイマーも止まるので、長くても1分ごとに見直す
function subscribe(notify: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const tick = () => {
    if (!active()) return notify()
    timer = setTimeout(tick, Math.min(END - Date.now(), 60_000))
  }
  tick()
  return () => clearTimeout(timer)
}

/** 正月の表示を出す期間か。開いたままのページも、終わりの時刻に切り替わる */
export const useNewYear = () => useSyncExternalStore(subscribe, active)

/**
 * その人の 2027 年最初の記録(uniqid)。記録の日時は JST の「2027-01-01 07:00:00」の形。
 * 渡す一覧には、絞り込む前の、1月の記録が全部入ったもの(全件か1月分)を使う。一部だけの一覧では、違う記録を選んでしまう
 */
export function firstOf2027(records: { uniqid: string; date: string }[]): string | null {
  let first: { uniqid: string; date: string } | null = null
  for (const r of records) if (r.date >= '2027-01-01' && r.date < '2027-01-08' && (!first || r.date < first.date)) first = r
  return first?.uniqid ?? null
}
