'use client'
import { useEffect, useRef, useState } from 'react'

type VisitMessages = {
  firstVisit: ReadonlyArray<string>
  shortReturn: ReadonlyArray<string>
  longReturn: ReadonlyArray<string>
  /**
   * Phrase de `firstVisit` à animer avec des points de suspension plutôt que
   * frappée lettre par lettre. Comparaison insensible à la casse.
   */
  dotsPhrase?: string
}

type UseTypewriterResult = {
  lines: string[]
  hasFinished: boolean
}

const LAST_VISIT_KEY = 'last_visit'
const VISITED_KEY = 'visited_homepage'

/**
 * ⚠️ `messages` doit être une référence stable (constante définie hors du
 * composant), sinon l'effet se relance à chaque rendu.
 */
export function useTypewriter(messages: VisitMessages): UseTypewriterResult {
  const [lines, setLines] = useState<string[]>([])
  const [hasFinished, setHasFinished] = useState(false)

  const typingRef = useRef<NodeJS.Timeout | null>(null)
  const pauseRef = useRef<NodeJS.Timeout | null>(null)
  const dotsRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Gestion des retours rapides/lents
    const lastVisit = localStorage.getItem(LAST_VISIT_KEY)
    const visited = localStorage.getItem(VISITED_KEY)
    const now = Date.now()

    if (visited && lastVisit) {
      const minutes = (now - parseInt(lastVisit, 10)) / 1000 / 60
      const quickReturn = minutes < 15
      setLines(quickReturn ? [messages.shortReturn[0]] : [messages.longReturn[0]])
      setHasFinished(true)
      localStorage.setItem(LAST_VISIT_KEY, now.toString())
      return
    }

    const phrases = messages.firstVisit
    let phraseIndex = 0
    let charIndex = 0
    let currentLine = ''
    let tempDisplayed: string[] = []

    const clearTimers = () => {
      if (typingRef.current) clearInterval(typingRef.current)
      if (pauseRef.current) clearTimeout(pauseRef.current)
      if (dotsRef.current) clearInterval(dotsRef.current)
    }

    const startTyping = () => {
      clearTimers()

      typingRef.current = setInterval(() => {
        const phrase = phrases[phraseIndex]

        // Cas spécial : phrase d'initialisation animée avec des points.
        // (l'ancienne version comparait une chaîne mise en minuscules à un
        // littéral capitalisé — la condition était toujours fausse)
        const marker = messages.dotsPhrase?.toLowerCase()
        if (marker && phrase.toLowerCase().includes(marker)) {
          if (typingRef.current) clearInterval(typingRef.current)
          let dots = ''
          let repeat = 0
          dotsRef.current = setInterval(() => {
            dots = dots.length < 3 ? dots + '.' : ''
            setLines([...tempDisplayed, `${phrase}${dots}`])
            if (dots === '' && ++repeat >= 2) {
              if (dotsRef.current) clearInterval(dotsRef.current)
              tempDisplayed = [...tempDisplayed, `${phrase} ...`]
              phraseIndex++
              charIndex = 0
              pauseRef.current = setTimeout(startTyping, 600)
            }
          }, 400)
          return
        }

        // Frappe normale lettre par lettre
        currentLine += phrase[charIndex]
        setLines([...tempDisplayed, currentLine])
        charIndex++

        if (charIndex >= phrase.length) {
          if (typingRef.current) clearInterval(typingRef.current)
          tempDisplayed = [...tempDisplayed, currentLine]
          currentLine = ''
          phraseIndex++

          if (phraseIndex < phrases.length) {
            pauseRef.current = setTimeout(() => {
              charIndex = 0
              startTyping()
            }, 800)
          } else {
            localStorage.setItem(VISITED_KEY, 'true')
            localStorage.setItem(LAST_VISIT_KEY, now.toString())
            setHasFinished(true)
          }
        }
      }, 40)
    }

    startTyping()
    return clearTimers
  }, [messages])

  return { lines, hasFinished }
}
