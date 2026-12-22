// Redaktion – feste Texte der Homepage bearbeiten (Firebase homepage_texte/{id} { text, textFormat?, … }).
// Solange kein Dokument gespeichert ist, zeigt die Seite ihren festen Text aus dem HTML;
// „Ursprünglichen Text wiederherstellen" löscht das Dokument wieder.
import { esc, textHtml } from './beitraege-gemeinsam.js?v=2026122103';
import { textEditor } from './redaktion-text.js?v=2026122103';

// id → Seite, auf der der Text steht, und Stelle im HTML (gleiche Liste in js/monatssieger-firebase.js)
export const FESTE_TEXTE = {
  mitgliederentwicklung: { name: 'Mitgliederentwicklung (Seite Mitglieder)', seite: 'mitglieder.html', stelle: '.mg-text .text' }
};

const $ = function (id) { return document.getElementById(id); };
let db, fs, nutzer, feld, gespeichert = null;

function meldung(text, art) {
  const m = $('ftMeldung');
  m.innerHTML = text;
  m.className = 'red-meldung' + (art ? ' ' + art : '');
  m.hidden = !text;
}

// fester Text aus der Seite selbst: Absätze, getrennt durch eine Leerzeile
async function ursprung(id) {
  const t = FESTE_TEXTE[id];
  const html = await (await fetch(t.seite, { cache: 'no-cache' })).text();
  const stelle = new DOMParser().parseFromString(html, 'text/html').querySelector(t.stelle);
  if (!stelle) return '';
  return Array.from(stelle.querySelectorAll('p')).map(function (p) {
    return p.textContent.replace(/\s+/g, ' ').trim();
  }).filter(Boolean).join('\n\n');
}

async function laden() {
  const id = $('ftWahl').value;
  meldung('Wird geladen …');
  $('ftVorschau').innerHTML = '';
  try {
    const d = await fs.getDoc(fs.doc(db, 'homepage_texte', id));
    gespeichert = d.exists() ? d.data() : null;
    if (gespeichert) {
      feld.setzen(gespeichert.text, gespeichert.textFormat);
      const wann = gespeichert.geaendert && gespeichert.geaendert.toDate ? gespeichert.geaendert.toDate().toLocaleDateString('de-DE') : '';
      $('ftStand').textContent = 'Zuletzt geändert' + (wann ? ' am ' + wann : '') + (gespeichert.geaendertVon ? ' von ' + gespeichert.geaendertVon : '') + '.';
    } else {
      feld.setzen(await ursprung(id), null);
      $('ftStand').textContent = 'Noch nicht geändert – hier steht der Text, wie er jetzt auf der Seite steht.';
    }
    $('ftZurueck').hidden = !gespeichert;
    meldung('');
  } catch (err) {
    meldung('Text konnte nicht geladen werden: ' + esc(err.message), 'fehler');
  }
}

function vorschau() {
  const text = feld.text().trim();
  $('ftVorschau').innerHTML = '<h2>' + esc(FESTE_TEXTE[$('ftWahl').value].name.replace(/ \(.*\)$/, '')) + '</h2>' +
    '<div class="text">' + (text ? textHtml(text, feld.format()) : '<p>(kein Text)</p>') + '</div>';
  $('ftVorschau').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function speichern() {
  const id = $('ftWahl').value, text = feld.text().trim();
  if (!text) { meldung('Bitte einen Text eingeben. Für den alten Text „Ursprünglichen Text wiederherstellen" anklicken.', 'fehler'); return; }
  const daten = {
    text: text, seite: FESTE_TEXTE[id].seite, vereinId: 'sinthern',
    geaendertVon: nutzer.displayName || nutzer.email || '', geaendert: fs.serverTimestamp()
  };
  const format = feld.format();
  if (format) daten.textFormat = format;
  $('ftSpeichern').disabled = true;
  try {
    await fs.setDoc(fs.doc(db, 'homepage_texte', id), daten);
    await laden();
    meldung('✓ Gespeichert. <a href="' + FESTE_TEXTE[id].seite + '" target="_blank" rel="noopener">Auf der Seite ansehen</a>', 'ok');
  } catch (err) {
    meldung('Speichern fehlgeschlagen: ' + esc(err.message), 'fehler');
  } finally {
    $('ftSpeichern').disabled = false;
  }
}

async function zurueck() {
  if (!confirm('Den geänderten Text löschen? Auf der Seite steht dann wieder der ursprüngliche Text.')) return;
  try {
    await fs.deleteDoc(fs.doc(db, 'homepage_texte', $('ftWahl').value));
    await laden();
    meldung('✓ Ursprünglicher Text wiederhergestellt.', 'ok');
  } catch (err) {
    meldung('Wiederherstellen fehlgeschlagen: ' + esc(err.message), 'fehler');
  }
}

export function texteStarten(opt) {
  db = opt.db; fs = opt.fs; nutzer = opt.nutzer;
  if (texteStarten.fertig) return;
  texteStarten.fertig = true;
  feld = textEditor($('ftText'), $('ftLeiste'));
  $('ftWahl').innerHTML = Object.keys(FESTE_TEXTE).map(function (k) {
    return '<option value="' + k + '">' + esc(FESTE_TEXTE[k].name) + '</option>';
  }).join('');
  $('ftWahl').addEventListener('change', laden);
  $('ftVorschauKnopf').addEventListener('click', vorschau);
  $('ftSpeichern').addEventListener('click', speichern);
  $('ftZurueck').addEventListener('click', zurueck);
  laden();
}
