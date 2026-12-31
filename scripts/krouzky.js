// Kroužky a sport: zkontroluje ručně psaný data/krouzky.json a vrátí jen to, co smí na web (D-031).
const DNY = ["po", "út", "st", "čt", "pá", "so", "ne"], CAS = /^\d{1,2}:\d\d$/;

// věk pro filtr: termín přebíjí aktivitu; kde číslo chybí, rozhoduje komu (děti do 17 let, dospělí od 18)
const vek = (a, t = {}) => [t.vekOd ?? a.vekOd ?? (a.komu === "dospeli" ? 18 : 0), t.vekDo ?? a.vekDo ?? (a.komu === "deti" ? 17 : 99)];

// věk do řádku přehledu po dnech, jen z čísel v datech; prázdné, kde věk chybí, kde už věk nebo ročníky říká skupina
// (ročníky se do řádku nepřepočítávají, pořadatel je uvádí sám), a u hranic 17 a 18, které znamenají jen „děti“ a „dospělí“
function vekText(a, t = {}) {
  const od = t.vekOd ?? a.vekOd, d = t.vekDo ?? a.vekDo;
  if (/\d (let|rok)|ročník/.test(t.skupina || "")) return "";
  if (od != null && d != null) return `${od}–${d} ${d < 5 ? "roky" : "let"}`;
  if (od != null) return od === 18 ? "" : `od ${od} let`;
  return d == null || d === 17 ? "" : `do ${d} let`;
}

function slozKrouzky(src, podniky) {
  const ids = new Set(podniky.map(p => p.id));
  const verejne = o => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith("_")));
  const chyba = (x, co) => { throw new Error(`data/krouzky.json: „${x.nazev || x.poradatel || x.id || "?"}“ ${co}`); };
  const spolecne = x => { for (const k of ["poradatel", "zdroj", "zkontrolovano"]) if (!x[k]) chyba(x, `nemá pole ${k}`); if (x.podnik && !ids.has(x.podnik)) chyba(x, `odkazuje na neznámý podnik ${x.podnik}`); };
  const aktivity = (src.aktivity || []).map(a => {
    for (const k of ["id", "nazev"]) if (!a[k]) chyba(a, `nemá pole ${k}`);
    spolecne(a);
    if (!["deti", "vsichni", "dospeli"].includes(a.komu)) chyba(a, "má komu jiné než deti, vsichni nebo dospeli");
    if (!(a.terminy || []).length) chyba(a, "nemá žádný termín");
    for (const t of a.terminy) if (!(t.dny || []).length || !t.dny.every(d => DNY.includes(d)) || !CAS.test(t.od) || (t.do && !CAS.test(t.do))) chyba(a, `má termín v jiném tvaru než {dny: ["po"], od: "16:00", do: "17:00"}`);
    for (const x of [a, ...a.terminy]) for (const kl of ["vekOd", "vekDo"]) if (x[kl] != null && !(Number.isInteger(x[kl]) && x[kl] >= 0 && x[kl] <= 99)) chyba(a, `má ${kl} jiné než celé číslo 0–99`);
    for (const t of a.terminy) if (vek(a, t)[0] > vek(a, t)[1]) chyba(a, "má věk od větší než věk do");
    return verejne(a);
  });
  if (new Set(aktivity.map(a => a.id)).size !== aktivity.length) throw new Error("data/krouzky.json: dvě aktivity mají stejné id");
  const bezRozvrhu = (src.bezRozvrhu || []).map(b => { if (!b.co) chyba(b, "nemá pole co"); spolecne(b); return verejne(b); });
  return { obdobi: src.obdobi || "", platiDo: src.platiDo || "", aktivity, bezRozvrhu };
}

module.exports = { slozKrouzky, vek, vekText, DNY };
