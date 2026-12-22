/* Lösungssuche - entspricht loeser.py und liefert dieselben Wege.
   3x3: A*-Suche (kürzester Weg), 4x4 und 5x5: Strahlsuche (guter Weg).

   Die Suche steckt vollständig in einer Funktion, damit sie auch dann in
   einem Hintergrund-Worker läuft, wenn index.html direkt als Datei
   geöffnet wird. */
"use strict";

function loeserFabrik() {
  const STRAHLBREITE = { 4: 1000, 5: 600 };

  const schluessel = (brett) => String.fromCharCode(...brett);

  function werkzeug(n) {
    const abstand = [], nachbarn = [];
    for (let z = 0; z < n * n; z++) {
      abstand.push(Array.from({ length: n * n }, (_, p) => z === 0 ? 0 :
        Math.abs(Math.floor(p / n) - Math.floor((z - 1) / n)) + Math.abs(p % n - (z - 1) % n)));
      const l = [];
      if (z >= n) l.push(z - n);
      if (z < n * (n - 1)) l.push(z + n);
      if (z % n) l.push(z - 1);
      if (z % n < n - 1) l.push(z + 1);
      nachbarn.push(l);
    }

    // Zusatzzüge für Steine, die in ihrer Zielreihe verkehrt herum stehen
    const orte = new Array(n), laengen = new Array(n);
    function konflikt(brett, index, waagrecht) {
      let anzahl = 0, laengste = 0;
      for (let i = 0; i < n; i++) {
        const z = waagrecht ? brett[index * n + i] : brett[i * n + index];
        if (!z) continue;
        const zeile = Math.floor((z - 1) / n), spalte = (z - 1) % n;
        if ((waagrecht ? zeile : spalte) !== index) continue;
        const ort = waagrecht ? spalte : zeile;
        let laenge = 1;
        for (let j = 0; j < anzahl; j++) {
          if (orte[j] < ort && laengen[j] >= laenge) laenge = laengen[j] + 1;
        }
        orte[anzahl] = ort;
        laengen[anzahl++] = laenge;
        if (laenge > laengste) laengste = laenge;
      }
      return 2 * (anzahl - laengste);
    }

    function bewertung(brett) {
      let h = 0;
      brett.forEach((z, p) => { h += abstand[z][p]; });
      for (let i = 0; i < n; i++) h += konflikt(brett, i, true) + konflikt(brett, i, false);
      return h;
    }

    function nachfolger(k) {
      const { brett, luecke, h } = k, liste = [];
      for (const p of nachbarn[luecke]) {
        const z = brett[p], neu = brett.slice();
        neu[luecke] = z;
        neu[p] = 0;
        let h2 = h + abstand[z][luecke] - abstand[z][p];
        const senkrecht = p % n === luecke % n;
        const a = senkrecht ? Math.floor(p / n) : p % n;
        const b = senkrecht ? Math.floor(luecke / n) : luecke % n;
        h2 += konflikt(neu, a, senkrecht) - konflikt(brett, a, senkrecht);
        h2 += konflikt(neu, b, senkrecht) - konflikt(brett, b, senkrecht);
        liste.push({ brett: neu, luecke: p, h: h2, stein: z, vor: k, s: schluessel(neu) });
      }
      return liste;
    }
    return { bewertung, nachfolger };
  }

  function weg(k) {
    const liste = [];
    for (; k.vor; k = k.vor) liste.push(k.stein);
    return liste.reverse();
  }

  function astern(start, ende, w) {
    // Offene Stellungen nach Gesamtlänge (g + h) in Fächern
    const faecher = [], kosten = new Map([[start.s, 0]]);
    start.g = 0;
    (faecher[start.h] = []).push(start);
    for (let f = start.h; f < faecher.length; f++) {
      const fach = faecher[f];
      while (fach && fach.length) {
        const k = fach.pop();
        if (k.g > kosten.get(k.s)) continue;
        if (k.s === ende) return weg(k);
        for (const neu of w.nachfolger(k)) {
          neu.g = k.g + 1;
          if (kosten.has(neu.s) && kosten.get(neu.s) <= neu.g) continue;
          kosten.set(neu.s, neu.g);
          (faecher[neu.g + neu.h] = faecher[neu.g + neu.h] || []).push(neu);
        }
      }
    }
    return null;
  }

  function strahl(start, ende, w, breite) {
    let ebene = [start];
    const gesehen = new Set([start.s]);
    while (ebene.length) {
      const naechste = [];
      for (const k of ebene) {
        for (const neu of w.nachfolger(k)) {
          if (gesehen.has(neu.s)) continue;
          gesehen.add(neu.s);
          if (neu.s === ende) return weg(neu);
          naechste.push(neu);
        }
      }
      naechste.sort((a, b) => a.h - b.h || (a.s < b.s ? -1 : 1));
      ebene = naechste.slice(0, breite);
    }
    return null;    // Sackgasse
  }

  /* Liefert die Steine in der Reihenfolge, in der sie zu schieben sind. */
  return function loese(brett, n) {
    const ende = schluessel(Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n)));
    const w = werkzeug(n);
    const start = { brett: brett.slice(), luecke: brett.indexOf(0), h: w.bewertung(brett),
                    s: schluessel(brett), vor: null };
    if (start.s === ende) return [];
    if (n === 3) return astern(start, ende, w);
    for (let breite = STRAHLBREITE[n]; ; breite *= 2) {
      const ergebnis = strahl(start, ende, w, breite);
      if (ergebnis) return ergebnis;
    }
  };
}

/* Startet eine Suche im Hintergrund; liefert eine Funktion zum Abbrechen. */
function sucheLoesung(brett, n, fertig) {
  try {
    const quelle = `const loese = (${loeserFabrik})();
      onmessage = (e) => postMessage(loese(e.data.brett, e.data.n));`;
    const url = URL.createObjectURL(new Blob([quelle], { type: "text/javascript" }));
    const worker = new Worker(url);
    const ende = () => { worker.terminate(); URL.revokeObjectURL(url); };
    worker.onmessage = (e) => { ende(); fertig(e.data); };
    worker.postMessage({ brett, n });
    return ende;
  } catch (fehler) {
    // Ohne Worker im Vordergrund rechnen
    const uhr = setTimeout(() => fertig(loeserFabrik()(brett, n)), 30);
    return () => clearTimeout(uhr);
  }
}

if (typeof module !== "undefined") module.exports = { loeserFabrik };
