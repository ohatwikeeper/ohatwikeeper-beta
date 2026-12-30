import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, runnerImport, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

// ビルドごとに「年月日-公開リポジトリのコミットID先頭16桁」のバージョンを発行し、フッターに表示する(例: 20261005-b9cf23c5160504cc)。
// コミットID(40桁)は公開リポジトリ(ohatwikeeper/ohatwikeeper)のもの。top/.public-commit があればそれを優先(公開側には無いので自身のHEAD)
const ymd = new Date().toLocaleDateString('sv', { timeZone: 'Asia/Tokyo' }).replace(/-/g, '')
// フッターの GitHub リンク先リポジトリ名。非公開側(beta ビルド)は top/.public-repo、公開側は既定で正式版
const repo = (() => { try { const v = readFileSync(new URL('.public-repo', import.meta.url), 'utf8').trim(); if (/^[\w.-]+$/.test(v)) return v } catch {} return 'ohatwikeeper' })()
const commit = (() => {
  try { const v = readFileSync(new URL('.public-commit', import.meta.url), 'utf8').trim(); if (/^[0-9a-f]{40}$/.test(v)) return v } catch {}
  try { return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch { return '0'.repeat(40) }
})()

const version = `${ymd}-${commit.slice(0, 16)}`
// 同じバージョンを top-dist/version.json にも出す。開いているページはこれを見て、新しいデプロイに気づいたら再読み込みを促す(UpdateWatcher)。
// commit(40桁)も入れるのは、本番昇格時のフッターID書き換え(promote-on-vps.sh)の対象に含めて、JS 側と同じ値に揃えるため
const versionFile: Plugin = {
  name: 'version-file',
  generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version, commit }) }) },
}

// URL ごとの題を top-dist/page-titles.json に書き出す。サーバーが HTML の <title> に差し込み、読み込み後に題が変わらないようにする
const root = fileURLToPath(new URL('.', import.meta.url))
const pageTitles: Plugin = {
  name: 'page-titles',
  apply: 'build',
  async generateBundle() {
    const { module } = await runnerImport<{ pageTitles: () => unknown }>(`${root}src/i18n/page-titles.ts`, { root, configFile: false, logLevel: 'error', resolve: { alias: { '@': `${root}src` } } })
    this.emitFile({ type: 'asset', fileName: 'page-titles.json', source: JSON.stringify(module.pageTitles()) })
  },
}

// 開発専用の /dev_login は、この端末からの要求だけを中継する(ほかは 404)。中継の規則より前に、
// Node と同じ解釈(".." の解決と %xx の復号)をしたパスで判定する
const devLoginGuard = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
  let path = '/dev_login' // 解釈できないものは通さない側に倒す
  try { path = decodeURI(new URL(`http://localhost${req.url ?? '/'}`).pathname) } catch { /* 上の値のまま */ }
  if (!path.startsWith('/dev_login') || /^(::1$|(::ffff:)?127\.)/.test(req.socket.remoteAddress ?? '')) return next()
  res.statusCode = 404
  res.end()
}
const devLoginLocalOnly: Plugin = {
  name: 'dev-login-local-only',
  configureServer(s) { s.middlewares.use(devLoginGuard) },
  configurePreviewServer(s) { s.middlewares.use(devLoginGuard) }, // preview も server.proxy を引き継ぐ
}

export default defineConfig({
  define: { __BUILD_REPO__: JSON.stringify(repo), __BUILD_VERSION__: JSON.stringify(version), __BUILD_COMMIT__: JSON.stringify(commit) },
  plugins: [react(), tailwindcss(), versionFile, pageTitles, devLoginLocalOnly],
  base: '/',
  // 遅延ロードのページ内の依存も起動時にまとめて最適化する(後から見つかって再最適化→504 Outdated Optimize Dep になるのを防ぐ)
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}'] },
  // 開発時は Node(:8790) へ中継する
  server: {
    host: true,
    proxy: {
      '/api-docs': { target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790', changeOrigin: true },
      // 埋め込みウィジェットは Node が配信(SPAではない)
      '/widget': { target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790', changeOrigin: true },
      // /app-api は Node(Hono, server/) へ
      '/app-api': {
        target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790',
        changeOrigin: true,
        cookieDomainRewrite: {
          '*': 'localhost',
        },
      },
      // /api/v2/* は Node へ
      '/api/v2': {
        target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790',
        changeOrigin: true,
      },
      // /api/* の公開API・session_api.php も Node へ(PHP は撤去済み)
      '/api': {
        target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790',
        changeOrigin: true,
        cookieDomainRewrite: {
          '*': 'localhost',
        },
      },
      // ログインは Node へ(OAuth コールバックも /login)
      '/login': {
        target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790',
        changeOrigin: true,
        bypass: (req) => (req.method === 'GET' && !/[?&](code|oauth_token|action)=/.test(req.url ?? '') ? '/index.html' : undefined),
      },
      // Lapount 連携の開始だけ Node へ(戻り先の /auth/lapount/callback は SPA の画面)
      '/auth/lapount/start': { target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790', changeOrigin: true, cookieDomainRewrite: { '*': 'localhost' } },
      '/logout': { target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790', changeOrigin: true },
      // この端末以外からの要求は devLoginGuard が先に止める
      '/dev_login': {
        target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790',
        changeOrigin: true,
        cookieDomainRewrite: { '*': 'localhost' },
      },
      '/confirm_login': {
        target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790',
        changeOrigin: true,
      },
      '/app-api/auth': { target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790', changeOrigin: true },
      '/session_api.php': {
        target: process.env.VITE_NODE_ORIGIN ?? 'http://localhost:8790',
        changeOrigin: true,
        cookieDomainRewrite: {
          '*': 'localhost',
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'top-assets',
    emptyOutDir: true,
    // 最初に読むコードのうち、ライブラリを別のファイルに分ける。アプリだけを直した更新では、ライブラリ側のファイル名(中身のハッシュ)が変わらず、
    // 利用者のブラウザは取り直さずに済む。あとから読むページ専用のライブラリ(3D グラフなど)は、これまでどおりそのページのファイルに残す
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, tags: ['$initial'], priority: 20 },
            { name: 'vendor', test: /node_modules[\\/]/, tags: ['$initial'], priority: 10 },
          ],
        },
      },
    },
  },
})
