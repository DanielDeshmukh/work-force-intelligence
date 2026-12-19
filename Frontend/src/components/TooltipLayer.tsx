import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

type Placement = 'above' | 'below'

type TipLayout = {
  tooltipX: number
  y: number
  arrowShift: number
  placement: Placement
}

function tipTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null
  return node.closest('[data-tip]') as HTMLElement | null
}

const HIDE_MS = 260

export function TooltipLayer() {
  const tipRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLElement | null>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [visible, setVisible] = useState(false)
  const [positioned, setPositioned] = useState(false)
  const [text, setText] = useState('')
  const [layout, setLayout] = useState<TipLayout>({
    tooltipX: 0,
    y: 0,
    arrowShift: 0,
    placement: 'above',
  })

  function measure(el: HTMLElement) {
    const label = el.getAttribute('data-tip')
    const tip = tipRef.current
    if (!label || !tip) return

    const r = el.getBoundingClientRect()
    const anchorX = r.left + r.width / 2
    const gap = 8
    const pad = 12
    const tipW = tip.offsetWidth
    const tipH = tip.offsetHeight
    const half = tipW / 2

    let tooltipX = anchorX
    tooltipX = Math.max(pad + half, Math.min(window.innerWidth - pad - half, tooltipX))
    const arrowShift = anchorX - tooltipX

    const roomAbove = r.top - pad
    const roomBelow = window.innerHeight - r.bottom - pad
    const aboveFits = roomAbove >= tipH + gap + 6
    const belowFits = roomBelow >= tipH + gap + 6
    let placement: Placement = 'above'
    if (!aboveFits && belowFits) placement = 'below'
    else if (!aboveFits && !belowFits) {
      placement = roomBelow > roomAbove ? 'below' : 'above'
    }

    const y = placement === 'above' ? r.top - gap : r.bottom + gap

    setLayout({ tooltipX, y, arrowShift, placement })
  }

  const placeRef = useRef<(el: HTMLElement) => void>(() => {})

  placeRef.current = (el: HTMLElement) => {
    const label = el.getAttribute('data-tip')
    if (!label) return

    if (hideTimer.current) {
      clearTimeout(hideTimer.current)
      hideTimer.current = null
    }

    const keepOpen = visible && positioned
    activeRef.current = el
    if (!keepOpen) setPositioned(false)
    setText(label)
    setVisible(true)
  }

  useLayoutEffect(() => {
    const el = activeRef.current
    if (el && visible) {
      measure(el)
      setPositioned(true)
    }
  }, [visible, text])

  useEffect(() => {
    function place(el: HTMLElement) {
      placeRef.current(el)
    }

    function hide() {
      activeRef.current = null
      setVisible(false)
      setPositioned(false)
      if (hideTimer.current) clearTimeout(hideTimer.current)
      hideTimer.current = setTimeout(() => {
        setText('')
        hideTimer.current = null
      }, HIDE_MS)
    }

    function onPointerOver(e: PointerEvent) {
      const el = tipTarget(e.target)
      if (el) place(el)
    }

    function onPointerOut(e: PointerEvent) {
      const from = tipTarget(e.target)
      if (!from || from !== activeRef.current) return
      const to = e.relatedTarget
      if (to instanceof Node && from.contains(to)) return
      hide()
    }

    function onFocusIn(e: FocusEvent) {
      const el = tipTarget(e.target)
      if (el) place(el)
    }

    function onFocusOut(e: FocusEvent) {
      const from = tipTarget(e.target)
      if (!from || from !== activeRef.current) return
      const to = e.relatedTarget
      if (to instanceof Node && from.contains(to)) return
      hide()
    }

    function onReposition() {
      const el = activeRef.current
      if (el && visible) measure(el)
    }

    document.addEventListener('pointerover', onPointerOver)
    document.addEventListener('pointerout', onPointerOut)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.addEventListener('scroll', onReposition, true)
    window.addEventListener('resize', onReposition)

    return () => {
      document.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('pointerout', onPointerOut)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('scroll', onReposition, true)
      window.removeEventListener('resize', onReposition)
      if (hideTimer.current) clearTimeout(hideTimer.current)
    }
  }, [visible])

  const arrowStyle = { '--arrow-shift': `${layout.arrowShift}px` } as CSSProperties

  return (
    <div
      ref={tipRef}
      className={`owi-tooltip placement-${layout.placement}${visible && positioned ? ' on' : ''}`}
      style={{
        left: layout.tooltipX,
        top: layout.y,
        ...arrowStyle,
      }}
      role="tooltip"
    >
      <div className="owi-tooltip-inner">
        {text}
        <span className="owi-tooltip-caret" aria-hidden />
      </div>
    </div>
  )
}