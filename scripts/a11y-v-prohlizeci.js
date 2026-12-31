// Měření přístupnosti v prohlížeči: kontrast textu proti skutečnému pozadí (4,5:1, velký text 3:1), dotykové cíle
// menší než 24×24 px (odkaz uvnitř věty se nepočítá), prvky bez názvu, obrázky bez alt, skoky v úrovních nadpisů.
// Použití: node scripts/serve.js, otevřít stránku, celý soubor vložit do konzole prohlížeče. Zopakovat ve světlém
// i tmavém motivu a na šířce mobilu. Na web se nenasazuje, výsledky patří do audity/.
(() => {
  const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const bg = el => { const st = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c.a > 0) { st.push(c); if (c.a === 1) break; } }
    let b = { r: 255, g: 255, b: 255, a: 1 }; const root = rgb(getComputedStyle(document.documentElement).backgroundColor); if (!st.length || st[st.length - 1].a < 1) b = root.a ? mix(root, b) : b; for (let i = st.length - 1; i >= 0; i--) b = mix(st[i], b); return b; };
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0; };
  const sel = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const kontrast = new Map();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e || !vis(e) || e.closest("script,style,noscript,.leaflet-container")) continue;
    const s = getComputedStyle(e), b = bg(e); if (!b) continue; const f = mix(rgb(s.color), b); const l1 = lum(f), l2 = lum(b); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(s.fontSize), velke = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700); if (k < (velke ? 3 : 4.5)) { const key = sel(e) + " | " + s.color + " na rgb(" + [b.r, b.g, b.b].map(Math.round) + ") | " + px + "px"; if (!kontrast.has(key)) kontrast.set(key, k.toFixed(2) + " | „" + n.nodeValue.trim().slice(0, 40) + "“"); } }
  const cile = [];
  for (const e of document.querySelectorAll("a[href],button,input,select,textarea,summary,[role=button],[tabindex]")) { if (!vis(e) || e.closest(".leaflet-container")) continue; const r = e.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) { const vTextu = e.tagName === "A" && getComputedStyle(e).display === "inline" && e.parentElement && e.parentElement.textContent.trim().length > e.textContent.trim().length + 15; if (!vTextu) cile.push(sel(e) + " | " + Math.round(r.width) + "×" + Math.round(r.height) + " | „" + (e.textContent || e.value || e.getAttribute("aria-label") || "").trim().slice(0, 30) + "“"); } }
  const bezJmena = [...document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea")].filter(e => vis(e) && !(e.textContent.trim() || e.getAttribute("aria-label") || e.getAttribute("title") || e.getAttribute("aria-labelledby") || (e.id && document.querySelector('label[for="' + e.id + '"]')) || e.closest("label") || e.querySelector("img[alt]:not([alt=''])") || (e.tagName === "INPUT" && /submit|button/.test(e.type) && e.value))).map(sel);
  const bezAlt = [...document.querySelectorAll("img:not([alt])")].filter(vis).map(e => e.src.slice(-40));
  const h = [...document.querySelectorAll("h1,h2,h3,h4")].filter(vis).map(e => +e.tagName[1]); const skoky = h.filter((x, i) => i && x - h[i - 1] > 1).length;
  return { url: location.pathname + location.hash, lang: document.documentElement.lang, h1: document.querySelectorAll("h1").length, skokyNadpisu: skoky, main: !!document.querySelector("main"), kontrast: [...kontrast].map(([k, v]) => v + " | " + k).slice(0, 25), kontrastPocet: kontrast.size, cile: [...new Set(cile)].slice(0, 25), cilePocet: cile.length, bezJmena: [...new Set(bezJmena)].slice(0, 10), bezAlt: bezAlt.slice(0, 5), pretika: document.documentElement.scrollWidth > document.documentElement.clientWidth };
})()
