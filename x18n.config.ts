import { defineConfig } from '@x18n/core'
import { LOCALES, siteAreas } from './x18n.areas'

export default defineConfig({
  sourceLocale: 'ja',
  locales: LOCALES,
  plugins: [siteAreas],
  keyStyle: 'flat',
  keySeparator: false,
  // 番号を埋めてキーを組み立てている箇所(TopPage.tsx)
  usage: { keysInUse: ['tp.faqQ*', 'tp.faqA*', 'tp.sun*'] },
  // 助数詞(件・回)や区切りのように、訳さず空にする言語があるキーと、固有名だけのキー
  ignoreKeys: ['awd.uTimes', 'rcp.uCount', 'rcp.uTimes', 'df.uCount', 'rl.unitItems', 'rl.unitTimes', 'lp.notice', 'rc.wdSep', 'tp.mqCli'],
  // 原文を直した日付だけで見るので、訳が古いとは限らない。気づけるように参考として出す
  checks: { 'stale-translation': 'info' },
})
