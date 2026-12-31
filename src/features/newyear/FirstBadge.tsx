import { useTranslation } from 'react-i18next'

/** その年の最初の記録に付ける「初おはツイ」の印。朱印のように、朱の地に白い文字で置く */
export default function FirstBadge({ className = '' }: { className?: string }) {
  const { t } = useTranslation()
  return <span className={`inline-flex h-5 w-fit items-center rounded-[5px] bg-(--ny-seal) px-1.5 text-[11px] leading-4 font-bold whitespace-nowrap text-white ${className}`}>{t('ny.first')}</span>
}
