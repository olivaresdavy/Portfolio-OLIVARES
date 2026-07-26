import Image from 'next/image'

/**
 * Décor de fond : circuit imprimé + halo lumineux pulsé.
 *
 * Le tracé était auparavant un SVG inline de 2,9 Mo (36 100 courbes de Bézier)
 * embarqué dans le bundle client. Il est désormais servi comme image statique :
 * `next/image` la sert en AVIF/WebP à la taille de l'écran, le GPU la compose
 * en une seule texture, et le composant n'expédie plus aucun JavaScript.
 *
 * Le halo est animé en CSS pur (transform + opacity uniquement) : l'animation
 * tourne sur le thread de composition et ne repeint jamais le fond.
 *
 * Master vectoriel d'origine : `git show 9f43828:front/components/CircuitAnimation.tsx`
 */
export default function CircuitAnimation() {
  return (
    <div className="circuit-layer" aria-hidden="true">
      {/* Conteneur porteur de la géométrie : `next/image fill` impose
          width/height:100% en style inline, qui l'emporterait sur une règle de
          classe. La rotation en mode portrait doit donc être appliquée ici. */}
      <div className="circuit-frame">
        <Image
          src="/circuit.png"
          alt=""
          fill
          sizes="100vw"
          quality={45}
          priority
          className="circuit-img"
        />
      </div>

      {/* Halo lumineux : un dégradé radial est déjà diffus, aucun filter:blur nécessaire */}
      <div className="circuit-glow" />
    </div>
  )
}
