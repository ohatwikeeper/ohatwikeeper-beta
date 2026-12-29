import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

// /api-docs (Scalar) をサイドメニューを保ったまま表示する(リロードなしで遷移させるため iframe)
export default function ApiDocsPage() {
  const { t } = useTranslation()
  useEffect(() => { document.title = `${t('nb.apiDocs')} - おはツイKeeper` }, [t])
  return <iframe src="/api-docs/embed" title={t('nb.apiDocs')} className="h-[calc(100vh-4rem)] w-full rounded-xl border border-[var(--arc-border)] bg-white" />
}
