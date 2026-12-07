// Silent looping videos ([data-autoplay]): play only while on screen and the
// tab is visible; never with reduced motion (the poster stays as a still).
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
const videos = [
  ...document.querySelectorAll<HTMLVideoElement>("video[data-autoplay]"),
]
const visible = new Set<HTMLVideoElement>()

const sync = () => {
  for (const v of videos) {
    const shouldPlay = !reduce.matches && !document.hidden && visible.has(v)
    if (shouldPlay && v.paused) {
      v.muted = true
      v.play().catch(() => {
        /* autoplay refused: the poster stays */
      })
    } else if (!shouldPlay && !v.paused) {
      v.pause()
    }
  }
}

if (videos.length && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement
        if (e.isIntersecting) visible.add(v)
        else visible.delete(v)
      }
      sync()
    },
    { threshold: 0.35 }
  )
  videos.forEach((v) => io.observe(v))
  document.addEventListener("visibilitychange", sync)
  reduce.addEventListener("change", sync)
}
