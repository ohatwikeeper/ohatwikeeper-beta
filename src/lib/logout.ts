import { loadSession } from '@/lib/session'

/** ログアウトを送る(POST の画面遷移)。トークンは送る直前に取り直すので、長く開いたままの画面からでも通る */
export async function submitLogout() {
  const s = await loadSession(true)
  if (!s.logged_in) { window.location.href = '/'; return }
  const form = Object.assign(document.createElement('form'), { method: 'POST', action: '/login', hidden: true })
  for (const [name, value] of [['action', 'logout'], ['csrf_token', s.csrf_token]]) {
    form.append(Object.assign(document.createElement('input'), { type: 'hidden', name, value }))
  }
  document.body.append(form)
  form.submit()
}
