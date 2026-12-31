// Čistá logika aplikace: hledání, „otevřeno teď“ a stáří oznámení. Načítá ji index.html i Node
// (scripts/test.js, scripts/build-pages.js), proto tu není nic, co sahá na stránku.
(function (root) {
  const norm = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // ---------- hledání ----------
  // Slova, která v dotazu nic neurčují („nejde voda“ hledá vodu).
  const STOP = new Set("nejde netece nesviti nefunguje neni kde kdy kam jak je na ve se si mi mam mame".split(" "));
  // Co lidé píšou → co je v datech. k = tvary dotazu, a = slova hledaná navíc, pod = podkategorie, které dotaz míní.
  const SYN = [
    { k: "obed obedy obedvat jidlo najist", pod: ["Restaurace", "Bistro a rozvoz", "Hospoda a bar"] },
    { k: "zubar zubare zubari zubarka zub zuby", a: "zubni stomatolog", pod: ["Zubní lékař"] },
    { k: "doktor doktorka doktora", a: "lekar mudr", pod: ["Praktický lékař pro dospělé", "Pohotovost"] },
    { k: "deti detmi dite detsky detska detske", a: "deti detsk dite", pod: ["Děti a rodina"] },
    { k: "voda vodu vody", a: "vody vodu vodovod" },
    { k: "elektrina elektrinu proud", a: "elektrin" },
    { k: "popelnice popelnici popelnic odpadky", a: "odpad" }
  ].map(s => ({ k: s.k.split(" "), a: s.a ? s.a.split(" ") : [], pod: s.pod || [] }));
  // Dotaz → skupiny; záznam vyhovuje, když u každé skupiny sedí aspoň jedna varianta.
  function dotaz(q) {
    let ws = norm(q).split(/[^a-z0-9+]+/).filter(w => w.length > 1);
    const bez = ws.filter(w => !STOP.has(w)); if (bez.length) ws = bez;
    return ws.map(w => {
      const s = SYN.find(s => s.k.includes(w)) || { a: [], pod: [] };
      // delší slovo bez koncové samohlásky najde i jiné pády (knihovna → knihovny)
      const kmen = w.length >= 5 ? w.replace(/[aeiouy]$/, "") : w;
      // telefon napsaný bez mezer se hledá jen v telefonech, ne ve slepeném textu
      const tel = /^\+?\d{6,}$/.test(w) ? w.replace(/\D/g, "").replace(/^420(?=\d{9}$)/, "") : "";
      return { alts: [kmen, ...s.a], pod: s.pod, tel };
    });
  }
  const shoda = (g, ...txt) => { const hay = norm(txt.join(" ")); return g.every(x => x.alts.some(a => hay.includes(a))); };
  // Podnik: 0 = nevyhovuje, jinak čím víc, tím výš. Pořadí: účel dotazu, název, synonymum v názvu, podkategorie,
  // kategorie, kontakty, popis.
  function skorePodniku(p, g) {
    const pole = [[8, p.nazev], [5, (p.podkategorie || []).join(" ")], [4, p.kategorie],
      [3, [p.adresa, p.kontakt, p.email, p.web, (p.telefony || []).join(" ")].join(" ")], [1, p.popis]].map(([v, t]) => [v, norm(t)]);
    const tel = (p.telefony || []).join("").replace(/\D/g, "");
    let sum = 0;
    for (const x of g) {
      let best = x.pod.some(k => (p.podkategorie || []).includes(k)) ? 9 : 0;
      if (x.tel && tel.includes(x.tel)) best = Math.max(best, 3);
      for (const [v, t] of pole) x.alts.forEach((a, i) => { if (t.includes(a)) best = Math.max(best, i && v === 8 ? 6 : v); });
      if (!best) return 0;
      sum += best;
    }
    return sum;
  }

  // Akce přímo v Pečkách nebo ve Velkých Chvalovicích; ostatní je okolí.
  const mistni = a => /pe[čc]ky|chvalovic/i.test(a.obec || "") || /pe[čc]k/i.test(a.misto || "");
  // Hledání na úvodní stránce: sekce v pořadí, v jakém se ukážou. d = {poruchy, oznameni, svoz (text), krouzky, akce, podniky, vylety}.
  function hledej(q, d, iso) {
    const g = dotaz(q);
    const akce = d.akce.filter(a => (a.konec || a.zacatek).slice(0, 10) >= iso && shoda(g, a.nazev, a.misto, a.obec, a.popis, (a.kategorie || []).join(" ")))
      .sort((a, b) => mistni(b) - mistni(a) || a.zacatek.localeCompare(b.zacatek));
    const podniky = d.podniky.map(p => [skorePodniku(p, g), p]).filter(x => x[0])
      .sort((a, b) => b[0] - a[0] || a[1].nazev.localeCompare(b[1].nazev, "cs")).map(x => x[1]);
    const out = [
      ["poruchy", d.poruchy.filter(p => shoda(g, p.co, p.kdo, p.pozn, p.telefon))],
      ["oznameni", d.oznameni.filter(o => stavOznameni(o, iso).aktualni && shoda(g, o.nazev, o.text))],
      ["svoz", shoda(g, d.svoz) ? [d.svoz] : []],
      ["krouzky", (d.krouzky || []).filter(k => shoda(g, k.nazev, k.poradatel, k.pro, k.misto, k.terminy.map(t => (t.skupina || "") + " " + (t.pozn || "")).join(" "), "krouzek krouzky trenink sport cviceni", k.komu === "deti" ? "deti mladez" : ""))],
      ["akce", akce], ["podniky", podniky],
      ["vylety", d.vylety.filter(m => shoda(g, m.nazev, m.obec, m.popis, m.kategorie)).sort((a, b) => (a.km ?? 99) - (b.km ?? 99))]
    ];
    // místní má přednost: akce z okolí až za podniky z Peček
    if (akce.length && !mistni(akce[0])) [out[4], out[5]] = [out[5], out[4]];
    return out.filter(([, v]) => v.length);
  }

  // ---------- čas ----------
  const DNY = ["ne", "po", "út", "st", "čt", "pá", "so"];
  const FMT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Prague", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" });
  // Okamžik → den a čas v Pečkách, ať je prohlížeč nebo server kdekoli.
  function praha(d) {
    const p = {}; for (const x of FMT.formatToParts(d || new Date())) p[x.type] = x.value;
    return { iso: `${p.year}-${p.month}-${p.day}`, den: DNY[["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday)], min: +p.hour * 60 + +p.minute };
  }
  const plusDny = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  // ---------- otevírací doba ----------
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + (m || 0); };
  // Potvrzená výjimka (svátky, dovolená) má přednost před týdenním rozvrhem.
  const vyjimka = (p, iso) => (p.vyjimky || []).find(v => v.od <= iso && iso <= v.do) || null;
  // Dny pracovního klidu podle zákona č. 245/2000 Sb.: pevná data, Velký pátek a Velikonoční pondělí.
  const SVATKY = { "01-01": "Nový rok", "05-01": "Svátek práce", "05-08": "Den vítězství", "07-05": "Den Cyrila a Metoděje", "07-06": "Den upálení mistra Jana Husa", "09-28": "Den české státnosti",
    "10-28": "Den vzniku samostatného československého státu", "11-17": "Den boje za svobodu a demokracii", "12-24": "Štědrý den", "12-25": "1. svátek vánoční", "12-26": "2. svátek vánoční" };
  function svatek(iso) {
    if (SVATKY[iso.slice(5)]) return SVATKY[iso.slice(5)];
    // velikonoční neděle v gregoriánském kalendáři (Meeus, Jones, Butcher)
    const y = +iso.slice(0, 4), F = Math.floor, a = y % 19, b = F(y / 100), c = y % 100, g = F((b - F((b + 8) / 25) + 1) / 3),
      h = (19 * a + b - F(b / 4) - g + 15) % 30, l = (32 + 2 * (b % 4) + 2 * F(c / 4) - h - c % 4) % 7, m = F((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    const ned = `${y}-${String(F(n / 31)).padStart(2, "0")}-${String(n % 31 + 1).padStart(2, "0")}`;
    return iso === plusDny(ned, -2) ? "Velký pátek" : iso === plusDny(ned, 1) ? "Velikonoční pondělí" : null;
  }
  // Svátky ode dneška do `dni` dnů, na které místo s rozvrhem nemá potvrzenou výjimku.
  const svatkyBezVyjimky = (p, iso, dni) => !p.otevreno ? [] : Array.from({ length: dni + 1 }, (_, i) => plusDny(iso, i))
    .filter(d => svatek(d) && !vyjimka(p, d)).map(d => ({ iso: d, nazev: svatek(d) }));
  // Dnešní časy: pole rozsahů, [] = zavřeno, null = nevíme.
  function dnesOtevreno(p, t) {
    const v = vyjimka(p, t.iso);
    if (v) return v.otevreno === null ? null : v.otevreno || [];   // null = provozovatel hlásí změnu, ale časy neuvádí
    if (svatek(t.iso)) return null;   // o svátku týdenní rozvrh neplatí, dokud sváteční dobu nepotvrdí výjimka
    return p.otevreno ? (p.otevreno[t.den] || []) : null;
  }
  function otevrenoTed(p, t) {
    const s = dnesOtevreno(p, t);
    return s && s.some(([a, b]) => t.min >= toMin(a) && t.min < toMin(b));
  }

  // ---------- oznámení (uzavírky, odstávky) ----------
  // Když město vyplní konec, platí do něj. Jinak se bere začátek, poslední datum zmíněné v textu nebo den zveřejnění
  // a oznámení se drží ještě týden: uplynulý termín není důkaz, že je opraveno, ale měsíc stará odstávka mezi aktuální nepatří.
  function stavOznameni(o, iso) {
    if (o.do) return { aktualni: o.do.slice(0, 10) >= iso, nejiste: false };
    const vTextu = [...(o.text || "").replace(/\u00ad/g, "").matchAll(/(\d{1,2})\.\s*(\d{1,2})\.\s*(20\d\d)/g)]
      .map(m => `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`).sort();
    const den = o.od ? o.od.slice(0, 10) : vTextu.length ? vTextu[vTextu.length - 1] : (o.zverejneno || "").slice(0, 10);
    return { aktualni: den >= plusDny(iso, -7), nejiste: den < iso };
  }

  // Úvodní stránka: co v Pečkách běží dnes, co tam začne do týdne, nejbližší akce potom a co je dnes v okolí.
  function uvod(akce, iso) {
    const den = a => a.zacatek.slice(0, 10), lim = plusDny(iso, 7);
    const v = akce.filter(a => (a.konec || a.zacatek).slice(0, 10) >= iso).sort((a, b) => a.zacatek.localeCompare(b.zacatek));
    const m = v.filter(mistni);
    return { dnes: m.filter(a => den(a) <= iso), tyden: m.filter(a => den(a) > iso && den(a) <= lim),
      potom: m.find(a => den(a) > lim && !a.zruseno) || null, okoli: v.filter(a => !mistni(a) && den(a) <= iso) };
  }
  const L = { norm, dotaz, shoda, skorePodniku, mistni, hledej, praha, plusDny, toMin, vyjimka, svatek, svatkyBezVyjimky, dnesOtevreno, otevrenoTed, stavOznameni, uvod };
  if (typeof module !== "undefined") module.exports = L; else root.PECKY_LOGIKA = L;
})(this);
