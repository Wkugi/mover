/* Oberfläche des Schieberätsels für Handy, Tablet und PC-Browser. */
"use strict";

const $ = (id) => document.getElementById(id);
const FARBEN = {
  Violett: ["#C400FF", "#7F00A8", "#F8E5FF"],
  Blau: ["#1F6FEB", "#0B3F91", "#E4EEFD"],
  Grün: ["#1B8A4B", "#0C5229", "#E3F4EA"],
  Orange: ["#C75000", "#7D3200", "#FDEDE0"],
  Grau: ["#5B6470", "#2B3038", "#ECEEF1"],
};
const DAUER = 120;          // Millisekunden für das Gleiten
const ZIEHSCHWELLE = 7;     // Pixel, ab denen Antippen als Ziehen gilt

/* ---------- Speichern (Schlüssel mit eigenem Vorsatz, da sich alle Seiten
   eines GitHub-Kontos denselben Speicher teilen) ---------- */
function lade(name) {
  try { return JSON.parse(localStorage.getItem("mover." + name)); } catch (e) { return null; }
}
function speichere(name, wert) {
  try {
    localStorage.setItem("mover." + name, JSON.stringify(wert));
    return true;
  } catch (e) { return false; }     // Spielen geht auch ohne
}

const opt = { groesse: 4, farbe: "Violett", richtige: false, animation: true, tempo: 4,
  motiv: "Zahlen", zahlenImFoto: true };
const gespeichert = lade("einstellungen") || {};
for (const k of Object.keys(opt)) if (typeof gespeichert[k] === typeof opt[k]) opt[k] = gespeichert[k];
if (!GROESSEN.includes(opt.groesse)) opt.groesse = 4;
if (!FARBEN[opt.farbe]) opt.farbe = "Violett";
opt.tempo = Math.min(20, Math.max(1, Math.round(opt.tempo)));
let bestwerte = lade("bestwerte") || {};

function uhrzeit(ms) {
  const s = Math.floor(ms / 1000), zwei = (z) => String(z).padStart(2, "0");
  const m = Math.floor(s / 60), h = Math.floor(m / 60);
  return h ? `${h}:${zwei(m % 60)}:${zwei(s % 60)}` : `${zwei(m)}:${zwei(s % 60)}`;
}
const zugtext = (z) => `${z} ${z === 1 ? "Zug" : "Züge"}`;

/* ---------- Brettdarstellung (Spiel und Hilfe) ---------- */
class Brettansicht {
  constructor(element) { this.e = element; this.steine = new Map(); }

  zeige(brett, n, klasse, sofort) {
    if (this.steine.size !== n * n - 1) {
      this.e.replaceChildren();
      this.steine.clear();
      this.e.style.setProperty("--n", n);
      for (let z = 1; z < n * n; z++) {
        const d = document.createElement("div");
        const zahl = document.createElement("span");
        zahl.textContent = z;
        d.append(zahl);
        d.style.setProperty("--zx", (z - 1) % n);       // Platz im Foto
        d.style.setProperty("--zy", Math.floor((z - 1) / n));
        this.e.append(d);
        this.steine.set(z, d);
      }
      sofort = true;
    }
    this.e.classList.toggle("sofort", !!sofort);
    brett.forEach((z, p) => {
      if (!z) return;
      const d = this.steine.get(z);
      d.className = "stein " + klasse(z, p);
      this.lege(d, p % n, Math.floor(p / n));
    });
    if (sofort) void this.e.offsetWidth;    // Lage ohne Gleiten übernehmen
  }

  lege(d, x, y) {
    d.style.setProperty("--x", x);
    d.style.setProperty("--y", y);
  }
}

/* ---------- Spielzustand ---------- */
const ansicht = new Brettansicht($("brett"));
let spiel, zustand;         // zustand: spiel, pause, vorspielen, geloest
let zeit = 0, uhrSeit = null;
let mitHilfe = false, plan = [], tippStein = null, meldung = "";
let fotoUrl = null, vorlage = false;
let abbruch = null, schrittUhr = null, griff = null;

const mitFoto = () => opt.motiv === "Foto" && fotoUrl !== null;
const laufzeit = () => zeit + (uhrSeit === null ? 0 : performance.now() - uhrSeit);
function uhrStart() { if (uhrSeit === null) uhrSeit = performance.now(); }
function uhrStopp() { zeit = laufzeit(); uhrSeit = null; }

function neuesSpiel(brett) {
  spiel = new Spiel(opt.groesse, brett);
  partieBeginnt();
}

function partieBeginnt() {
  sucheBeenden();
  clearTimeout(schrittUhr);
  zustand = "spiel";
  zeit = 0; uhrSeit = null;
  mitHilfe = false; plan = []; tippStein = null; meldung = ""; griff = null; vorlage = false;
  zeichne(true);
  merke();
}

/* Laufende Partie sichern: Handys beenden Seiten im Hintergrund ohne Vorwarnung. */
function merke() {
  speichere("partie", zustand === "geloest" ? null : {
    n: spiel.n, start: spiel.start, brett: spiel.brett, zuege: spiel.zuege,
    verlauf: spiel.verlauf.slice(-100), zeit: Math.round(laufzeit()), mitHilfe,
  });
}

function setzeFort() {
  const p = lade("partie");
  const gueltig = (b, n) => Array.isArray(b) && b.length === n * n &&
    gleich(b.slice().sort((x, y) => x - y), Array.from({ length: n * n }, (_, i) => i)) && istLoesbar(b, n);
  if (!p || p.n !== opt.groesse || !gueltig(p.start, p.n) || !gueltig(p.brett, p.n) ||
      !Number.isFinite(p.zuege) || !Number.isFinite(p.zeit) || !Array.isArray(p.verlauf)) return false;
  spiel = new Spiel(p.n, p.start);
  spiel.brett = p.brett; spiel.zuege = p.zuege; spiel.verlauf = p.verlauf;
  if (spiel.geloest) return false;
  zeit = p.zeit; mitHilfe = !!p.mitHilfe;
  zustand = p.zeit > 0 ? "pause" : "spiel";
  zeichne(true);
  return true;
}

function ziehe(pos) {
  const steine = spiel.gruppe(pos).map((f) => spiel.brett[f]);
  if (!steine.length) return;
  sucheBeenden();
  spiel.schiebe(pos);
  vorlage = false;
  // Vorausberechnete Lösung behalten, solange ihr gefolgt wird
  if (steine.length === 1 && plan[0] === steine[0]) plan.shift();
  else plan = [];
  tippStein = null;
  meldung = "";
  if (zustand === "spiel") uhrStart();
  if (spiel.geloest) geloest();
  zeichne();
  merke();
}

function geloest() {
  const vorgespielt = zustand === "vorspielen";
  uhrStopp();
  zustand = "geloest";
  if (vorgespielt) { meldung = "Lösung vollständig vorgespielt"; return; }
  const sekunden = Math.floor(zeit / 1000), z = spiel.zuege;
  meldung = `Gelöst in ${uhrzeit(zeit)} mit ${z} ${z === 1 ? "Zug" : "Zügen"}!`;
  if (mitHilfe) { meldung += " (mit Hilfe)"; return; }
  const alt = bestwerte[spiel.n];
  if (!alt || sekunden < alt.zeit || z < alt.zuege) meldung += " Neuer Bestwert!";
  bestwerte[spiel.n] = alt ? { zeit: Math.min(alt.zeit, sekunden), zuege: Math.min(alt.zuege, z) }
                           : { zeit: sekunden, zuege: z };
  speichere("bestwerte", bestwerte);
}

function rueckgaengig() {
  if (zustand !== "spiel" || griff || !spiel.rueckgaengig()) return;
  sucheBeenden();
  plan = []; tippStein = null; meldung = "";
  zeichne();
  merke();
}

function pause() {
  if (zustand === "spiel" && uhrSeit !== null) {
    sucheBeenden();
    griffLoesen();
    uhrStopp();
    zustand = "pause";
    meldung = "";
  } else if (zustand === "pause") {
    zustand = "spiel";
    uhrStart();
  }
  zeichne();
  merke();
}

/* ---------- Tipp und Lösen ---------- */
function mitPlan(danach) {
  if (plan.length) { danach(); return; }
  meldung = "Lösung wird gesucht …";
  zeichne();
  abbruch = sucheLoesung(spiel.brett.slice(), spiel.n, (ergebnis) => {
    abbruch = null;
    plan = ergebnis;
    meldung = "";
    danach();
  });
}

function sucheBeenden() {
  if (abbruch) { abbruch(); abbruch = null; meldung = ""; }
}

function tipp() {
  if (zustand !== "spiel" || abbruch || griff) return;
  if (tippStein) { ziehe(spiel.brett.indexOf(tippStein)); return; }
  mitPlan(() => {
    mitHilfe = true;
    tippStein = plan[0];
    vorlage = false;
    meldung = "Schiebe " + (mitFoto() && !opt.zahlenImFoto ? "den markierten Stein" : `die ${tippStein}`) + (plan.length > 1 ? ` (noch ${zugtext(plan.length)})` : "");
    zeichne();
    merke();
  });
}

function loesen() {
  if (zustand === "vorspielen") { stopp(); return; }
  if (zustand !== "spiel" || abbruch || griff) return;
  mitPlan(() => {
    mitHilfe = true;
    uhrStopp();
    zustand = "vorspielen";
    tippStein = null;
    zeichne();
    schrittUhr = setTimeout(naechsterSchritt, 300);
  });
}

function naechsterSchritt() {
  if (zustand !== "vorspielen" || !plan.length) return;
  ziehe(spiel.brett.indexOf(plan[0]));
  if (zustand === "vorspielen") {
    meldung = `Noch ${zugtext(plan.length)}`;
    zeichne();
    schrittUhr = setTimeout(naechsterSchritt, 1000 / opt.tempo);
  }
}

function stopp() {
  sucheBeenden();
  if (zustand === "vorspielen") {
    clearTimeout(schrittUhr);
    zustand = "spiel";
    meldung = "";
    uhrStart();
  }
  zeichne();
  merke();
}

/* ---------- Zeichnen ---------- */
function zeichne(sofort) {
  const markieren = opt.richtige || zustand === "geloest";
  const dauer = !opt.animation ? 0 : zustand === "vorspielen" ? Math.min(DAUER, 700 / opt.tempo) : DAUER;
  $("brett").style.setProperty("--dauer", dauer + "ms");
  ansicht.zeige(spiel.brett, spiel.n, (z, p) =>
    (markieren && z === p + 1 ? "richtig " : "") + (z === tippStein ? "tipp" : ""), sofort);
  const foto = mitFoto();
  $("brett").classList.toggle("foto", foto);
  $("brett").classList.toggle("ohnezahlen", foto && !opt.zahlenImFoto);
  $("vorlagebild").hidden = !foto || !(vorlage || zustand === "geloest") || zustand === "pause";
  $("vorlageknopf").hidden = !foto;
  $("vorlageknopf").disabled = zustand !== "spiel";
  $("knoepfe").classList.toggle("vier", foto);
  $("uhr").textContent = uhrzeit(laufzeit());
  $("zuege").textContent = `Züge: ${spiel.zuege}`;
  $("pausebild").hidden = zustand !== "pause";
  const p = $("pauseknopf"), symbol = $("pausesymbol");
  const kann = zustand === "pause" || (zustand === "spiel" && uhrSeit !== null);
  p.disabled = !kann;
  p.setAttribute("aria-label", zustand === "pause" ? "Weiterspielen" : "Pause");
  symbol.style.visibility = kann ? "visible" : "hidden";
  symbol.firstElementChild.setAttribute("d", zustand === "pause" ? "M6 3v18l15-9z" : "M5 3h5v18H5zM14 3h5v18h-5z");
  $("loesenknopf").textContent = zustand === "vorspielen" ? "Stopp" : "Lösen";
  $("undoknopf").disabled = zustand !== "spiel" || !spiel.verlauf.length;
  $("tippknopf").disabled = zustand !== "spiel";
  $("knoepfe").hidden = zustand === "geloest";
  $("neuknopf").hidden = zustand !== "geloest";
  const best = bestwerte[spiel.n];
  $("status").textContent = meldung || `${spiel.n} × ${spiel.n}` +
    (best ? ` · Bestwerte: ${uhrzeit(best.zeit * 1000)}, ${zugtext(best.zuege)}` : "");
  document.querySelectorAll("[data-groesse]").forEach((b) =>
    b.setAttribute("aria-pressed", +b.dataset.groesse === spiel.n));
}

function faerbe() {
  FARBEN[opt.farbe].forEach((f, i) =>
    document.documentElement.style.setProperty(["--stein", "--richtig", "--grund"][i], f));
}

setInterval(() => { if (uhrSeit !== null) $("uhr").textContent = uhrzeit(laufzeit()); }, 200);

/* ---------- Finger, Stift und Maus ---------- */
const brettEl = $("brett");

brettEl.addEventListener("pointerdown", (e) => {
  if (zustand !== "spiel" || vorlage || griff || !e.isPrimary || e.button > 0) return;
  const r = brettEl.getBoundingClientRect(), n = spiel.n, feld = r.width / n;
  const s = Math.floor((e.clientX - r.left) / feld), z = Math.floor((e.clientY - r.top) / feld);
  if (s < 0 || z < 0 || s >= n || z >= n) return;
  const pos = z * n + s, felder = spiel.gruppe(pos), l = spiel.luecke;
  if (!felder.length) return;
  e.preventDefault();
  griff = {
    id: e.pointerId, pos, feld, x: e.clientX, y: e.clientY, gezogen: false, weg: 0,
    dx: Math.sign(l % n - s), dy: Math.sign(Math.floor(l / n) - z),
    steine: felder.map((f) => [ansicht.steine.get(spiel.brett[f]), f % n, Math.floor(f / n)]),
  };
  try { brettEl.setPointerCapture(e.pointerId); } catch (fehler) { /* unkritisch */ }
});

brettEl.addEventListener("pointermove", (e) => {
  if (!griff || e.pointerId !== griff.id) return;
  const x = e.clientX - griff.x, y = e.clientY - griff.y;
  if (Math.hypot(x, y) > ZIEHSCHWELLE) griff.gezogen = true;
  if (!griff.gezogen) return;
  griff.weg = Math.min(1, Math.max(0, (x * griff.dx + y * griff.dy) / griff.feld));
  for (const [d, sx, sy] of griff.steine) {
    d.classList.add("zieht");
    ansicht.lege(d, sx + griff.dx * griff.weg, sy + griff.dy * griff.weg);
  }
});

brettEl.addEventListener("pointerup", (e) => {
  if (!griff || e.pointerId !== griff.id) return;
  const g = griff;
  griff = null;
  if (!g.gezogen || g.weg > 0.35) ziehe(g.pos);
  else zeichne();       // zu kurz gezogen: zurückgleiten
});

function griffLoesen() {
  if (griff) { griff = null; zeichne(); }
}
brettEl.addEventListener("pointercancel", griffLoesen);
brettEl.addEventListener("contextmenu", (e) => e.preventDefault());

/* ---------- Dialoge: Die Uhr steht, solange einer offen ist ---------- */
let uhrLief = false;

function oeffne(id) {
  const d = $(id);
  if (d.open) return;
  griffLoesen();
  if (zustand === "vorspielen") stopp();
  uhrLief = uhrSeit !== null;
  if (uhrLief) uhrStopp();
  d.showModal();
  d.scrollTop = 0;
}

document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("close", () => {
    if (document.querySelector("dialog[open]")) return;     // darunter ist noch einer offen
    if (uhrLief && zustand === "spiel") uhrStart();
    uhrLief = false;
    if (d.id === "d-hilfe") hilfeAnhalten();
    zeichne();
  });
  d.addEventListener("click", (e) => {      // Tippen neben den Dialog schließt ihn
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
});

function zeigeBestwerte() {
  $("besttabelle").replaceChildren(...GROESSEN.map((n) => {
    const b = bestwerte[n], tr = document.createElement("tr");
    for (const t of [`${n} × ${n}`, b ? uhrzeit(b.zeit * 1000) : "–", b ? b.zuege : "–"]) {
      const td = document.createElement("td");
      td.textContent = t;
      tr.append(td);
    }
    return tr;
  }));
  oeffne("d-bestwerte");
}

function zeigeEinstellungen() {
  document.querySelectorAll("#farben button").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.farbe === opt.farbe));
  $("o-richtig").checked = opt.richtige;
  $("o-zahlen").checked = opt.zahlenImFoto;
  zeigeMotiv();
  $("o-animation").checked = opt.animation;
  $("o-tempo").value = opt.tempo;
  $("tempowert").textContent = opt.tempo;
  $("bestloeschen").textContent = "Bestwerte löschen";
  delete $("bestloeschen").dataset.sicher;
  oeffne("d-einstellungen");
}

function setzeOption(name, wert) {
  opt[name] = wert;
  speichere("einstellungen", opt);
  faerbe();
  zeichne();
}

for (const [name, [farbe]] of Object.entries(FARBEN)) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.farbe = name;
  b.style.setProperty("--f", farbe);
  b.setAttribute("aria-label", name);
  b.addEventListener("click", () => {
    setzeOption("farbe", name);
    document.querySelectorAll("#farben button").forEach((k) => k.setAttribute("aria-pressed", k === b));
  });
  $("farben").append(b);
}
$("o-richtig").addEventListener("change", (e) => setzeOption("richtige", e.target.checked));
$("o-zahlen").addEventListener("change", (e) => setzeOption("zahlenImFoto", e.target.checked));

function zeigeMotiv() {
  document.querySelectorAll("[data-motiv]").forEach((b) =>
    b.setAttribute("aria-pressed", (b.dataset.motiv === "Foto") === mitFoto()));
}

function setzeFoto(datenUrl) {
  // Als Blob-Adresse einbinden, damit nicht jeder Stein das ganze Bild im Stil trägt
  const [kopf, inhalt] = datenUrl.split(",");
  const bytes = Uint8Array.from(atob(inhalt), (c) => c.charCodeAt(0));
  if (fotoUrl) URL.revokeObjectURL(fotoUrl);
  fotoUrl = URL.createObjectURL(new Blob([bytes], { type: kopf.slice(5).split(";")[0] }));
  document.documentElement.style.setProperty("--foto", `url("${fotoUrl}")`);
}

function fotoUebernehmen(datenUrl) {
  setzeFoto(datenUrl);
  setzeOption("motiv", "Foto");
  zeigeMotiv();
  if (!speichere("foto", datenUrl)) {
    alert("Der Speicher des Browsers ist voll. Das Foto gilt nur, bis du die App schließt.");
  }
}

document.querySelectorAll("[data-motiv]").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.motiv === "Foto" && !fotoUrl) { waehleFoto(); return; }
  vorlage = false;
  setzeOption("motiv", b.dataset.motiv);
  zeigeMotiv();
}));
$("fotoneu").addEventListener("click", () => waehleFoto());

function vorlageZeigen() {
  if (zustand !== "spiel" || !mitFoto() || griff) return;
  vorlage = !vorlage;
  zeichne();
}
$("vorlagebild").addEventListener("click", vorlageZeigen);

$("o-animation").addEventListener("change", (e) => setzeOption("animation", e.target.checked));
$("o-tempo").addEventListener("input", (e) => {
  $("tempowert").textContent = e.target.value;
  setzeOption("tempo", +e.target.value);
});
$("bestloeschen").addEventListener("click", (e) => {
  if (!e.target.dataset.sicher) {
    e.target.dataset.sicher = "1";
    e.target.textContent = "Wirklich löschen? Nochmals antippen";
    return;
  }
  bestwerte = {};
  speichere("bestwerte", bestwerte);
  delete e.target.dataset.sicher;
  e.target.textContent = "Bestwerte gelöscht";
  zeichne();
});

/* ---------- Hilfe mit abspielbaren Beispielen ---------- */
const hilfeAnsicht = new Brettansicht($("hilfebrett"));
let hKapitel = 0, hStellungen = [], hIndex = 0, hUhr = null;

KAPITEL.forEach((k, i) => $("kapitel").add(new Option(`${i + 1}. ${k.titel}`, i)));

function zeigeKapitel(nr) {
  hilfeAnhalten();
  hKapitel = nr;
  $("kapitel").value = nr;
  const k = KAPITEL[nr], text = $("hilfetext");
  text.replaceChildren();
  const h = document.createElement("h2");
  h.textContent = k.titel;
  text.append(h);
  let liste = null;
  for (const a of k.absaetze) {
    const punkt = a.startsWith("- ");
    const e = document.createElement(punkt ? "li" : "p");
    e.textContent = punkt ? a.slice(2) : a;
    if (!punkt) { liste = null; text.append(e); continue; }
    if (!liste) { liste = document.createElement("ul"); text.append(liste); }
    liste.append(e);
  }
  const b = k.beispiel;
  $("hilfebild").hidden = !b;
  hStellungen = [];
  if (b) {
    const s = new Spiel(b.n, b.start);
    hStellungen.push([s.brett.slice(), 0, 0]);
    b.phasen.forEach((p, i) => p.zuege.forEach((stein) => {
      s.schiebe(s.brett.indexOf(stein));
      hStellungen.push([s.brett.slice(), i, stein]);
    }));
    $("hilfeknoepfe").hidden = $("h-zaehler").hidden = hStellungen.length < 2;
    hilfeSetze(0, true);
  }
  $("kapitelweiter").textContent = nr + 1 < KAPITEL.length ? `Weiter: ${KAPITEL[nr + 1].titel}` : "Zurück zum Anfang";
  $("d-hilfe").scrollTop = 0;
}

function hilfeSetze(i, sofort) {
  const [brett, nr, stein] = hStellungen[i], b = KAPITEL[hKapitel].beispiel, phase = b.phasen[nr];
  const letzte = hStellungen.length - 1;
  hIndex = i;
  hilfeAnsicht.e.style.setProperty("--dauer", "180ms");
  hilfeAnsicht.zeige(brett, b.n, (z) =>
    phase.fest.includes(z) ? "fest" : phase.aktiv.includes(z) ? "" : "neutral", sofort);
  $("h-zaehler").textContent = `Zug ${i} von ${letzte}` + (stein ? `: die ${stein}` : "");
  $("h-text").textContent = phase.text;
  $("h-anfang").disabled = $("h-zurueck").disabled = i === 0;
  $("h-weiter").disabled = i === letzte;
}

function hilfeAnhalten() {
  clearTimeout(hUhr);
  hUhr = null;
  $("h-spielen").textContent = "Abspielen";
}

function hilfeSchritt() {
  hilfeSetze(hIndex + 1);
  if (hIndex === hStellungen.length - 1) { hilfeAnhalten(); return; }
  const neuerAbschnitt = hStellungen[hIndex + 1][1] !== hStellungen[hIndex][1];
  hUhr = setTimeout(hilfeSchritt, neuerAbschnitt ? 1500 : 650);
}

$("kapitel").addEventListener("change", (e) => zeigeKapitel(+e.target.value));
$("kapitelweiter").addEventListener("click", () => zeigeKapitel((hKapitel + 1) % KAPITEL.length));
$("h-anfang").addEventListener("click", () => { hilfeAnhalten(); hilfeSetze(0, true); });
$("h-zurueck").addEventListener("click", () => { hilfeAnhalten(); hilfeSetze(hIndex - 1); });
$("h-weiter").addEventListener("click", () => { hilfeAnhalten(); hilfeSetze(hIndex + 1); });
$("h-spielen").addEventListener("click", () => {
  if (hUhr) { hilfeAnhalten(); return; }
  if (hIndex === hStellungen.length - 1) hilfeSetze(0, true);
  $("h-spielen").textContent = "Anhalten";
  hUhr = setTimeout(hilfeSchritt, 400);
});

/* ---------- Knöpfe, Menü, Tasten ---------- */
const AKTIONEN = {
  neu: () => neuesSpiel(),
  reset: () => { spiel.zuruecksetzen(); partieBeginnt(); },
  undo: rueckgaengig, tipp, loesen,
  hilfe: () => { oeffne("d-hilfe"); zeigeKapitel(hKapitel); },
  info: () => oeffne("d-info"),
  bestwerte: zeigeBestwerte,
  einstellungen: zeigeEinstellungen,
  foto: () => waehleFoto(),
  vorlage: vorlageZeigen,
};

function menue(offen) {
  $("menue").hidden = !offen;
  $("menueknopf").setAttribute("aria-expanded", offen);
}
$("menueknopf").addEventListener("click", () => menue($("menue").hidden));
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#menue, #menueknopf")) menue(false);
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-aktion], [data-groesse]");
  if (!b) return;
  menue(false);
  if (b.dataset.groesse) {
    opt.groesse = +b.dataset.groesse;
    speichere("einstellungen", opt);
    neuesSpiel();
  } else {
    AKTIONEN[b.dataset.aktion]();
  }
});
$("pauseknopf").addEventListener("click", pause);
$("pausebild").addEventListener("click", pause);

document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (e.key === "Escape") { menue(false); if (zustand === "vorspielen" || abbruch) stopp(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); rueckgaengig(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const pfeil = { ArrowLeft: [0, 1], ArrowRight: [0, -1], ArrowUp: [1, 0], ArrowDown: [-1, 0] }[e.key];
  if (pfeil) {
    e.preventDefault();
    if (zustand !== "spiel" || griff) return;
    const n = spiel.n, z = Math.floor(spiel.luecke / n) + pfeil[0], s = spiel.luecke % n + pfeil[1];
    if (z >= 0 && z < n && s >= 0 && s < n) ziehe(z * n + s);
    return;
  }
  const taste = { t: tipp, n: AKTIONEN.neu, p: pause, v: vorlageZeigen, F1: AKTIONEN.hilfe, Backspace: rueckgaengig }[
    e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (taste) { e.preventDefault(); taste(); }
});

// App im Hintergrund: Uhr anhalten und Stand sichern
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  if (zustand === "vorspielen") stopp();
  if (zustand === "spiel" && (uhrSeit !== null || uhrLief)) {
    if (uhrSeit === null) uhrStart();
    pause();
  }
  hilfeAnhalten();
});

faerbe();
try {
  const foto = lade("foto");
  if (typeof foto === "string" && foto.startsWith("data:image/")) setzeFoto(foto);
} catch (e) { /* beschädigt: weiter mit Zahlen */ }
if (!setzeFort()) neuesSpiel();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* dann eben nur online */ });
}
