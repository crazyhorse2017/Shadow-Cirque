import effectsData from './effects.json'
import {
  browserColors, colorParts, colorStates, hoverKinds, hoverParts, kindOf, motionParts, shapeParts, shapeProps, textParts, textProps,
  type HoverKind, type Part, type Target,
} from './slots'
import { design, fixedHeader, paletteExtras, siteVars, targets } from './targets'

// Applies the editor's "Design studio" (design.json, imported in targets.ts). An empty setting leaves the site's own style alone.

type Settings = Record<string, any>
type Effect = { base: string; hover: string; extra?: string; track?: number }
type Effects = {
  [K in HoverKind]: Record<string, Effect>
} & { [K in 'click' | 'easing' | 'ambient' | 'text' | 'pattern' | 'bgMotion' | 'overlay' | 'shadow' | 'look' | 'mask' | 'scroll']: Record<string, string> } & {
  entrance: Record<string, Keyframe[]>
  palette: Record<string, string[]>
  keyframes: string[]
}
const fx = effectsData as unknown as Effects

/** Settings come from people typing in a form: keep a value from closing the rule or the style tag it sits in. */
const safe = (value: unknown) => String(value ?? '').replace(/[{}<>;]/g, '').trim()
const num = (value: unknown, fallback: number) => (value === '' || value == null || Number.isNaN(Number(value)) ? fallback : Number(value))
/** A number typed without a unit means pixels. */
const size = (value: unknown) => safe(value).replace(/^-?[\d.]+$/, '$&px')
const at = (part: Target, state = '') => `:root :is(${targets[part]})${state}`
/** Spacing, backgrounds and movement of body text go on each paragraph, not the whole page. */
const box = (part: Part): Target => (part === 'text' ? 'paragraph' : part)
const rule = (selector: string, css: string) => (css ? `${selector}{${css}}\n` : '')
/** Chosen settings beat colours and sizes written directly on an element. */
const firm = (list: string[][]) => list.map(([k, v]) => (v ? `${k}:${v}!important;` : '')).join('')
const easingOf = (name: unknown) => fx.easing[String(name)] ?? fx.easing.smooth

/** Black or white, whichever is easier to read on a hex colour. */
export function readableOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff'
}

const fontStack = (family: unknown) => (safe(family) ? `"${safe(family).replace(/"/g, '')}",system-ui,sans-serif` : '')

function paletteCss(p: Settings = {}) {
  const [background, surface, border, text, muted, accent] = fx.palette[p.preset] ?? []
  const colors: Record<string, string> = {
    background: safe(p.background) || background, surface: safe(p.surface) || surface, border: safe(p.border) || border,
    text: safe(p.text) || text, muted: safe(p.muted) || muted, accent: safe(p.accent) || accent, accent2: safe(p.accent2),
  }
  colors.accent2 ||= colors.accent
  colors.accentText = safe(p.accentText) || (colors.accent ? readableOn(colors.accent) : '')
  let vars = ''
  for (const [name, list] of Object.entries(siteVars)) {
    if (colors[name]) for (const v of list) vars += `${v}:${colors[name]}!important;`
  }
  if (!vars) return ''
  const light = colors.background?.startsWith('#') && readableOn(colors.background) === '#000000'
  return `${rule(':root', vars)}${paletteExtras.any}${light ? paletteExtras.light : colors.background ? paletteExtras.dark : ''}\n`
}

function textCss(part: Part, t: Settings) {
  const selector = at(part)
  const block = at(box(part))
  const effect = fx.text[t.effect]
  const family = fontStack(t.font)
  const fontVars = part === 'text' ? siteVars.fontBody : part === 'heading' ? siteVars.fontHeading : undefined
  const inline: string[][] = [['font-family', family]]
  const onBlock: string[][] = []
  for (const [name, [property, unit]] of Object.entries(textProps)) {
    (unit === 'block' ? onBlock : inline).push([property, unit && !['opacity', 'columns'].includes(property) ? size(t[name]) : safe(t[name])])
  }
  if (safe(t.shadow)) inline.push(['text-shadow', safe(t.shadow)])
  if (safe(t.stroke)) inline.push(['-webkit-text-stroke', `${size(t.stroke)} ${safe(t.strokeColor) || 'currentColor'}`])
  if (num(t.lines, 0)) onBlock.push(['display', '-webkit-box'], ['-webkit-box-orient', 'vertical'], ['-webkit-line-clamp', String(num(t.lines, 0))], ['overflow', 'hidden'])
  const sized = (width: number, value: unknown) => (size(value) ? `@media (max-width:${width}px){${rule(selector, firm([['font-size', size(value)]]))}}\n` : '')
  return (family && fontVars ? rule(':root', firm(fontVars.map((v) => [v, family]))) : '') +
    rule(selector, firm(inline)) + rule(block, firm(onBlock)) + sized(1023, t.sizeTablet) + sized(767, t.sizeMobile) +
    (effect ? rule(block, `--c1:${safe(t.effectColor1) || 'var(--sd-accent)'};--c2:${safe(t.effectColor2) || 'currentColor'};${effect}`) : '') +
    (t.dropCap ? rule(`${block}:first-of-type::first-letter`, 'float:left;font-size:3.4em;line-height:.82;padding:.06em .1em 0 0') : '')
}

function colorCss(part: Part, c: Settings) {
  let css = ''
  for (const [name, [, state, property]] of Object.entries(colorStates)) {
    const color = safe(c[name])
    if (!color) continue
    const text = property === 'color'
    const selector = at(text ? part : box(part), state)
    css += rule(selector, firm([[property, color], ['background-image', name === 'background' && part !== 'image' ? 'none' : '']]))
    // Labels inside menus and buttons often have a colour of their own.
    if (text && !state.includes('::') && ['menu', 'menuButton', 'button', 'buttonSecondary', 'dropdown', 'badge', 'breadcrumb', 'announcement'].includes(part)) {
      css += rule(`${selector} *`, 'color:inherit')
    }
  }
  if (safe(c.gradientTo)) {
    css += rule(at(box(part)), firm([['background-image', `linear-gradient(${num(c.gradientAngle, 135)}deg,${safe(c.gradientFrom) || safe(c.background) || 'transparent'},${safe(c.gradientTo)})`]]))
  }
  return css
}

function shapeCss(part: Part, s: Settings) {
  const selector = at(box(part))
  const list = Object.entries(shapeProps).map(([name, [property, unit]]) => [property, unit ? size(s[name]) : safe(s[name])])
  if (size(s.borderWidth) && !safe(s.borderStyle)) list.push(['border-style', 'solid'])
  for (const side of ['top', 'right', 'bottom', 'left']) if (safe(s[`${side}Line`])) list.push([`border-${side}`, safe(s[`${side}Line`])])
  if (safe(s.zIndex)) list.push(['z-index', safe(s.zIndex)])
  if (safe(s.look) && fx.look[s.look]) list.push(['filter', fx.look[s.look]])
  if (num(s.blur, 0)) list.push(['backdrop-filter', `blur(${num(s.blur, 0)}px)`])
  if (fx.mask[s.mask]) list.push(['clip-path', fx.mask[s.mask]])
  const shadow = safe(s.customShadow) || (fx.shadow[s.shadow] ?? '').replaceAll('var(--c)', safe(s.shadowColor) || 'var(--sd-accent)')
  const phone = firm([['padding', size(s.paddingMobile)], ['margin', size(s.marginMobile)], ['display', s.hide === 'phones' ? 'none' : '']])
  return rule(selector, firm(list) + (shadow ? `box-shadow:${shadow};` : '')) +
    (phone ? `@media (max-width:767px){${rule(selector, phone)}}\n` : '') +
    (s.hide === 'computers' ? `@media (min-width:768px){${rule(selector, 'display:none!important')}}\n` : '')
}

/** One hover effect on a selector. The editor's effect picker uses the same rules for its sample tiles. */
export function hoverCss(selector: string, kind: HoverKind, h: Settings) {
  const chosen = (Object.keys(hoverKinds) as HoverKind[]).flatMap((k) =>
    ([] as string[]).concat((k === kind ? h.effects : h[`${k}Effects`]) ?? []).map((name) => fx[k][name]).filter(Boolean))
  if (!chosen.length) return ''
  const color = safe(h.color)
  const fallback = kind === 'link' ? 'currentColor' : kind === 'button' ? 'color-mix(in srgb,currentColor 24%,transparent)' : 'var(--sd-accent)'
  const vars = `--c:${color || fallback};--co:${color || 'var(--sd-accent)'};--t:${num(h.speed, 300)}ms;--e:${easingOf(h.easing)};--k:${num(h.strength, 100) / 100};`
  const readable = color ? `color:${readableOn(color)}!important;` : ''
  const hovered = `${selector}:is(:hover,:focus-visible)`
  return rule(selector, `${vars}transition:all var(--t) var(--e) ${num(h.delay, 0)}ms;${chosen.map((e) => e.base).join('')}`) +
    rule(hovered, chosen.map((e) => e.hover.replace(/(^|;)((?:background-)?color:[^;]+);/g, '$1$2!important;').replaceAll('%ct%', readable)).join('')) +
    chosen.map((e) => (e.extra ?? '').replaceAll('&', selector)).join('')
}

function backgroundCss(b: Settings = {}) {
  const page = at('page')
  let css = ''
  if (fx.pattern[b.pattern] || safe(b.image)) {
    const layers = [fx.pattern[b.pattern], safe(b.image) && `url("${encodeURI(safe(b.image))}") center/${b.imageSize === 'tile' ? 'auto' : 'cover no-repeat'}`].filter(Boolean).join(',')
    // Behind everything: the page keeps its own background colour underneath.
    css += rule(page, 'position:relative;isolation:isolate;') + rule(`${page}::before`,
      `content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;--c1:${safe(b.color1) || 'var(--sd-accent)'};--c2:${safe(b.color2) || 'transparent'};` +
      `--ps:${num(b.size, 24)}px;--ang:${num(b.angle, 160)}deg;opacity:${num(b.opacity, 25) / 100};background:${layers};` +
      `--s:${num(b.speed, 100) / 100};${fx.bgMotion[b.motion] ?? ''}`)
  }
  if (fx.overlay[b.overlay]) {
    css += rule('body::after', `content:"";position:fixed;inset:0;z-index:9980;pointer-events:none;opacity:${num(b.overlayOpacity, 30) / 100};${fx.overlay[b.overlay]}`)
  }
  return css
}

function pageCss(l: Settings = {}) {
  return rule('html', firm([
    ['scroll-behavior', l.smoothScroll ? 'smooth' : ''], ['font-size', size(l.textSize)], ['scrollbar-width', safe(l.scrollbar)],
    ['scroll-snap-type', l.snap ? 'y proximity' : ''],
  ])) + rule(at('page'), firm([['cursor', safe(l.cursor)]])) + (l.snap ? rule(at('section'), 'scroll-snap-align:start') : '') +
    (size(l.contentWidth) ? rule(':root', firm((siteVars.contentWidth ?? []).map((v) => [v, size(l.contentWidth)]))) : '') +
    (l.noSelect ? rule(at('image'), 'user-select:none;-webkit-user-drag:none') : '')
}

/** A bar for news and a button back to the top, for sites that have none of their own. */
function extrasCss(x: Settings = {}) {
  const bar = 'background:var(--sd-accent);'
  const above = fixedHeader && x.announcement?.place !== 'bottom' // A header fixed to the top has to move down for the bar.
  return (safe(x.announcement?.text) ? rule('#sd-bar', `${bar}position:${x.announcement.place === 'bottom' ? 'fixed;inset:auto 0 0' : above ? 'fixed;inset:0 0 auto' : 'relative'};z-index:9900;display:flex;gap:1em;align-items:center;justify-content:center;padding:10px 16px;text-align:center;font-size:15px`) +
    (above ? rule(at('header'), 'top:var(--sd-bar,0px)!important') + rule('body', 'padding-top:var(--sd-bar,0px)') : '') +
    rule('#sd-bar a', 'color:inherit;text-decoration:underline') + rule('#sd-bar button', 'all:unset;cursor:pointer;padding:6px 10px;font-size:20px;line-height:1') +
    rule('#sd-bar button:focus-visible', 'outline:2px solid currentColor') : '') +
    (x.backToTop ? rule('#sd-top', `${bar}position:fixed;${x.backToTopSide === 'left' ? 'left' : 'right'}:20px;bottom:20px;z-index:9890;width:44px;height:44px;border:0;border-radius:999px;font-size:20px;cursor:pointer;opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s`) +
      rule('#sd-top.is-shown', 'opacity:1;visibility:visible') : '')
}

const showTop = () => document.getElementById('sd-top')?.classList.toggle('is-shown', window.scrollY > 600)

/** Black or white text on whatever colour an element ended up with. */
function makeReadable(el: HTMLElement) {
  const pen = document.createElement('canvas').getContext('2d')
  if (!pen) return
  pen.fillStyle = getComputedStyle(el).backgroundColor
  pen.fillRect(0, 0, 1, 1)
  el.style.color = readableOn(`#${[...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('')}`)
}

function placeExtras(x: Settings = {}) {
  document.querySelectorAll('#sd-bar,#sd-top').forEach((el) => el.remove())
  const news = x.announcement ?? {}
  const today = new Date().toLocaleDateString('en-CA')
  const text = String(news.text ?? '').trim()
  let closed = ''
  try { closed = localStorage.getItem('sd-bar-closed') ?? '' } catch { /* Storage can be blocked. */ }
  if (text && !(news.from > today) && !(news.until && news.until < today) && !(news.closable && closed === text)) {
    const bar = Object.assign(document.createElement('div'), { id: 'sd-bar' })
    bar.setAttribute('role', 'region')
    bar.setAttribute('aria-label', 'Announcement')
    bar.append(Object.assign(document.createElement('span'), { textContent: text }))
    if (/^(https?:|mailto:|tel:|\/|#)/i.test(news.link ?? '')) bar.append(Object.assign(document.createElement('a'), { href: news.link, textContent: news.linkLabel || 'Read more' }))
    if (news.closable) {
      const close = Object.assign(document.createElement('button'), { type: 'button', textContent: '×', onclick: () => {
        bar.remove()
        try { localStorage.setItem('sd-bar-closed', text) } catch { /* It comes back on the next visit. */ }
      } })
      close.setAttribute('aria-label', 'Close announcement')
      bar.append(close)
    }
    document.body.prepend(bar)
    makeReadable(bar)
    new ResizeObserver(() => document.documentElement.style.setProperty('--sd-bar', `${document.getElementById('sd-bar')?.offsetHeight ?? 0}px`)).observe(bar)
  }
  if (x.backToTop) {
    const top = Object.assign(document.createElement('button'), { id: 'sd-top', type: 'button', textContent: '↑', onclick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) })
    top.setAttribute('aria-label', 'Back to top')
    document.body.append(top)
    makeReadable(top)
    window.addEventListener('scroll', showTop, { passive: true })
    showTop()
  }
}

const each = (list: Part[], settings: Settings | undefined, css: (part: Part, s: Settings) => string) =>
  list.map((part) => (settings?.[part] ? css(part, settings[part]) : '')).join('')
/** Parts whose own hover decoration would show through a chosen effect. */
const decorated: Part[] = ['link', 'menu', 'footerLink', 'button', 'buttonSecondary', 'menuButton', 'card']

/** Everything that plain CSS can do. */
export function designCss(d: Settings) {
  const accent = siteVars.accent?.[0]
  const calm = d.motion?.respectReducedMotion !== false
  let css = paletteCss(d.palette)
  const dark = paletteCss(d.darkPalette)
  if (dark) css += `@media (prefers-color-scheme:dark){${dark}}\n`
  css += pageCss(d.layout)
  // Fonts the owner uploaded.
  for (const f of (d.uploadedFonts ?? []) as Settings[]) {
    if (safe(f.name) && safe(f.file)) {
      css += `@font-face{font-family:"${safe(f.name).replace(/"/g, '')}";src:url("${encodeURI(safe(f.file))}");font-weight:${safe(f.weight) || '100 900'};font-style:${safe(f.style) || 'normal'};font-display:swap}\n`
    }
  }
  css += each(textParts, d.text, textCss)
  css += each(colorParts, d.colors, colorCss)
  for (const [key, [, template]] of Object.entries(browserColors)) {
    if (template && safe(d.browser?.[key])) css += `${template.replace('%c%', safe(d.browser[key]))}\n`
  }
  css += each(shapeParts, d.shape, shapeCss)
  css += backgroundCss(d.background)
  css += each(hoverParts, d.hover, (part, h) => {
    const effects = hoverCss(at(part), kindOf(part), h)
    const reset = effects && decorated.includes(part)
      ? `${rule(at(part, ':hover'), 'translate:none;transform:none;box-shadow:none;')}${rule(`${at(part)}::before,${at(part)}::after`, 'content:none;')}` : ''
    return reset + effects + (fx.click[h.click] ? rule(at(part, ':active'), `transition-duration:80ms;${fx.click[h.click]}`) : '')
  })
  css += each(motionParts, d.motion?.ambient, (part, a) => (fx.ambient[a.effect]
    ? rule(at(box(part)), `--s:${num(a.speed, 100) / 100};${safe(a.color) ? `--c:${safe(a.color)};` : ''}${fx.ambient[a.effect]}`) : ''))
  const scrolling = each(motionParts, d.motion?.scroll, (part, s) => rule(at(box(part)), fx.scroll[s.effect] ?? ''))
  if (scrolling) css += `@supports (animation-timeline:view()){${calm ? `@media (prefers-reduced-motion:no-preference){${scrolling}}` : scrolling}}\n`
  if (d.motion?.progressBar) {
    css += `@supports (animation-timeline:scroll()){html::before{content:"";position:fixed;inset:0 0 auto;height:${num(d.motion.progressSize, 4)}px;z-index:9990;transform-origin:0 0;background:${safe(d.motion.progressColor) || 'var(--sd-accent)'};animation:fx-progress linear;animation-timeline:scroll(root)}}@keyframes fx-progress{from{transform:scaleX(0)}}\n`
  }
  // Only ship the keyframes in use.
  css += fx.keyframes.filter((k) => new RegExp(`animation:${k.slice(11, k.indexOf('{'))} `).test(css)).join('\n')
  if (calm && /animation:|transition:/.test(css)) {
    css += '\n@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}'
  }
  if (css.includes('--sd-accent')) css = `:root{--sd-accent:${accent ? `var(${accent})` : 'currentColor'}}\n${css}`
  css += extrasCss(d.extras)
  // The owner's own CSS comes last so it always wins. "</style" would end the tag early.
  return css + String(d.css ?? '').replace(/<\/style/gi, '')
}

/** One request for every Google font in use. This older address skips weights a font does not have. */
export function googleFontsUrl(d: Settings) {
  const uploaded = new Set(((d.uploadedFonts ?? []) as Settings[]).map((f) => safe(f.name)))
  const families = new Set(Object.values((d.text ?? {}) as Settings).map((t) => safe(t?.font)).filter((f) => f && !uploaded.has(f)))
  if (!families.size) return ''
  const weights = '100,200,300,400,500,600,700,800,900,400italic,700italic'
  return `https://fonts.googleapis.com/css?display=swap&family=${[...families].map((f) => `${encodeURIComponent(f).replace(/%20/g, '+')}:${weights}`).join('|')}`
}

/* ---------------------------------------------------------------- movement */

let seen = new WeakSet<Element>()
let running: Animation[] = []
let lastPath = ''
let motion: Settings = {}
let observer: IntersectionObserver | undefined
const waiting = new Map<Element, Animation>()

const reduced = () => motion.respectReducedMotion !== false && matchMedia('(prefers-reduced-motion: reduce)').matches

function play(el: Element, m: Settings, order: number) {
  const steps = fx.entrance[m.effect]
  if (!steps) return
  const distance = `${num(m.distance, 32)}px`
  const frames = JSON.parse(JSON.stringify(steps).replaceAll('var(--d)', distance)) as Keyframe[]
  const last = frames[frames.length - 1]
  // Most effects end at the element's own style, which is an empty last step.
  const animation = el.animate(frames.length > 1 && last.offset == null ? frames : [...frames, {}], {
    duration: num(m.duration, 700), delay: num(m.delay, 0) + order * num(m.stagger, 80), easing: easingOf(m.easing), fill: 'backwards',
  })
  running.push(animation)
  return animation
}

function scan() {
  if (reduced()) return
  if (location.pathname !== lastPath) {
    const main = document.querySelector('main')
    if (main && lastPath && motion.page?.effect) play(main, motion.page, 0)
    lastPath = location.pathname
  }
  for (const part of motionParts) {
    const m: Settings = motion.entrance?.[part] ?? {}
    const selector = targets[box(part)]
    if (!fx.entrance[m.effect]) continue
    const order = new Map<Element | null, number>()
    for (const el of document.querySelectorAll(selector)) {
      if (seen.has(el)) continue
      seen.add(el)
      const place = order.get(el.parentElement) ?? 0
      order.set(el.parentElement, place + 1)
      const animation = play(el, m, Math.min(place, 12))
      if (!animation) continue
      animation.pause() // Holds the first step until the element scrolls into view.
      waiting.set(el, animation)
      observer?.observe(el)
    }
  }
}

/** Remembers where the pointer is on the element under it, for effects that follow the mouse. */
function trackPointer(event: PointerEvent) {
  const el = (event.target as Element | null)?.closest?.<HTMLElement>(hoverParts.map((p) => targets[p]).join())
  if (!el) return
  const box = el.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width
  const y = (event.clientY - box.top) / box.height
  el.style.setProperty('--mx', `${x * 100}%`)
  el.style.setProperty('--my', `${y * 100}%`)
  el.style.setProperty('--rx', String((x - 0.5) * 2))
  el.style.setProperty('--ry', String((y - 0.5) * 2))
}

let scanQueued = false
let started = false

/** Puts the design on the page. Safe to call again after `design` changes. */
export function applyDesign() {
  const d = design as Settings
  let style = document.getElementById('site-design')
  if (!style) {
    style = document.createElement('style')
    style.id = 'site-design'
  }
  style.textContent = designCss(d)
  document.head.append(style) // Last, so it comes after the site's own styles.

  placeExtras(d.extras)
  const phoneBar = safe(d.browser?.phoneBar)
  if (phoneBar) {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]') ?? Object.assign(document.createElement('meta'), { name: 'theme-color' })
    meta.content = phoneBar
    document.head.append(meta)
  }

  const href = googleFontsUrl(d)
  let link = document.getElementById('site-design-fonts') as HTMLLinkElement | null
  if (href && link?.href !== href) {
    link ??= Object.assign(document.createElement('link'), { id: 'site-design-fonts', rel: 'stylesheet' })
    link.href = href
    document.head.append(link)
  }

  // Start the entrance animations over when their settings change (only happens in the live preview).
  if (JSON.stringify(motion) !== JSON.stringify(d.motion ?? {})) {
    motion = structuredClone(d.motion ?? {})
    running.forEach((a) => a.cancel())
    running = []
    waiting.clear()
    seen = new WeakSet()
  }
  const tracked = hoverParts.some((part) => (Object.keys(hoverKinds) as HoverKind[]).some((kind) =>
    ([] as string[]).concat((kind === kindOf(part) ? d.hover?.[part]?.effects : d.hover?.[part]?.[`${kind}Effects`]) ?? []).some((name) => fx[kind][name]?.track)))
  document.removeEventListener('pointermove', trackPointer)
  if (tracked) document.addEventListener('pointermove', trackPointer, { passive: true })

  const moves = motion.page?.effect || Object.values((motion.entrance ?? {}) as Settings).some((m) => m?.effect)
  if (!moves) return
  if (!started) {
    started = true
    observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          const animation = waiting.get(target)
          if (animation?.playState === 'finished') animation.currentTime = 0
          animation?.play()
          if (!motion.repeat) {
            waiting.delete(target)
            observer!.unobserve(target)
          }
        }
      }
    }, { rootMargin: '0px 0px -6% 0px' })
    const queue = () => {
      if (scanQueued) return
      scanQueued = true
      queueMicrotask(() => { scanQueued = false; scan() }) // Before paint, so nothing flashes first.
    }
    new MutationObserver(queue).observe(document.getElementById('root')!, { childList: true, subtree: true })
  }
  scan()
}

export { design }
