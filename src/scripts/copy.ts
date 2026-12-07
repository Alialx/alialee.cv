// Copy buttons: code blocks ([data-copy-code]), fixed text ([data-copy-text])
// and the page link ([data-copy-link]). Feedback via the label and a toast.

const toast = document.querySelector<HTMLElement>("[data-toast]")
let toastTimer: number | undefined

export function showToast(message: string) {
  if (!toast) return
  toast.textContent = message
  toast.dataset.show = ""
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => delete toast.dataset.show, 1600)
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browsers / insecure contexts
    const ta = document.createElement("textarea")
    ta.value = text
    ta.setAttribute("readonly", "")
    ta.style.position = "fixed"
    ta.style.opacity = "0"
    document.body.append(ta)
    ta.select()
    const ok = document.execCommand("copy")
    ta.remove()
    return ok
  }
}

document.addEventListener("click", async (e) => {
  const btn = (e.target as Element).closest<HTMLButtonElement>(
    "[data-copy-code], [data-copy-text], [data-copy-link]"
  )
  if (!btn) return

  const text = btn.hasAttribute("data-copy-link")
    ? location.origin + location.pathname
    : btn.hasAttribute("data-copy-text")
      ? (btn.dataset.copyText ?? "")
      : (btn.closest(".code-block")?.querySelector("pre")?.innerText ?? "")

  const ok = await copy(text.replace(/\n$/, ""))
  if (btn.hasAttribute("data-copy-link")) {
    showToast(ok ? "Link copied" : "Couldn't copy the link")
    return
  }
  const label = btn.querySelector("span") ?? btn
  const prev = label.textContent
  label.textContent = ok ? "Copied" : "Failed"
  setTimeout(() => (label.textContent = prev), 1400)
})
