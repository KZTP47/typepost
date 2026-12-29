// The two destinations use enamel map and album symbols, like Kit’s cap pin.
function icon(name) {
  const paths = {
    parcel:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5v4"/>',
    boat:'<path d="M3 13l9-4 9 4-3 6H6zM6 11V6h12v5M10 6V3h4v3M2 21l3-1 4 1 3-1 4 1 3-1 3 1"/>',
    hold:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 11h18M8 6V3h8v3m-6 8h4"/>',
    rail:'<rect x="5" y="2" width="14" height="16" rx="4"/><path d="M5 10h14m-7-8v8m-4 4h.1m7.9 0h.1M8 18l-3 4m11-4 3 4M7 21h10"/>',
    keyboard:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8"/>',
    brush:'<path d="m8 13 10-10c2-2 5 1 3 3L11 16zM9 14c-6-2-3 5-7 6 6 2 11-1 9-5"/>',
    terminal:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',
    play:'<path d="M6 4v16l14-8z" fill="currentColor" stroke-width="1.5"/>',
    list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5"/>',
    shuffle:'<path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-2 4-3m6-7c1-1 2-2 4-2h2m-3-3 3 3-3 3"/>',
    plus:'<path d="M12 4v16M4 12h16"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',
    previous:'<path d="m15 6-6 6 6 6"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
    expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
    save:'<path d="M4 3h12l5 5v13H3V3z" fill="#d2edff"/><path d="M7 3v6h9V3M7 21v-8h10v8M13 5v2"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>',
    upload:'<path d="M12 15V3m-5 5 5-5 5 5M3 15v5h18v-5"/>',
    map: '<g stroke-width="1.35" stroke="#23517e"><path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3z" fill="#fcf5c5"/><path d="M2 5l7-3v17l-7 3zM15 5l7-3v17l-7 3z" fill="#89d39e"/><path d="m3 14 5-4 7 6 6-7" stroke="#fff9df" stroke-width="2.4"/><path d="M17 6c0 3-4 7-4 7S9 9 9 6a4 4 0 0 1 8 0Z" fill="#f36444" stroke="#aa3b33"/><circle cx="13" cy="6" r="1.4" fill="#fff" stroke="none"/></g>',
    album:'<g stroke-width="1.35" stroke="#63381b"><path d="m5 3 14-1 1 17-14 3a2 2 0 0 1-2-2L3 5q0-2 2-2" fill="#ed9849"/><path d="m6 19 14-2v3L6 22q-2-1 0-3" fill="#ffefbc"/><path d="M6 4l1 14M8 3l1 15" stroke="#924228"/><path d="m10 6 7-1 .4 8-7 1Z" fill="#ffefb8" stroke="#fff7df"/><path d="m11 12 2-4 3 3" fill="#2c8994" stroke="#38869c"/></g>',
    cog:'<path d="m9.5 3 .5-1h4l.6 2 2 .9 2-.8 2.8 3-.8 2 .8 1.8 1.1.5v3.2l-2 .6-.8 1.9.7 2-2.8 2.5-2-.9-1.9.7-.7 1.6H9.4l-.6-2-2-.8-1.9.8-2.7-3 .8-1.9-.7-1.9L1 13.6V10l2-.7.8-1.9-.6-2L6 3l2 .9z" transform="translate(1 0) scale(.93)"/><circle cx="12" cy="12" r="3.6"/>',
    audio:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
    reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    pin:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 23C10 20 3.5 14 3.5 9.5a8.5 8.5 0 1 1 17 0C20.5 14 14 20 12 23m0-10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>',
    hint:'<path d="M9 17c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8Z" stroke="#895312" fill="#ffda59"/><path d="M9 20h6m-5 2h4M10 10l2 2 2-2m-2 2v4"/>',
    book:'<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
    send:'<path d="M21.5 2.5 2 10l8 3 3 9zM10 13l11.5-10.5"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    close:'<path d="M6 6l12 12M6 18 18 6"/>', check:'<path d="M4 12l5 5L20 6"/>',
    code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
    next:'<path d="m9 6 6 6-6 6"/>', mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M3 6l9 7 9-7"/>',
    edit:'<path d="M3 21l5-1L22 6l-4-4L4 16zm12-16 4 4"/>'
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + paths[name] + '</svg>'
}
document.querySelectorAll('[data-icon]').forEach(node => { node.outerHTML = icon(node.dataset.icon) })
