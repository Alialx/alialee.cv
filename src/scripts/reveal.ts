// Scroll-in reveal. Add data-reveal to an element (and optionally style="--i: n"
// for stagger). Content stays visible without JS or with reduced motion,
// because the hiding CSS only applies under `.js` and no-preference.
const items = document.querySelectorAll<HTMLElement>("[data-reveal]")

if (items.length && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in")
          io.unobserve(e.target)
        }
      }
    },
    { threshold: 0.2 }
  )
  items.forEach((el) => io.observe(el))
} else {
  items.forEach((el) => el.classList.add("is-in"))
}
