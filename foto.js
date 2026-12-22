/* Foto auswählen und quadratischen Ausschnitt festlegen (Finger, Stift, Maus).
   Alles geschieht im Gerät, das Foto wird nirgends hochgeladen. */
"use strict";

const FOTO_GROESSE = 1000, FOTO_ZOOM = 5;

const ausschnitt = { bild: null, b: 0, h: 0, x: 0, y: 0, zoom: 1 };

function waehleFoto() {
  $("fotodatei").value = "";
  $("fotodatei").click();
}

$("fotodatei").addEventListener("change", (e) => {
  const datei = e.target.files[0];
  if (!datei) return;
  const url = URL.createObjectURL(datei), bild = new Image();
  bild.onload = () => {
    const a = ausschnitt;
    // Große Kamerafotos einmal verkleinern, damit das Verschieben flüssig bleibt
    const f = Math.min(1, 3000 / Math.max(bild.naturalWidth, bild.naturalHeight));
    const c = document.createElement("canvas");
    c.width = a.b = Math.max(1, Math.round(bild.naturalWidth * f));
    c.height = a.h = Math.max(1, Math.round(bild.naturalHeight * f));
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, a.b, a.h);
    g.drawImage(bild, 0, 0, a.b, a.h);
    URL.revokeObjectURL(url);
    a.bild = c;
    a.x = a.b / 2;
    a.y = a.h / 2;
    a.zoom = 1;
    if (document.querySelector("dialog[open]")) $("d-foto").showModal();
    else oeffne("d-foto");
    setzeAusschnitt(a.x, a.y, 1);
  };
  bild.onerror = () => {
    URL.revokeObjectURL(url);
    alert("Dieses Bild kann nicht gelesen werden. Verwende am besten JPG oder PNG.");
  };
  bild.src = url;
});

const fotoSeite = () => Math.min(ausschnitt.b, ausschnitt.h) / ausschnitt.zoom;

function setzeAusschnitt(x, y, zoom) {
  const a = ausschnitt;
  a.zoom = Math.min(FOTO_ZOOM, Math.max(1, zoom));
  const s = fotoSeite() / 2;
  a.x = Math.min(a.b - s, Math.max(s, x));
  a.y = Math.min(a.h - s, Math.max(s, y));
  $("f-zoom").value = a.zoom;
  const c = $("f-bild"), g = c.getContext("2d"), n = spiel.n;
  zeichneAusschnitt(g, c.width);
  g.fillStyle = "#fff";
  for (let i = 1; i < n; i++) {
    g.fillRect(i * c.width / n - 1.5, 0, 3, c.width);
    g.fillRect(0, i * c.width / n - 1.5, c.width, 3);
  }
}

function zeichneAusschnitt(g, kante) {
  const a = ausschnitt, s = fotoSeite();
  g.imageSmoothingQuality = "high";
  g.drawImage(a.bild, a.x - s / 2, a.y - s / 2, s, s, 0, 0, kante, kante);
}

$("f-zoom").addEventListener("input", (e) =>
  setzeAusschnitt(ausschnitt.x, ausschnitt.y, +e.target.value));
$("f-bild").addEventListener("wheel", (e) => {
  e.preventDefault();
  setzeAusschnitt(ausschnitt.x, ausschnitt.y, ausschnitt.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
}, { passive: false });

/* Ein Finger verschiebt, zwei Finger verschieben und vergrößern. */
const finger = new Map();

function fingerlage() {
  const p = [...finger.values()].slice(0, 2);
  const x = p.reduce((s, q) => s + q.x, 0) / p.length, y = p.reduce((s, q) => s + q.y, 0) / p.length;
  return { x, y, weite: p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0 };
}

$("f-bild").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try { e.target.setPointerCapture(e.pointerId); } catch (fehler) { /* unkritisch */ }
});
$("f-bild").addEventListener("pointermove", (e) => {
  if (!finger.has(e.pointerId)) return;
  const vorher = fingerlage();
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const jetzt = fingerlage(), a = ausschnitt;
  const f = fotoSeite() / $("f-bild").clientWidth;
  setzeAusschnitt(a.x - (jetzt.x - vorher.x) * f, a.y - (jetzt.y - vorher.y) * f,
    vorher.weite > 0 && jetzt.weite > 0 ? a.zoom * jetzt.weite / vorher.weite : a.zoom);
});
for (const art of ["pointerup", "pointercancel"]) {
  $("f-bild").addEventListener(art, (e) => finger.delete(e.pointerId));
}

$("f-ab").addEventListener("click", () => $("d-foto").close());
$("f-ok").addEventListener("click", () => {
  const c = document.createElement("canvas");
  c.width = c.height = FOTO_GROESSE;
  zeichneAusschnitt(c.getContext("2d"), FOTO_GROESSE);
  const daten = c.toDataURL("image/jpeg", 0.85);
  $("d-foto").close();
  fotoUebernehmen(daten);
});
$("d-foto").addEventListener("close", () => {
  finger.clear();
  ausschnitt.bild = null;
});
