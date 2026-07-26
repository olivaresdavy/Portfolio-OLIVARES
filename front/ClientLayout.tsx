'use client'
import { usePathname } from 'next/navigation'

/**
 * Transition d'entrée entre les pages.
 *
 * La version précédente enveloppait un `<div>` nu dans `<AnimatePresence mode="wait">` :
 * sans composant `motion`, aucune animation ne pouvait jouer — le composant ne faisait rien.
 *
 * L'animation est faite en CSS et non avec framer-motion : un `initial={{ opacity: 0 }}`
 * place `style="opacity:0"` dans le HTML rendu côté serveur, ce qui rend la page
 * invisible jusqu'à l'hydratation (et définitivement si le JS échoue). Une animation
 * CSS démarre dès le premier paint, sans dépendre du JavaScript.
 *
 * `key={pathname}` remonte le conteneur à chaque navigation, ce qui relance l'animation.
 */
export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div key={pathname} className="page-fade">
      {children}
    </div>
  )
}
