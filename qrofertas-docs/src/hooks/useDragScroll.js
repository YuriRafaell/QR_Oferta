import { useEffect, useRef } from 'react'

export function useDragScroll() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let isDown   = false
    let startX   = 0
    let scrollLeft = 0
    let moved    = false

    const down = (e) => {
      if (e.button !== 0) return
      isDown    = true
      moved     = false
      startX    = e.pageX - el.offsetLeft
      scrollLeft = el.scrollLeft
      el.style.cursor     = 'grabbing'
      el.style.userSelect = 'none'
    }

    const up = () => {
      isDown = false
      el.style.cursor     = 'grab'
      el.style.userSelect = ''
    }

    const leave = () => {
      isDown = false
      el.style.cursor     = 'grab'
      el.style.userSelect = ''
    }

    const move = (e) => {
      if (!isDown) return
      e.preventDefault()
      const x    = e.pageX - el.offsetLeft
      const walk = x - startX
      if (Math.abs(walk) > 4) moved = true
      el.scrollLeft = scrollLeft - walk
    }

    // Block click after a drag so cards don't fire
    const clickCapture = (e) => {
      if (moved) {
        e.stopPropagation()
        e.preventDefault()
        moved = false
      }
    }

    el.style.cursor = 'grab'
    el.addEventListener('mousedown',  down)
    el.addEventListener('mouseup',    up)
    el.addEventListener('mouseleave', leave)
    el.addEventListener('mousemove',  move)
    el.addEventListener('click',      clickCapture, true)

    return () => {
      el.removeEventListener('mousedown',  down)
      el.removeEventListener('mouseup',    up)
      el.removeEventListener('mouseleave', leave)
      el.removeEventListener('mousemove',  move)
      el.removeEventListener('click',      clickCapture, true)
    }
  }, [])

  return ref
}
