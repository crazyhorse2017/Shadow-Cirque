/* Two extra controls for the "Design studio": a font picker that shows every font in its own typeface, and an
   effect picker with samples you can hover. The lists are in fonts.json and effects.json next to this file. */
(() => {
  const { createElement: h, useState, useEffect, useMemo, useRef } = CMS.React;
  const load = (file) => fetch(new URL(file, document.baseURI)).then((r) => {
    if (!r.ok) throw new Error(`${file}: ${r.status}`);
    return r.json();
  });
  let fonts, effects;
  const getFonts = () => (fonts ??= load('fonts.json').catch((e) => { fonts = undefined; throw e; }));
  const getEffects = () => (effects ??= load('effects.json').catch((e) => { effects = undefined; throw e; }));

  const style = document.createElement('style');
  style.textContent = `
.sdp{font:14px/1.4 system-ui,sans-serif;color:inherit;width:100%}
.sdp button,.sdp input{font:inherit;color:inherit}
.sdp-line{border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:6px;background:transparent}
.sdp-open{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:10px 12px;cursor:pointer;text-align:start}
.sdp-open strong{font-weight:400;font-size:20px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sdp-bar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.sdp-bar input{flex:1 1 170px;min-width:0;padding:8px 10px}
.sdp-chip{padding:5px 11px;border-radius:99px!important;cursor:pointer}
.sdp-chip[aria-pressed=true]{background:color-mix(in srgb,currentColor 16%,transparent);border-color:currentColor}
.sdp-fonts{max-height:440px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;padding:2px}
.sdp-font{padding:9px 12px;cursor:pointer;text-align:start;min-width:0}
.sdp-font small,.sdp-tile small{display:block;font:12px/1.4 system-ui,sans-serif;opacity:.72}
.sdp-font span{display:block;font-size:23px;line-height:1.35;white-space:nowrap;overflow:hidden}
.sdp-font:hover,.sdp-tile:hover{border-color:currentColor}
.sdp [aria-selected=true]{outline:2px solid currentColor;outline-offset:-2px;background:color-mix(in srgb,currentColor 9%,transparent)}
.sdp-tiles{max-height:460px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;padding:2px}
.sdp-tile{display:flex;flex-direction:column;cursor:pointer;padding:8px;overflow:hidden}
.sdp-stage{height:88px;display:grid;place-items:center;overflow:hidden;margin-bottom:6px;background:#f4f4f2;color:#1c1c1c;border-radius:4px}
.sdp-tile small{text-align:center}
.sdp-s-link{font-size:16px;color:#1b3f8f}
.sdp-s-button{padding:9px 18px;border-radius:5px;background:#1f3b63;color:#fff;font-size:14px}
.sdp-s-card{width:92px;height:54px;border-radius:5px;background:#fff;border:1px solid #d5d5d0;padding:8px;font-size:11px;box-sizing:border-box}
.sdp-s-image{width:86px;height:56px;border-radius:4px;object-fit:cover}
.sdp-s-box{width:64px;height:42px;border-radius:5px;background:#1f3b63}
.sdp-s-text{font-size:29px;font-weight:800;line-height:1.2}
.sdp-s-fill{width:100%;height:100%}
.sdp-note{margin:8px 0 0;font-size:13px;opacity:.75}`;
  document.head.append(style);

  const words = (name) => name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const label = (key) => ({ 'tilt-3d': 'Tilt 3D', 'swivel-3d': 'Swivel 3D' })[key] ?? words(key).replace(/ 3d$/, ' 3D');

  /* ------------------------------------------------------------ fonts */
  const requested = new Set();
  /** Loads only the letters a sample needs, so a page of fonts stays light. */
  function loadSamples(families, text) {
    const wanted = families.filter((f) => !requested.has(`${f}|${text}`));
    wanted.forEach((f) => requested.add(`${f}|${text}`));
    for (let i = 0; i < wanted.length; i += 12) {
      const group = wanted.slice(i, i + 12);
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      const letters = [...new Set(text + group.join(''))].join('');
      link.href = `https://fonts.googleapis.com/css?display=swap&family=${group.map((f) => encodeURIComponent(f)).join('|')}&text=${encodeURIComponent(letters)}`;
      document.head.append(link);
    }
  }
  const KINDS = { '': 'All', e: 'Serif', s: 'Sans serif', d: 'Display', h: 'Handwriting', m: 'Monospace' };
  const PAGE = 36;

  function FontControl({ value, onChange, forID, entry }) {
    const [open, setOpen] = useState(false);
    const [list, setList] = useState(null);
    const [failed, setFailed] = useState(false);
    const [query, setQuery] = useState('');
    const [kind, setKind] = useState('');
    const [sample, setSample] = useState('');
    const [shown, setShown] = useState(PAGE);
    const uploads = entry?.getIn?.(['data', 'uploadedFonts']);
    const own = ((uploads?.toJS?.() ?? uploads) || []).map((f) => f?.name).filter(Boolean);

    useEffect(() => { if (value) loadSamples([value], ''); }, [value]);
    useEffect(() => {
      if (open && !list) getFonts().then(setList, () => setFailed(true));
    }, [open]);
    const matches = useMemo(() => {
      const q = query.trim().toLowerCase();
      return (list ?? []).filter(([name, k]) => (!kind || k === kind) && name.toLowerCase().includes(q));
    }, [list, query, kind]);
    const visible = matches.slice(0, shown);
    useEffect(() => {
      const timer = setTimeout(() => loadSamples(visible.map(([n]) => n), sample), 250);
      return () => clearTimeout(timer);
    }, [visible.map(([n]) => n).join(), sample]);

    const pick = (name) => { onChange(name); setOpen(false); };
    const row = (name, detail) => h('button', {
      key: name, type: 'button', role: 'option', 'aria-selected': name === value, className: 'sdp-font sdp-line', onClick: () => pick(name),
    }, h('span', { style: { fontFamily: `"${name}"` } }, sample || name), h('small', null, detail ? `${name} · ${detail}` : name));

    return h('div', { className: 'sdp' },
      h('button', { id: forID, type: 'button', className: 'sdp-open sdp-line', 'aria-expanded': open, onClick: () => setOpen(!open) },
        h('strong', { style: { fontFamily: value ? `"${value}"` : undefined } }, value || 'Site default'), h('span', null, open ? 'Close' : 'Choose font')),
      open && h('div', null,
        h('div', { className: 'sdp-bar' },
          h('input', { className: 'sdp-line', type: 'search', placeholder: 'Search fonts', 'aria-label': 'Search fonts', value: query, onChange: (e) => { setQuery(e.target.value); setShown(PAGE); } }),
          h('input', { className: 'sdp-line', placeholder: 'Type your own sample text', 'aria-label': 'Sample text', value: sample, onChange: (e) => setSample(e.target.value.slice(0, 40)) })),
        h('div', { className: 'sdp-bar' },
          Object.entries(KINDS).map(([k, name]) => h('button', { key: k, type: 'button', className: 'sdp-chip sdp-line', 'aria-pressed': kind === k, onClick: () => { setKind(k); setShown(PAGE); } }, name)),
          value && h('button', { type: 'button', className: 'sdp-chip sdp-line', onClick: () => pick('') }, 'Use site default')),
        failed ? h('p', { className: 'sdp-note', role: 'alert' }, 'The font list did not load. Reload the page to try again.')
          : !list ? h('p', { className: 'sdp-note', role: 'status' }, 'Loading fonts…')
          : h('div', { className: 'sdp-fonts', role: 'listbox', 'aria-label': 'Fonts', onScroll: (e) => { const el = e.currentTarget; if (el.scrollTop + el.clientHeight > el.scrollHeight - 300 && shown < matches.length) setShown(shown + PAGE); } },
              own.filter((n) => n.toLowerCase().includes(query.trim().toLowerCase())).map((n) => row(n, 'your upload')),
              visible.map(([name, k, weights, italic]) => row(name, `${KINDS[k]}, ${weights.length} weight${weights.length > 1 ? 's' : ''}${italic ? ' + italic' : ''}`))),
        list && h('p', { className: 'sdp-note', role: 'status' }, `${matches.length.toLocaleString()} fonts, most popular first`)));
  }

  /* ------------------------------------------------------------ effects */
  const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="172" height="112"><linearGradient id="g" x2="0" y2="1"><stop stop-color="#f7b267"/><stop offset="1" stop-color="#e0605e"/></linearGradient><rect width="172" height="112" fill="url(#g)"/><circle cx="122" cy="40" r="17" fill="#fff3d6"/><path d="M0 112 58 50l34 34 24-22 56 50z" fill="#2f4858"/></svg>')}`;
  const VARS = '--co:#c2410c;--c1:#c2410c;--c2:#1d4ed8;--s:1;--k:1;--t:350ms;--e:cubic-bezier(.22,1,.36,1);--ps:16px;--ang:135deg;';
  let sheet;
  /** Turns every effect into a rule for its own sample tile. */
  function writeSampleRules(fx) {
    if (sheet) return;
    sheet = document.createElement('style');
    const color = { link: 'currentColor', button: 'color-mix(in srgb,currentColor 30%,transparent)', card: '#c2410c', image: '#c2410c' };
    let css = fx.keyframes.join('\n');
    for (const kind of ['link', 'button', 'card', 'image']) {
      for (const [name, e] of Object.entries(fx[kind])) {
        const s = `.sdp-x-${kind}-${name}`;
        css += `${s}{${VARS}--c:${color[kind]};transition:all var(--t) var(--e);${e.base}}.sdp-tile:is(:hover,:focus-visible) ${s}{${e.hover.replaceAll('%ct%', '')}}` +
          (e.extra ?? '').replaceAll('&:is(:hover,:focus-visible)', `.sdp-tile:is(:hover,:focus-visible) ${s}`).replaceAll('&:is(:hover,:focus-within)', `.sdp-tile:is(:hover,:focus-visible) ${s}`).replaceAll('&', s);
      }
    }
    const add = (kind, rule) => { for (const [name, v] of Object.entries(fx[kind])) css += rule(`.sdp-x-${kind}-${name}`, v, name); };
    add('click', (s, v) => `${s}{transition:all .15s}.sdp-tile:active ${s}{${v}}`);
    add('ambient', (s, v) => `${s}{${VARS}--c:#c2410c;${v}}`);
    add('text', (s, v) => `${s}{${VARS}${v}}`);
    add('pattern', (s, v) => `${s}{${VARS}background:${v}}`);
    add('bgMotion', (s, v) => `${s}{${VARS}--s:4;background:${fx.pattern.stripes};${v}}`);
    add('overlay', (s, v) => `${s}{${v}}`);
    add('look', (s, v) => `${s}{filter:${v}}`);
    add('mask', (s, v) => `${s}{clip-path:${v}}`);
    add('scroll', (s, v, name) => `.sdp-tile:is(:hover,:focus-visible) ${s}{animation:fx-sc-${name} 1.3s ease-in-out infinite alternate}`);
    add('shadow', (s, v) => `${s}{--c:#c2410c;background:#fff;color:#1c1c1c;box-shadow:${v}}`);
    sheet.textContent = css;
    document.head.append(sheet);
  }

  const NO_HOVER = new Set(['ambient', 'text', 'pattern', 'bgMotion', 'overlay', 'shadow', 'look', 'mask', 'palette']);
  function Sample({ kind, name, fx }) {
    const cls = `sdp-x-${kind}-${name}`;
    if (kind === 'link') return h('span', { className: `sdp-s-link ${cls}` }, 'Read more');
    if (kind === 'button' || kind === 'click') return h('span', { className: `sdp-s-button ${cls}` }, 'Button');
    if (kind === 'card') return h('span', { className: `sdp-s-card ${cls}` }, name.startsWith('image') ? h('img', { src: PICTURE, alt: '', width: 74, height: 38 }) : 'Card');
    if (kind === 'image' || kind === 'look' || kind === 'mask') return h('img', { className: `sdp-s-image ${cls}`, src: PICTURE, alt: '' });
    if (kind === 'text') return h('span', { className: `sdp-s-text ${cls}` }, 'Title');
    if (kind === 'pattern' || kind === 'bgMotion') return h('span', { className: `sdp-s-fill ${cls}` });
    if (kind === 'overlay') return h('span', { className: 'sdp-s-fill', style: { background: `url("${PICTURE}") center/cover`, isolation: 'isolate', display: 'block' } }, h('span', { className: `sdp-s-fill ${cls}`, style: { display: 'block', opacity: 0.6 } }));
    if (kind === 'palette') {
      const [bg, surface, border, text, muted, accent] = fx.palette[name];
      return h('span', { className: 'sdp-s-fill', style: { background: bg, color: text, padding: 9, boxSizing: 'border-box', fontSize: 13, display: 'block' } },
        h('b', null, 'Heading'), h('span', { style: { display: 'block', color: muted, fontSize: 11 } }, 'Small print'),
        h('span', { style: { display: 'flex', gap: 5, marginTop: 7 } }, [accent, surface, border].map((c) => h('i', { key: c, style: { width: 28, height: 15, background: c, borderRadius: 3, border: `1px solid ${border}` } }))));
    }
    return h('span', { className: `sdp-s-box ${cls}`, 'data-sample': true });
  }

  /** Follow-the-pointer effects need the same variables the site sets. */
  function track(event) {
    const el = event.currentTarget.querySelector('.sdp-stage > *');
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    for (const [k, v] of [['--mx', `${x * 100}%`], ['--my', `${y * 100}%`], ['--rx', (x - 0.5) * 2], ['--ry', (y - 0.5) * 2]]) el?.style.setProperty(k, v);
  }

  function EffectControl({ value, onChange, field, forID }) {
    const kind = field.get('kind');
    const many = field.get('multiple') === true;
    const chosen = many ? (Array.isArray(value) ? value : []) : value ? [value] : [];
    const [open, setOpen] = useState(false);
    const [fx, setFx] = useState(null);
    const [failed, setFailed] = useState(false);
    const [query, setQuery] = useState('');
    const root = useRef(null);
    useEffect(() => {
      if (open && !fx) getEffects().then((data) => { writeSampleRules(data); setFx(data); }, () => setFailed(true));
    }, [open]);

    const toggle = (name) => {
      if (!many) return onChange(chosen[0] === name ? '' : name);
      onChange(chosen.includes(name) ? chosen.filter((n) => n !== name) : [...chosen, name]);
    };
    // Entrance and easing samples play when pointed at.
    const demo = (name) => (event) => {
      const el = event.currentTarget.querySelector('[data-sample]');
      if (!el || !fx) return;
      el.getAnimations().forEach((a) => a.cancel());
      if (kind === 'entrance') {
        const frames = JSON.parse(JSON.stringify(fx.entrance[name]).replaceAll('var(--d)', '18px'));
        el.animate(frames.length > 1 && frames.at(-1).offset == null ? frames : [...frames, {}], { duration: 800, easing: fx.easing.smooth });
      }
      if (kind === 'easing') el.animate([{ translate: '-34px 0' }, { translate: '34px 0' }, { translate: '34px 0' }], { duration: 1500, easing: fx.easing[name] });
    };
    const names = fx ? Object.keys(fx[kind]).filter((n) => label(n).toLowerCase().includes(query.trim().toLowerCase())) : [];

    return h('div', { className: 'sdp', ref: root },
      h('button', { id: forID, type: 'button', className: 'sdp-open sdp-line', 'aria-expanded': open, onClick: () => setOpen(!open) },
        h('span', null, chosen.length ? chosen.map(label).join(' + ') : 'Site default'), h('span', null, open ? 'Close' : 'Choose')),
      open && h('div', null,
        h('div', { className: 'sdp-bar' },
          h('input', { className: 'sdp-line', type: 'search', placeholder: 'Search', 'aria-label': 'Search effects', value: query, onChange: (e) => setQuery(e.target.value) }),
          chosen.length > 0 && h('button', { type: 'button', className: 'sdp-chip sdp-line', onClick: () => onChange(many ? [] : '') }, 'Use site default')),
        failed ? h('p', { className: 'sdp-note', role: 'alert' }, 'The effects did not load. Reload the page to try again.')
          : !fx ? h('p', { className: 'sdp-note', role: 'status' }, 'Loading effects…')
          : h('div', { className: 'sdp-tiles', role: 'listbox', 'aria-multiselectable': many, 'aria-label': 'Effects' },
              names.map((name) => h('button', {
                key: name, type: 'button', role: 'option', 'aria-selected': chosen.includes(name), className: 'sdp-tile sdp-line',
                onClick: () => toggle(name), onPointerEnter: demo(name), onFocus: demo(name), onPointerMove: track,
              }, h('span', { className: 'sdp-stage', 'aria-hidden': true }, h(Sample, { kind, name, fx })), h('small', null, label(name))))),
        fx && h('p', { className: 'sdp-note', role: 'status' }, `${names.length} to choose from.${NO_HOVER.has(kind) ? '' : kind === 'click' ? ' Press a sample to try it.' : ' Point at a sample to try it.'}${many ? ' Pick more than one to combine them.' : ''}`)));
  }

  const text = (value) => ([].concat(value ?? []).map((v) => label(String(v))).join(' + '));
  CMS.registerFieldType({ name: 'font', controlComponent: FontControl, previewComponent: ({ value }) => h('span', { style: { fontFamily: `"${value}"` } }, value || ''), schema: { properties: {} } });
  CMS.registerFieldType({ name: 'effect', controlComponent: EffectControl, previewComponent: ({ value }) => h('span', null, text(value)), schema: { properties: { kind: { type: 'string' }, multiple: { type: 'boolean' } } } });
})();
