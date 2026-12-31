// What the "Design studio" in the editor can change. The editor's form is built from these lists, so names must match.

/** Every part of a page that can be designed. Each site says which elements they are in targets.ts. */
export const parts = {
  page: 'Whole page', header: 'Header', logo: 'Site name or logo', menu: 'Menu links', dropdown: 'Dropdown menus', menuButton: 'Menu button',
  announcement: 'Announcement bar', backToTop: 'Back to top button', breadcrumb: 'Breadcrumbs', hero: 'Hero and page banners', section: 'Sections',
  heading: 'All headings', h1: 'Heading 1 (page titles)', h2: 'Heading 2 (sections)', h3: 'Heading 3', h4: 'Heading 4', h5: 'Heading 5', h6: 'Heading 6',
  eyebrow: 'Small text above headings', lead: 'Intro text', text: 'Body text', muted: 'Small print', caption: 'Picture captions', quote: 'Quotes',
  list: 'Lists', link: 'Links in text', code: 'Code', date: 'Dates',
  button: 'Buttons', buttonSecondary: 'Second buttons', card: 'Cards and list rows', image: 'Images', video: 'Videos, maps and embeds', icon: 'Icons', badge: 'Badges and tags',
  table: 'Tables', tableHead: 'Table headings', form: 'Forms', input: 'Form fields', label: 'Form labels', divider: 'Divider lines',
  footer: 'Footer', footerHeading: 'Footer headings', footerLink: 'Footer links',
} as const
/** `paragraph` is where body text spacing and movement go, instead of the whole page. */
export type Target = keyof typeof parts | 'paragraph'
export type Part = keyof typeof parts

const without = (...skip: Part[]) => (Object.keys(parts) as Part[]).filter((p) => !skip.includes(p))
export const textParts = without('page', 'section', 'header', 'image', 'video', 'divider', 'icon', 'form')
export const colorParts = without('page', 'text')
export const hoverParts = without('page', 'text')
export const motionParts = without('page')
export const shapeParts = without('page')

export type HoverKind = 'link' | 'button' | 'card' | 'image'
export const hoverKinds: Record<HoverKind, string> = { link: 'links', button: 'buttons', card: 'cards', image: 'images' }
/** The effect library that suits a part best. The others are offered too. */
export function kindOf(part: Part): HoverKind {
  if (['button', 'buttonSecondary', 'menuButton', 'backToTop', 'badge', 'input'].includes(part)) return 'button'
  if (['image', 'video', 'logo', 'icon'].includes(part)) return 'image'
  if (['card', 'section', 'hero', 'header', 'footer', 'table', 'form', 'quote', 'dropdown', 'announcement', 'code', 'list', 'divider'].includes(part)) return 'card'
  return 'link'
}

const current = ':is([aria-current=page],[data-active=true],.is-active,.active)'
/** Colour of a part: name -> [label, state, CSS property]. */
export const colorStates: Record<string, [string, string, string]> = {
  text: ['Text', '', 'color'],
  background: ['Background', '', 'background-color'],
  border: ['Border or line', '', 'border-color'],
  underline: ['Underline', '', 'text-decoration-color'],
  hoverText: ['Text on hover', ':hover', 'color'],
  hoverBackground: ['Background on hover', ':hover', 'background-color'],
  hoverBorder: ['Border on hover', ':hover', 'border-color'],
  pressedText: ['Text while pressed', ':active', 'color'],
  pressedBackground: ['Background while pressed', ':active', 'background-color'],
  currentText: ['Text when it is the current page', current, 'color'],
  currentBackground: ['Background when it is the current page', current, 'background-color'],
  visited: ['Visited link', ':visited', 'color'],
  focusBorder: ['Border while typing', ':focus', 'border-color'],
  placeholder: ['Hint text in empty fields', '::placeholder', 'color'],
  bullet: ['Bullets and numbers', ' li::marker', 'color'],
}

/** Colours the browser draws: key -> [label, CSS with %c% for the colour]. */
export const browserColors: Record<string, [string, string]> = {
  selectionBackground: ['Selected text background', '::selection{background:%c%}'],
  selectionColor: ['Selected text', '::selection{color:%c%}'],
  focusRing: ['Keyboard focus outline', ':root :focus-visible{outline:3px solid %c%;outline-offset:3px}'],
  scrollbarThumb: ['Scrollbar handle', '::-webkit-scrollbar-thumb{background:%c%}'],
  scrollbarTrack: ['Scrollbar track', '::-webkit-scrollbar-track{background:%c%}'],
  caret: ['Typing cursor', ':root{caret-color:%c%}'],
  formAccent: ['Checkboxes and sliders', ':root{accent-color:%c%}'],
  markBackground: ['Highlighted text background', ':root mark{background:%c%}'],
  phoneBar: ['Phone browser bar', ''], // Set as a <meta name="theme-color">.
}

/** Text settings that are plain CSS: name -> [CSS property, "size" when a bare number means pixels, "block" when it belongs to each paragraph]. */
export const textProps: Record<string, [string, string?]> = {
  weight: ['font-weight'], style: ['font-style'], size: ['font-size', 'size'], lineHeight: ['line-height'],
  letterSpacing: ['letter-spacing', 'size'], wordSpacing: ['word-spacing', 'size'], transform: ['text-transform'],
  caps: ['font-variant-caps'], numbers: ['font-variant-numeric'], ligatures: ['font-variant-ligatures'], stretch: ['font-stretch'],
  features: ['font-feature-settings'], axes: ['font-variation-settings'], align: ['text-align'], wrap: ['text-wrap'], hyphens: ['hyphens'],
  direction: ['writing-mode'], decoration: ['text-decoration-line'], decorationStyle: ['text-decoration-style'],
  decorationThickness: ['text-decoration-thickness', 'size'], underlineOffset: ['text-underline-offset', 'size'], color: ['color'],
  indent: ['text-indent', 'block'], maxWidth: ['max-width', 'block'], spaceBefore: ['margin-top', 'block'], spaceAfter: ['margin-bottom', 'block'],
  columns: ['columns', 'block'], opacity: ['opacity', 'block'], blend: ['mix-blend-mode', 'block'],
}

/** Shape settings that are plain CSS: name -> [CSS property, bare number means pixels]. */
export const shapeProps: Record<string, [string, string?]> = {
  radius: ['border-radius', 'size'], borderWidth: ['border-width', 'size'], borderStyle: ['border-style'],
  padding: ['padding', 'size'], margin: ['margin', 'size'], gap: ['gap', 'size'], width: ['width', 'size'], maxWidth: ['max-width', 'size'],
  minHeight: ['min-height', 'size'], height: ['height', 'size'], ratio: ['aspect-ratio'], fit: ['object-fit'], focus: ['object-position'],
  overflow: ['overflow'], opacity: ['opacity'], blend: ['mix-blend-mode'], cursor: ['cursor'], rotate: ['rotate'], scale: ['scale'],
  position: ['position'], outline: ['outline'],
}
