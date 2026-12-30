import { LANGS, resources } from './translations'
import { DOC_PAGES } from '@/features/howtouse/docs'
import { DOC_SECTIONS } from '@/features/howtouse/sections'

// URL ごとの <title>。ビルド時に top-dist/page-titles.json へ書き出し、サーバーが HTML を返すときに差し込む(server/src/page-title.ts)。
// 読み込み後に document.title が変わらないよう、各ページが設定する文字列と同じキーを使う。{{name}} などはサーバーが埋める。
const S = ' - おはツイKeeper'
type Dict = Record<string, string>
type Of = (d: Dict) => string
const key = (k: string): Of => (d) => d[k] ?? ''
const site = (k: string): Of => (d) => `${d[k] ?? ''}${S}`

/** 画面ごとの題。サーバーが条件で選ぶもの(見つからない・未ログイン・公開ページ)も名前で引けるようにする */
const NAMED: Record<string, Of> = {
  notFound: site('er.nfTitle'), userNotFound: site('er.unTitle'), login: site('lg.title'),
  home: site('cn.pubHome'), graph: key('gv.docG'), graph3d: (d) => `${d['g3.title'] ?? ''} - {{name}}${S}`,
  gallery: site('cn.pubGallery'), awards: key('gv.docA'), recap: key('rcp.doc'), folder: key('fd.docList'), folderView: key('fd.docPub'),
  patchnote: site('lp.pnTitle'), patchnoteVersion: site('lp.pnDetail'),
  survey: site('sv.listTitle'), surveyResult: site('sv.resTitle'), search: key('sr.doc'), searchQuery: key('sr.docQ'), handle: key('hd.doc'),
}

/** [パスの正規表現, 題, ログインが要るか]。上から順に照合する。旧 URL(*.php)は同じ画面を開くので並べて書く */
const ROUTES: [string, Of, boolean?][] = [
  ['', key('tp.docTitle')],
  ['dashboard(\\.php)?', key('dp.doc'), true],
  ['folder(\\.php)?', key('fd.doc'), true],
  ['notification(\\.php)?(/[^/]+)?', key('nt.doc'), true],
  ['recap(\\.php)?', key('rcp.doc'), true],
  ['settings/apikey/usage', site('au.docTitle'), true],
  ['settings/webhook/[^/]+(/log)?', site('wl.docTitle'), true],
  ['settings(\\.php|_api|/[^/]+)?', site('st.docTitle'), true],
  ['r-links(/.*)?', key('rl.doc'), true],
  ['onboard(/[^/]+)?', site('ob2.title')],
  ['login', NAMED.login], ['auth/lapount/callback', NAMED.login], ['confirm_login', site('lg.regTitle')],
  ['link-stats/[^/]+', key('rs.pDoc')],
  ['tools(/index\\.php)?', key('tl.listDoc')],
  ['tools/get_tweeturl(/search/[^/]+)?', site('tl.tuTitle')],
  ['tools/search_ohatwi(/[^/]+)?', site('tl.shTitle')],
  ['dev', key('dv.doc')], ['api-docs', site('nb.apiDocs')], ['dev/api-docs', site('nb.apiDocs')], ['terminal', site('cp.terminal')],
  ['howtouse(\\.php)?', site('lp.guide')],
  ...DOC_SECTIONS.map((s): [string, Of] => [`howtouse/${s.id}`, (d) => `${s.title} - ${d['lp.guide']}${S}`]),
  ...DOC_PAGES.map((p): [string, Of] => [`howtouse/${p.section.id}/${p.slug}`, (d) => `${p.title} - ${d['lp.guide']}${S}`]),
  ['beta', site('bt.titleNew')], ['beta/diff', site('bt.titleDiff')],
  ['timeline', site('tml.title')], ['terms', site('lp.terms')], ['policy(\\.php)?', site('lp.policy')],
  ['extension', key('ex.doc')], ['cli', key('cl.doc')],
  ['ranking(\\.php|/today|_today\\.php)?', key('rk.doc')],
  ['diff(\\.php|/[^/]+/[^/]+)?', key('df.doc')],
  ['details(\\.php|/[^/]+)', key('dt.doc')],
  ['survey', NAMED.survey],
]

export function pageTitles() {
  const all = (of: Of) => Object.fromEntries(LANGS.map(({ code }) => [code, of(resources[code].translation as Dict)]))
  return {
    named: Object.fromEntries(Object.entries(NAMED).map(([k, of]) => [k, all(of)])),
    routes: ROUTES.map(([path, of, auth]) => ({ path: `^/${path}/?$`, auth: !!auth, title: all(of) })),
  }
}
