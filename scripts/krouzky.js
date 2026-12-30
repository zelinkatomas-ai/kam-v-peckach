// Kroužky a sport: zkontroluje ručně psaný data/krouzky.json a vrátí jen to, co smí na web (D-031).
const DNY = ["po", "út", "st", "čt", "pá", "so", "ne"], CAS = /^\d{1,2}:\d\d$/;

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
    return verejne(a);
  });
  if (new Set(aktivity.map(a => a.id)).size !== aktivity.length) throw new Error("data/krouzky.json: dvě aktivity mají stejné id");
  const bezRozvrhu = (src.bezRozvrhu || []).map(b => { if (!b.co) chyba(b, "nemá pole co"); spolecne(b); return verejne(b); });
  return { obdobi: src.obdobi || "", platiDo: src.platiDo || "", aktivity, bezRozvrhu };
}

module.exports = { slozKrouzky };
