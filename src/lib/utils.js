import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function highlightText(str, highlight) {
  if (!highlight) return str
  const len = highlight.length
  const pos = str.toLowerCase().indexOf(highlight.toLowerCase())

  if (pos < 0) return str

  return (
    str.slice(0, pos) +
    `<span class="hl-res">${str.slice(pos, pos + len)}</span>` +
    str.slice(pos + len)
  )
}
