// Pixel beams: square dots on a grid, switched on by an 8×8 ordered-dither
// (Bayer) matrix, in diagonal beams with streaks drifting toward the top
// right. Atmosphere behind the home hero, not animation: 12 frames a second,
// drawn only while on screen and while the tab is visible, and one still
// frame when the visitor asks for less motion.
// The idea follows Resume Matcher's "pixel beams" background
// (github.com/srbhr/Resume-Matcher, Apache 2.0).
//
// The dots take the element's text colour: set it with a class
// (`text-(--web-dots)`). Fills its box; position it yourself.
import { useEffect, useRef } from "react"

import { cn } from "~ui/lib/utils"

const CELL = 6 // dot pitch, CSS pixels
const DOT = 3 // dot size, CSS pixels
const FPS = 12
const ALPHA = 0.32
const MAX_DPR = 2

/** 8×8 Bayer matrix, thresholds 0–63: each level tiles the last four times. */
const BAYER: number[][] = (() => {
  let m = [[0]]
  while (m.length < 8) {
    const s = m.length
    const prev = m
    m = Array.from({ length: s * 2 }, (_, y) =>
      Array.from({ length: s * 2 }, (_, x) => {
        const base = prev[y % s]![x % s]! * 4
        const quad = [0, 2, 3, 1][(y >= s ? 2 : 0) + (x >= s ? 1 : 0)]!
        return base + quad
      })
    )
  }
  return m
})()

/** How lit a cell is (0–1) at time t (seconds): beams plus drifting streaks. */
export function beamLevel(col: number, row: number, t: number) {
  const along = col + row // runs along a beam (bottom left → top right)
  const across = col - row // across the beams
  const beam = Math.max(0, Math.sin(across * 0.045) * 0.5 + 0.1)
  const streak = Math.max(0, Math.sin(along * 0.08 - t * 2.2 + across * 0.013))
  return Math.min(1, beam * (0.35 + 0.65 * streak ** 6))
}

/** Is this cell's dot on? The dither turns a level into a pattern of dots. */
export const litAt = (col: number, row: number, t: number) =>
  beamLevel(col, row, t) * 64 > BAYER[row & 7]![col & 7]!

export function BeamsPattern({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let cols = 0
    let rows = 0
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / CELL)
      rows = Math.ceil(height / CELL)
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = getComputedStyle(canvas).color
      ctx.globalAlpha = ALPHA
      ctx.beginPath()
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols; col++)
          if (litAt(col, rows - row, t))
            ctx.rect(col * CELL, row * CELL, DOT, DOT)
      ctx.fill()
    }

    size()
    draw(0)
    if (still) return

    let visible = true
    let frame = 0
    let last = 0
    const start = performance.now()
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!visible || document.hidden || now - last < 1000 / FPS) return
      last = now
      draw((now - start) / 1000)
    }
    frame = requestAnimationFrame(loop)

    const seen = new IntersectionObserver(
      ([e]) => (visible = !!e?.isIntersecting)
    )
    seen.observe(canvas)
    const resized = new ResizeObserver(() => {
      size()
      draw((performance.now() - start) / 1000)
    })
    resized.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      resized.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none block size-full", className)}
    />
  )
}
