import { Button } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'

export default function NotFound() {
  const { tr } = useI18n()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 text-xl font-semibold">{tr('Page introuvable', 'Page not found')}</h1>
      <p className="mt-2 text-ink-soft">{tr('Le lien est peut-être erroné ou la page a été déplacée.', 'The link may be wrong or the page has moved.')}</p>
      <Button to="/" className="mt-6">{tr('Retour à l’accueil', 'Back to home')}</Button>
    </div>
  )
}
