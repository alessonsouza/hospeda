import { useEffect, useRef, useState } from "react"

interface UseInViewOptions extends IntersectionObserverInit {
  triggerOnce?: boolean
}

export function useInView(options: UseInViewOptions = {}) {
  const { triggerOnce = true, threshold = 0.1, ...observerOptions } = options
  const ref = useRef<HTMLElement>(null)
  const [isInView, setIsInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          if (triggerOnce) {
            observer.unobserve(element)
          }
        } else if (!triggerOnce) {
          setIsInView(false)
        }
      },
      { threshold, ...observerOptions }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold, triggerOnce, observerOptions])

  return { ref, isInView }
}
