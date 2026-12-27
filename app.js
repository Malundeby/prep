const NOKKEL = "prep-v1";
let S = { personer: 2, ok: {}, dato: {}, egne: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(NOKKEL)) || {}); } catch {}
S.personer = Math.min(8, Math.max(1, S.personer));
const lagre = () => { try { localStorage.setItem(NOKKEL, JSON.stringify(S)); } catch {} };

const nav = document.querySelector(".faner"), panel = document.getElementById("panel");
const alle = [{ id: "oversikt", navn: "Oversikt" }, ...FANER];
let aktiv = "oversikt";

// Lager et element. Tekst settes alltid som tekst, aldri som HTML.
function el(navn, egenskaper = {}, ...barn) {
  const e = document.createElement(navn);
  for (const [k, v] of Object.entries(egenskaper)) {
    if (k.startsWith("on")) e[k] = v;
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...barn.filter(b => b != null));
  return e;
}
const fyll = t => t.replaceAll("{vann}", S.personer * 20).replaceAll("{måltider}", S.personer * 21)
  .replaceAll("{personer}", S.personer === 1 ? "én person" : S.personer + " personer");
const punkter = f => [...f.punkter, ...(S.egne[f.id] || []).map(p => ({ ...p, tekst: "", dato: true, egen: true }))];
const antall = f => { const p = punkter(f); return [p.filter(x => S.ok[x.id]).length, p.length]; };
const visDato = d => new Date(d + "T12:00").toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" });
const dagerTil = d => Math.round((new Date(d + "T12:00") - new Date().setHours(12, 0, 0, 0)) / 864e5);

for (const f of alle) nav.append(el("button", { role: "tab", id: "fane-" + f.id, "aria-controls": "panel", type: "button", onclick: () => velg(f.id) }, f.navn));
nav.onkeydown = e => {
  const i = alle.findIndex(f => f.id === aktiv), n = alle.length;
  const j = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
  if (j === undefined) return;
  e.preventDefault(); velg(alle[j].id); document.getElementById("fane-" + aktiv).focus();
};

function velg(id) { location.hash = id; vis(); }
function vis() {
  const id = location.hash.slice(1);
  aktiv = alle.some(f => f.id === id) ? id : "oversikt";
  for (const b of nav.children) {
    const paa = b.id === "fane-" + aktiv;
    b.setAttribute("aria-selected", paa); b.tabIndex = paa ? 0 : -1;
    if (paa) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2 });
  }
  panel.setAttribute("aria-labelledby", "fane-" + aktiv);
  panel.replaceChildren(...(aktiv === "oversikt" ? oversikt() : tema(FANER.find(f => f.id === aktiv))));
}

// Rad med 1 til 8 der man krysser av antall personer i huset.
function personvalg() {
  return el("fieldset", { class: "personer" }, el("legend", {}, "Hvor mange er dere?"),
    el("div", {}, ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => el("label", {},
      el("input", { type: "radio", name: "personer", value: n, checked: S.personer === n, onchange: () => {
        S.personer = n; lagre(); vis(); panel.querySelector(".personer :checked").focus();
      } }), el("span", {}, String(n))))));
}

function oversikt() {
  const sum = FANER.map(antall).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
  const datoer = FANER.flatMap(f => punkter(f).filter(p => S.dato[p.id]).map(p => ({ f, p, d: S.dato[p.id] }))).sort((a, b) => a.d < b.d ? -1 : 1).slice(0, 5);
  return [
    el("h2", {}, `${sum[0]} av ${sum[1]} på plass`),
    personvalg(),
    el("ul", { class: "status" }, ...FANER.map(f => {
      const [a, b] = antall(f);
      return el("li", {}, el("a", { href: "#" + f.id }, el("b", {}, f.navn), el("span", {}, `${a} av ${b}`),
        el("progress", { max: b, value: a, "aria-hidden": "true" })));
    })),
    el("h3", {}, "Går ut først"),
    datoer.length ? el("ul", { class: "utlop" }, ...datoer.map(x => {
      const n = dagerTil(x.d);
      return el("li", { class: n < 0 ? "ute" : n <= 60 ? "snart" : null }, el("a", { href: "#" + x.f.id }, el("b", {}, x.p.navn), el("span", {}, (n < 0 ? "Gikk ut " : "") + visDato(x.d))));
    })) : el("p", { class: "svak" }, "Kryss av et punkt under Medisiner eller Mat og legg inn utløpsdatoen, så vises den her."),
    el("button", { type: "button", class: "knapp", onclick: skrivUt }, "Skriv ut alle listene")
  ];
}

function punkt(f, p) {
  const boks = el("input", { type: "checkbox", id: p.id, checked: !!S.ok[p.id], onchange: e => {
    if (e.target.checked) S.ok[p.id] = 1; else delete S.ok[p.id];
    lagre(); vis(); document.getElementById(p.id).focus();
  } });
  return el("li", { class: S.ok[p.id] ? "ok" : null }, boks,
    el("div", {}, el("label", { for: p.id }, el("b", {}, p.egen ? p.navn : fyll(p.navn)), p.tekst ? el("span", {}, p.tekst) : null, p.tips ? el("em", {}, "Tips") : null),
      p.dato && S.ok[p.id] ? el("label", { class: "dato" }, "Går ut ", el("input", { type: "date", value: S.dato[p.id] || "", onchange: e => { if (e.target.value) S.dato[p.id] = e.target.value; else delete S.dato[p.id]; lagre(); } })) : null),
    p.egen ? el("button", { type: "button", class: "fjern", "aria-label": "Fjern " + p.navn, onclick: () => {
      S.egne[f.id] = S.egne[f.id].filter(x => x.id !== p.id); delete S.ok[p.id]; delete S.dato[p.id]; lagre(); vis(); panel.focus();
    } }, "Fjern") : null);
}

function tema(f) {
  const [a, b] = antall(f);
  return [
    el("h2", {}, f.navn, " ", el("small", {}, `${a} av ${b}`)),
    el("p", { class: "ingress" }, fyll(f.ingress)),
    f.personer ? personvalg() : null,
    f.merk ? el("p", { class: "merk" }, f.merk) : null,
    el("ul", { class: "punkter" }, ...punkter(f).map(p => punkt(f, p))),
    el("form", { class: "ny", onsubmit: e => {
      e.preventDefault(); const navn = e.target.navn.value.trim(); if (!navn) return;
      (S.egne[f.id] ||= []).push({ id: "egen-" + Date.now(), navn }); lagre(); vis(); panel.querySelector(".ny input").focus();
    } }, el("input", { name: "navn", "aria-label": "Nytt punkt", placeholder: "Legg til noe eget", maxlength: "80", autocomplete: "off" }), el("button", { class: "knapp" }, "Legg til")),
    f.numre ? el("h3", {}, "Viktige numre") : null,
    f.numre ? el("ul", { class: "numre" }, ...f.numre.map(([n, t]) => el("li", {}, el("a", { href: "tel:" + t }, el("span", {}, n), el("b", {}, t.length === 8 ? t.replace(/(..)(?=.)/g, "$1 ") : t.length === 6 ? "116 117" : t))))) : null
  ].filter(Boolean);
}

function skrivUt() {
  panel.replaceChildren(...FANER.flatMap(f => tema(f)));
  window.addEventListener("afterprint", vis, { once: true });
  window.print();
}
window.addEventListener("hashchange", () => { vis(); scrollTo(0, 0); });
vis();
