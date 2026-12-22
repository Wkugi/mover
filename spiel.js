/* Spiellogik des Schieberätsels - entspricht spiel.py.
   Ein Brett ist ein Array mit n*n Zahlen, zeilenweise; 0 ist die Lücke. */
"use strict";

const GROESSEN = [3, 4, 5];

function zielBrett(n) {
  return Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n));
}

function gleich(a, b) {
  return a.length === b.length && a.every((z, i) => z === b[i]);
}

function istLoesbar(brett, n) {
  const zahlen = brett.filter((z) => z);
  let fehlstaende = 0;
  for (let i = 0; i < zahlen.length; i++) {
    for (let j = i + 1; j < zahlen.length; j++) if (zahlen[i] > zahlen[j]) fehlstaende++;
  }
  if (n % 2) return fehlstaende % 2 === 0;
  return (fehlstaende + n - Math.floor(brett.indexOf(0) / n)) % 2 === 1;
}

function mische(n) {
  for (;;) {
    const brett = zielBrett(n);
    for (let i = brett.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [brett[i], brett[j]] = [brett[j], brett[i]];
    }
    if (!istLoesbar(brett, n)) {
      // Zwei Steine tauschen dreht die Parität um -> lösbar
      const [a, b] = brett.map((z, i) => (z ? i : -1)).filter((i) => i >= 0);
      [brett[a], brett[b]] = [brett[b], brett[a]];
    }
    if (!gleich(brett, zielBrett(n))) return brett;
  }
}

class Spiel {
  constructor(n, brett) {
    this.n = n;
    this.start = brett ? brett.slice() : mische(n);
    this.zuruecksetzen();
  }

  zuruecksetzen() {
    this.brett = this.start.slice();
    this.zuege = 0;
    this.verlauf = [];
  }

  get luecke() { return this.brett.indexOf(0); }
  get geloest() { return gleich(this.brett, zielBrett(this.n)); }

  /* Felder, die sich beim Antippen von pos mitbewegen (pos zuerst). */
  gruppe(pos) {
    const n = this.n, l = this.luecke;
    let schritt;
    if (pos === l) return [];
    if (Math.floor(pos / n) === Math.floor(l / n)) schritt = l > pos ? 1 : -1;
    else if (pos % n === l % n) schritt = l > pos ? n : -n;
    else return [];
    const felder = [];
    for (let p = pos; p !== l; p += schritt) felder.push(p);
    return felder;
  }

  /* Schiebt den Stein auf pos und alle dazwischen; jeder zählt als ein Zug. */
  schiebe(pos) {
    const felder = this.gruppe(pos);
    if (!felder.length) return 0;
    this.verlauf.push([this.brett.slice(), this.zuege]);
    let l = this.luecke;
    for (const feld of felder.reverse()) {
      this.brett[l] = this.brett[feld];
      this.brett[feld] = 0;
      l = feld;
    }
    this.zuege += felder.length;
    return felder.length;
  }

  rueckgaengig() {
    if (!this.verlauf.length) return false;
    [this.brett, this.zuege] = this.verlauf.pop();
    return true;
  }
}

if (typeof module !== "undefined") module.exports = { GROESSEN, zielBrett, gleich, istLoesbar, mische, Spiel };
