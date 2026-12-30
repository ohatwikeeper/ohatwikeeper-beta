import type { Format, LocaleFinder, Plugin, Scanner } from '@x18n/core'
import { pathId } from '@x18n/core'
import ts from 'typescript'

// このサイトの辞書を x18n に読ませる定義。1つのファイルに全言語が入る形なので、ファイルごとに言語の数だけ辞書があるものとして渡す。
// - src/i18n/areas/*.ts : defineArea({ 'キー': [ja, en, …] })。並びは src/i18n/area.ts の LANG_ORDER
// - src/i18n/translations.ts : const base = { ja: { translation: { 'キー': '訳' } }, … }
export const LOCALES = ['ja', 'en', 'ko', 'de', 'fr', 'es', 'zh', 'pt', 'it', 'ru']
const FORMAT = 'site-areas'
const BASE = 'src/i18n/translations.ts'

const nameOf = (p: ts.ObjectLiteralElementLike) => (ts.isPropertyAssignment(p) && (ts.isStringLiteralLike(p.name) || ts.isIdentifier(p.name)) ? p.name.text : null)
const child = (o: ts.Expression | undefined, key: string): ts.Expression | undefined => {
  if (!o || !ts.isObjectLiteralExpression(o)) return
  const p = o.properties.find((x) => nameOf(x) === key)
  return p && ts.isPropertyAssignment(p) ? p.initializer : undefined
}

/** ファイルから、その言語の [キー, 訳の式] を取り出す */
function rows(sf: ts.SourceFile, locale: string): [ts.PropertyAssignment, ts.Expression][] {
  let table: ts.Expression | undefined
  const tuple = LOCALES.indexOf(locale)
  let base = false
  const visit = (n: ts.Node) => {
    if (table) return
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'defineArea') table = n.arguments[0]
    else if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === 'base') {
      const init = n.initializer && (ts.isAsExpression(n.initializer) || ts.isSatisfiesExpression(n.initializer)) ? n.initializer.expression : n.initializer
      table = child(child(init, locale), 'translation'); base = true
    } else ts.forEachChild(n, visit)
  }
  visit(sf)
  if (!table || !ts.isObjectLiteralExpression(table)) return []
  return table.properties.filter(ts.isPropertyAssignment).flatMap((p): [ts.PropertyAssignment, ts.Expression][] => {
    const v = base ? p.initializer : ts.isArrayLiteralExpression(p.initializer) ? p.initializer.elements[tuple] : undefined
    return v ? [[p, v]] : []
  })
}

const format: Format = {
  id: FORMAT,
  flatKeys: true,
  extensions: [],
  parse(text, { path, locale }) {
    const sf = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true)
    const tree: Record<string, string> = {}
    const ranges = new Map()
    for (const [p, v] of rows(sf, locale)) {
      const key = nameOf(p)
      if (key === null || !ts.isStringLiteralLike(v)) continue
      tree[key] = v.text
      ranges.set(pathId([key]), { key: { start: p.name.getStart(), end: p.name.end }, value: { start: v.getStart(), end: v.end } })
    }
    return { tree, ranges }
  },
}

/** 辞書にあるキーの先頭(st. や cm. など)。find が辞書を読むたびに集め直す */
let heads = new Set<string>()

const finder: LocaleFinder = {
  id: FORMAT,
  async find({ host }) {
    const files = [BASE, ...(await host.glob(['src/i18n/areas/*.ts']))]
    const texts = await Promise.all(files.map((f) => host.readFile(f)))
    heads = new Set(texts.flatMap((t) => [...(t ?? '').matchAll(/^\s*['"]([\w-]+)\.[^'"]+['"]: ?/gm)].map((m) => m[1])))
    // 1行に全言語が並ぶので、x18n からは書き換えず、読むだけにする
    return files.flatMap((path) => LOCALES.map((locale) => ({ path, locale, namespace: undefined, format: FORMAT, readonly: true })))
  },
}

// t() に直接書かず、{ label: 'nav.ranking' } のように表へ置いてから渡すキーも多い。先頭が辞書と同じ文字列は、使っているキーとして数える
const scanner: Scanner = {
  id: FORMAT,
  extensions: ['ts', 'tsx'],
  scan({ path, text }) {
    if (path.startsWith('src/i18n/areas/') || path === BASE || !path.startsWith('src/')) return { usages: [] }
    const usages = [...text.matchAll(/(?<=(['"]))([\w-]+)\.[\w.?-]+(?=\1)/g)]
      .filter((m) => heads.has(m[2]))
      .map((m) => ({ raw: m[0], range: { start: m.index, end: m.index + m[0].length }, kind: 'constant' as const, dynamic: false as const }))
    return { usages }
  },
}

export const siteAreas: Plugin = { name: FORMAT, runtime: 'node', formats: [format], localeFinders: [finder], scanners: [scanner] }
