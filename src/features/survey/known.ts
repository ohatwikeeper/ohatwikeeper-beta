import { useEffect, useState } from 'react'
import { CONFIG } from '@/lib/config'

/** URL の名前がアンケートの一覧にあるか。調べている間は null。一覧を取れなかったときは、404 にせず true とみなす */
export function useSurveyKnown(slug: string): boolean | null {
  const [known, setKnown] = useState<boolean | null>(null)
  useEffect(() => {
    let alive = true
    setKnown(null)
    fetch(`${CONFIG.API_BASE}/app-api/surveys`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { if (alive && Array.isArray(j.surveys)) setKnown(j.surveys.some((x: { slug: string }) => x.slug === slug)) })
      .catch(() => { if (alive) setKnown(true) })
    return () => { alive = false }
  }, [slug])
  return known
}
