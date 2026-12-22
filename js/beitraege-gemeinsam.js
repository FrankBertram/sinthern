// Gemeinsames für Beiträge aus Firebase (Anzeige auf den Seiten und redaktion.html)
export const FIREBASE_KONFIG = {
  apiKey: 'AIzaSyDmiQvDu0pxQYoidaZfRVY0BXZjLOHhw7w',
  authDomain: 'skatverein-b77ef.firebaseapp.com',
  projectId: 'skatverein-b77ef',
  storageBucket: 'skatverein-b77ef.firebasestorage.app',
  messagingSenderId: '763387283518',
  appId: '1:763387283518:web:9edf27d79876cf2059296f'
};
export const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

// Seiten, auf denen Beiträge erscheinen können (Schlüssel = Dateiname ohne .html)
// jahre: Seite ist nach Jahresüberschriften gegliedert; chronik: erscheint auch in der Chronik
export const SEITEN = {
  'int-spielbetrieb':  { name: 'Int_Spielbetrieb (Club intern)', jahre: true, chronik: 'intern' },
  'verb-spielbetrieb': { name: 'Verb_Spielbetrieb (Verband)', jahre: true, chronik: 'verband' },
  'sonderturniere':    { name: 'Sonderturniere' },
  'fotos':             { name: 'Fotos' },
  'archiv':            { name: 'Archiv' }
};

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// '2026-11-27' → '27.11.2026'
export function datumDeutsch(iso) {
  var t = String(iso || '').split('-');
  return t.length === 3 ? t[2] + '.' + t[1] + '.' + t[0] : '';
}

// Text: Leerzeile = neuer Absatz, Zeilenumbruch bleibt erhalten, fett wie auf den alten Seiten
function absaetze(text) {
  return String(text || '').replace(/\r/g, '').split(/\n\s*\n/)
    .map(function (a) { return a.trim(); })
    .filter(Boolean)
    .map(function (a) { return '<p><strong>' + esc(a).replace(/\n/g, '<br>') + '</strong></p>'; })
    .join('');
}

// Schriftfarben für Beitragstexte (Editor in redaktion-text.js; gleiche Werte in _werkzeug/beitraege_uebernehmen.py)
export const FARBEN = {
  weiss:   { name: 'Weiß (Standard)', wert: '#ffffff' },
  gelb:    { name: 'Gelb', wert: '#fff200' },
  schwarz: { name: 'Schwarz', wert: '#000000' },
  blau:    { name: 'Dunkelblau', wert: '#1f2f73' },
  rot:     { name: 'Dunkelrot', wert: '#8b0000' },
  gruen:   { name: 'Dunkelgrün', wert: '#0a4a22' }
};

// Schriftgrößen (Faktor zur normalen Textgröße; gleiche Werte in _werkzeug/beitraege_uebernehmen.py)
export const SCHRIFT = {
  klein:   { name: 'Klein', faktor: 0.8 },
  normal:  { name: 'Normal', faktor: 1 },
  gross:   { name: 'Groß', faktor: 1.3 },
  riesig:  { name: 'Sehr groß', faktor: 1.7 }
};

// Zeile wie die festen Einträge: „2026 Peter Schwarz, Kai Faßbender, Norbert Bleckmann"
export function clubmeisterZeile(jahr, platz) {
  return jahr + ' ' + platz.map(function (p) { return p.name; }).join(', ');
}

// Clubmeister-Liste „Clubmeister seit 1992" (Vereinsgeschichte, Archiv, Int_Spielbetrieb, Chronik):
// Jahr aus der Redaktion anhängen, wenn es noch keine feste Zeile p.cm-zeile[data-jahr] dafür gibt
export function clubmeisterErgaenzen(jahr, platz) {
  const zeilen = Array.from(document.querySelectorAll('p.cm-zeile[data-jahr]'));
  if (!zeilen.length || zeilen.some(function (z) { return Number(z.dataset.jahr) === jahr; })) return;
  const p = document.createElement('p');
  p.className = 'cm-zeile';
  p.dataset.jahr = jahr;
  p.innerHTML = '<strong>' + esc(clubmeisterZeile(jahr, platz)) + '</strong>';
  const spaeter = zeilen.find(function (z) { return Number(z.dataset.jahr) > jahr; });
  if (spaeter) spaeter.before(p); else zeilen[zeilen.length - 1].after(p);
}

// Text mit Gestaltung: format = [{ a: 'links' | 'mitte' | 'rechts', t: [{ s, fett, farbe?, groesse? }] }, …] je Zeile,
// Zeile ohne Text = neuer Absatz. Ohne format wie bisher (alles fett, linksbündig).
export function textHtml(text, format) {
  if (!Array.isArray(format) || !format.length) return absaetze(text);
  var gruppen = [], g = null;
  format.forEach(function (z) {
    var laeufe = z.t || [];
    if (!laeufe.length) { if (g) g.absatz = true; g = null; return; }
    if (!g || g.a !== z.a) { g = { a: z.a, zeilen: [] }; gruppen.push(g); }
    g.zeilen.push(laeufe.map(function (l) {
      var s = esc(l.s);
      if (l.fett !== false) s = '<strong>' + s + '</strong>';
      var stil = [];
      if (FARBEN[l.farbe]) stil.push('color:' + FARBEN[l.farbe].wert);
      if (SCHRIFT[l.groesse]) stil.push('font-size:' + SCHRIFT[l.groesse].faktor + 'em');
      return stil.length ? '<span style="' + stil.join(';') + '">' + s + '</span>' : s;
    }).join(''));
  });
  return gruppen.map(function (x, i) {
    var stil = (x.a === 'mitte' ? 'text-align:center;' : x.a === 'rechts' ? 'text-align:right;' : '') +
      (x.absatz || i === gruppen.length - 1 ? '' : 'margin-bottom:0;');
    return '<p' + (stil ? ' style="' + stil + '"' : '') + '>' + x.zeilen.join('<br>') + '</p>';
  }).join('');
}

// Überschrift: bei Monatssiegern ohne Jahr, das steht schon in der Jahresüberschrift der Seite
// (ältere Einträge haben „Monatssieger November 2026 …" gespeichert)
export function anzeigeTitel(b) {
  var t = String(b.titel || '');
  return b.monatssieger ? t.replace(/^(Monatssieger\s+\S+)\s+\d{4}\b/, '$1') : t;
}

// Monatssieger: Platzierungen in Spalten (Platz | Name | Punkte), danach Hinweis und Zusatztext
function platzierungen(ms, format) {
  var zeilen = ms.platz.map(function (p, i) {
    return '<tr><td>Platz ' + (i + 1) + '</td><td>' + esc(p.name) + '</td><td>' +
      esc(Number(p.punkte || 0).toLocaleString('de-DE')) + ' Pkt.</td></tr>';
  }).join('');
  return '<table class="beitrag-platz"><tbody>' + zeilen + '</tbody></table>' +
    (ms.hinweis ? absaetze('(' + ms.hinweis + ')') : '') + textHtml(ms.zusatz, format);
}

// Gestaltung eines Beitrags (aus dem Entwurfsmodus der Redaktion):
// layout = { anordnung: 'rechts' | 'links' | 'beidseitig' | 'unten' | 'titel', text: Breite des Textes in %
//            (25…75, bei 'beidseitig' 30…60 in der Mitte, die Fotos je zur Hälfte links und rechts),
//            groessen: ['klein' | 'mittel' | 'gross', …] (je Foto, Reihenfolge wie bilder) }
// Beiträge ohne layout sehen aus wie bisher (Text links 50 %, Fotos rechts untereinander).
export const ANORDNUNGEN = ['rechts', 'links', 'beidseitig', 'unten', 'titel'];
export const GROESSEN = ['klein', 'mittel', 'gross'];
export function layoutVon(b) {
  var l = b.layout || {};
  var n = (b.bilder || []).length;
  var anordnung = ANORDNUNGEN.indexOf(l.anordnung) >= 0 ? l.anordnung : 'rechts';
  var beide = anordnung === 'beidseitig';
  return {
    anordnung: anordnung,
    text: Math.min(beide ? 60 : 75, Math.max(beide ? 30 : 25, Number(l.text) || (beide ? 40 : 50))),
    groessen: Array.from({ length: n }, function (_, i) {
      var g = (l.groessen || [])[i];
      return GROESSEN.indexOf(g) >= 0 ? g : 'gross';
    })
  };
}

function figur(id, i, klasse) {
  return '<figure class="' + klasse + '" data-bild="' + esc(id) + '" data-nr="' + i + '">' +
    '<span class="beitrag-laedt">Foto wird geladen …</span></figure>';
}

// HTML eines Beitrags im Stil der bestehenden Seiten.
// Fotos als Platzhalter <figure data-bild="id">, die das Anzeigeskript nachlädt.
export function beitragHtml(b) {
  var ids = b.bilder || [];
  var text = '<div class="text">' +
    '<p class="beitrag-datum">' + esc(datumDeutsch(b.datum)) + '</p>' +
    (b.titel ? '<p class="beitrag-titel"><strong>' + esc(anzeigeTitel(b)) + '</strong></p>' : '') +
    (b.monatssieger && (b.monatssieger.platz || []).length ? platzierungen(b.monatssieger, b.textFormat) : textHtml(b.text, b.textFormat)) + '</div>';
  var inhalt;
  if (!ids.length) {
    inhalt = text;
  } else if (!b.layout) {
    // bisherige Darstellung
    inhalt = '<div class="spalten"><div class="spalte" style="--w:50%">' + text + '</div>' +
      '<div class="spalte" style="--w:50%">' + ids.map(function (id, i) { return figur(id, i, 'bild links beitrag-bild'); }).join('') + '</div></div>';
  } else {
    var l = layoutVon(b);
    // nummern: Positionen der Fotos in b.bilder
    var fotosAus = function (nummern) {
      return nummern.length ? '<div class="beitrag-fotos">' + nummern.map(function (i) {
        return figur(ids[i], i, 'beitrag-bild gr-' + l.groessen[i]);
      }).join('') + '</div>' : '';
    };
    var fotos = function (von) {
      return fotosAus(ids.map(function (_, i) { return i; }).slice(von));
    };
    if (l.anordnung === 'unten') {
      inhalt = text + fotos(0);
    } else if (l.anordnung === 'titel') {
      inhalt = '<div class="beitrag-titelbild">' + figur(ids[0], 0, 'beitrag-bild gr-gross') + '</div>' + text + fotos(1);
    } else if (l.anordnung === 'beidseitig') {
      // Fotos abwechselnd links (1., 3., …) und rechts (2., 4., …), Text in der Mitte
      var nr = ids.map(function (_, i) { return i; });
      var seite = 'style="--w:' + (100 - l.text) / 2 + '%"';
      inhalt = '<div class="spalten beitrag-spalten" data-anordnung="beidseitig">' +
        '<div class="spalte beitrag-fotospalte" ' + seite + '>' + fotosAus(nr.filter(function (i) { return i % 2 === 0; })) + '</div>' +
        '<div class="spalte beitrag-textspalte" style="--w:' + l.text + '%">' + text + '</div>' +
        '<div class="spalte beitrag-fotospalte" ' + seite + '>' + fotosAus(nr.filter(function (i) { return i % 2 === 1; })) + '</div></div>';
    } else {
      var t = '<div class="spalte beitrag-textspalte" style="--w:' + l.text + '%">' + text + '</div>';
      var f = '<div class="spalte beitrag-fotospalte" style="--w:' + (100 - l.text) + '%">' + fotos(0) + '</div>';
      inhalt = '<div class="spalten beitrag-spalten" data-anordnung="' + l.anordnung + '">' + (l.anordnung === 'links' ? f + t : t + f) + '</div>';
    }
  }
  return '<article class="beitrag" id="b-' + esc(b.id || 'vorschau') + '" data-datum="' + esc(b.datum) + '">' + inhalt + '</article>';
}
