// Textfeld der Redaktion mit Gestaltung: Ausrichtung, Schriftfarbe, Fettschrift.
// Gespeichert wird kein HTML, sondern eine Liste von Zeilen (siehe textHtml() in beitraege-gemeinsam.js):
// [{ a: 'links' | 'mitte' | 'rechts', t: [{ s: 'Text', fett: true | false, farbe?: 'gelb' }] }, …]
import { FARBEN, esc } from './beitraege-gemeinsam.js?v=2026122101';

const BLOCK = /^(DIV|P|LI|UL|OL|H[1-6]|BLOCKQUOTE)$/;
const BEFEHL = { links: 'justifyLeft', mitte: 'justifyCenter', rechts: 'justifyRight' };
const CSS_AUSRICHTUNG = { links: 'left', mitte: 'center', rechts: 'right' };

function rgb(farbe) {
  const h = /^#([0-9a-f]{6})$/i.exec(farbe);
  if (h) return [0, 2, 4].map(function (i) { return parseInt(h[1].slice(i, i + 2), 16); }).join(',');
  return (String(farbe).match(/\d+/g) || []).slice(0, 3).join(',');
}
const SCHLUESSEL = {};
Object.keys(FARBEN).forEach(function (k) { SCHLUESSEL[rgb(FARBEN[k].wert)] = k; });

export function textEditor(feld, leiste) {
  leiste.innerHTML =
    '<button type="button" data-fett title="Fettschrift ein/aus" aria-label="Fettschrift"><b>F</b> Fett</button>' +
    '<span class="rte-gruppe" role="group" aria-label="Ausrichtung">' +
    [['links', 'Links'], ['mitte', 'Mitte'], ['rechts', 'Rechts']].map(function (a) {
      return '<button type="button" data-aus="' + a[0] + '" title="Text ' + (a[0] === 'mitte' ? 'zentriert' : a[0] + 'bündig') + '">' +
        '<i class="rte-zeichen ' + a[0] + '" aria-hidden="true"><s></s><s></s><s></s></i>' + a[1] + '</button>';
    }).join('') + '</span>' +
    '<span class="rte-gruppe" role="group" aria-label="Schriftfarbe"><span class="rte-name">Farbe</span>' +
    Object.keys(FARBEN).map(function (k) {
      return '<button type="button" class="rte-farbe" data-farbe="' + k + '" style="background:' + FARBEN[k].wert + '" title="' +
        esc(FARBEN[k].name) + '" aria-label="Schriftfarbe ' + esc(FARBEN[k].name) + '"></button>';
    }).join('') + '</span>';

  function leerPruefen() { feld.classList.toggle('leer', !feld.textContent.trim() && feld.querySelectorAll('br').length < 2); }

  function hatFokus() {
    const s = document.getSelection();
    return s.rangeCount && feld.contains(s.anchorNode);
  }
  function zustand() {
    if (!hatFokus()) return;
    leiste.querySelector('[data-fett]').classList.toggle('aktiv', document.queryCommandState('bold'));
    leiste.querySelectorAll('[data-aus]').forEach(function (k) {
      const an = document.queryCommandState(BEFEHL[k.dataset.aus]);
      k.classList.toggle('aktiv', an);
    });
    const f = SCHLUESSEL[rgb(document.queryCommandValue('foreColor'))];
    leiste.querySelectorAll('[data-farbe]').forEach(function (k) { k.classList.toggle('aktiv', k.dataset.farbe === f); });
  }
  document.addEventListener('selectionchange', zustand);

  // Knopf darf die Markierung im Text nicht aufheben
  leiste.addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  leiste.addEventListener('click', function (e) {
    const k = e.target.closest('button');
    if (!k) return;
    feld.focus();
    document.execCommand('styleWithCSS', false, true);
    if ('fett' in k.dataset) document.execCommand('bold');
    if (k.dataset.aus) document.execCommand(BEFEHL[k.dataset.aus]);
    if (k.dataset.farbe) document.execCommand('foreColor', false, FARBEN[k.dataset.farbe].wert);
    zustand();
  });

  feld.addEventListener('input', leerPruefen);
  // Kursiv/Unterstrichen gibt es hier nicht (Strg+I, Strg+U)
  feld.addEventListener('beforeinput', function (e) {
    if (e.inputType === 'formatItalic' || e.inputType === 'formatUnderline') e.preventDefault();
  });
  // Eingefügtes (z. B. aus Word) nur als reinen Text übernehmen
  function einfuegen(e, daten) {
    e.preventDefault();
    const html = daten.getData('text/plain').replace(/\r/g, '').split('\n').map(esc);
    if (html.length === 1) document.execCommand('insertText', false, daten.getData('text/plain'));
    else document.execCommand('insertHTML', false, html.map(function (z) { return '<div>' + (z || '<br>') + '</div>'; }).join(''));
    leerPruefen();
  }
  feld.addEventListener('paste', function (e) { einfuegen(e, e.clipboardData); });
  feld.addEventListener('drop', function (e) { e.preventDefault(); });

  // Inhalt des Feldes → Zeilen
  function lesen() {
    const zeilen = [];
    let z = null;
    function ausrichtung(el) {
      const a = getComputedStyle(el).textAlign;
      return /center/.test(a) ? 'mitte' : /right|end/.test(a) ? 'rechts' : 'links';
    }
    function fertig() { if (z) zeilen.push(z); z = null; }
    function gehe(knoten) {
      if (knoten.nodeType === 3) {
        const el = knoten.parentElement, stil = getComputedStyle(el);
        knoten.data.replace(/\u00a0/g, ' ').replace(/\u200b/g, '').split('\n').forEach(function (s, i) {
          if (i) { if (!z) z = { a: ausrichtung(el), t: [] }; fertig(); }
          if (!s) return;
          if (!z) z = { a: ausrichtung(el), t: [] };
          const lauf = { s: s, fett: Number(stil.fontWeight) >= 600 };
          const f = SCHLUESSEL[rgb(stil.color)];
          if (f && f !== 'weiss') lauf.farbe = f;
          const vor = z.t[z.t.length - 1];
          if (vor && vor.fett === lauf.fett && vor.farbe === lauf.farbe) vor.s += s; else z.t.push(lauf);
        });
        return;
      }
      if (knoten.nodeType !== 1) return;
      if (knoten.tagName === 'BR') {
        if (!z) z = { a: ausrichtung(knoten.parentElement), t: [] };
        fertig();
        return;
      }
      const block = knoten !== feld && BLOCK.test(knoten.tagName);
      if (block) fertig();
      knoten.childNodes.forEach(gehe);
      if (block) fertig();
    }
    gehe(feld);
    fertig();
    const leer = function (x) { return !x.t.some(function (l) { return l.s.trim(); }); };
    zeilen.forEach(function (x) { if (leer(x)) x.t = []; });
    while (zeilen.length && !zeilen[0].t.length) zeilen.shift();
    while (zeilen.length && !zeilen[zeilen.length - 1].t.length) zeilen.pop();
    return zeilen;
  }

  return {
    // reiner Text (für Liste und Prüfung)
    text: function () {
      return lesen().map(function (x) { return x.t.map(function (l) { return l.s; }).join(''); }).join('\n').trim();
    },
    // Gestaltung oder null, wenn alles Standard ist (links, fett, weiß)
    format: function () {
      const zeilen = lesen();
      const besonders = zeilen.some(function (x) {
        return x.t.length && (x.a !== 'links' || x.t.some(function (l) { return !l.fett || l.farbe; }));
      });
      return besonders ? zeilen : null;
    },
    setzen: function (text, format) {
      const zeilen = format && format.length ? format
        : String(text || '').replace(/\r/g, '').split('\n').map(function (s) { return { a: 'links', t: s ? [{ s: s, fett: true }] : [] }; });
      feld.innerHTML = zeilen.map(function (x) {
        const inhalt = (x.t || []).map(function (l) {
          const stil = (l.fett === false ? 'font-weight:400;' : '') + (FARBEN[l.farbe] ? 'color:' + FARBEN[l.farbe].wert : '');
          return stil ? '<span style="' + stil + '">' + esc(l.s) + '</span>' : esc(l.s);
        }).join('');
        const a = CSS_AUSRICHTUNG[x.a];
        return '<div' + (a && a !== 'left' ? ' style="text-align:' + a + '"' : '') + '>' + (inhalt || '<br>') + '</div>';
      }).join('');
      leerPruefen();
    }
  };
}
