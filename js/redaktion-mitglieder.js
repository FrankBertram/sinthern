// Redaktion – Mitglieder verwalten: Steckbriefe anlegen, ändern, ausblenden (Firebase homepage_mitglieder).
// Feste Einträge stehen in js/mitglieder-daten.js; ein Firebase-Dokument mit demselben Schlüssel
// (window.mitgliedSchluessel) überschreibt sie, ausgeblendet: true nimmt sie von der Mitgliederseite.
// Fotos: Ausschnitt 4:5 mit Zoom und Verschieben, gespeichert als JPEG 480×600 in homepage_bilder.
import { esc } from './beitraege-gemeinsam.js?v=2026121702';

const FOTO_B = 480, FOTO_H = 600;
const $ = function (id) { return document.getElementById(id); };
const schluessel = function (v, n) { return window.mitgliedSchluessel(v, n); };

let db, fs, nutzer;
let docs = {};            // Schlüssel → Firebase-Daten
let bearbeite = null;     // Schlüssel des bearbeiteten Mitglieds oder null (neu)
let neuesFoto = null;     // { blob, url } aus dem Zuschnitt
let fotoWeg = false;      // vorhandenes Foto entfernen
let bildUrls = {};        // Bild-ID → Objekt-URL (Vorschaubilder)

function fest() { return window.MITGLIEDER || []; }
function festEintrag(k) { return fest().find(function (m) { return schluessel(m.vorname, m.name) === k; }); }

// '2026-03-12' ↔ '12.03.2026'
function zuDeutsch(iso) { const t = String(iso || '').split('-'); return t.length === 3 ? t[2] + '.' + t[1] + '.' + t[0] : ''; }
function zuIso(de) { const t = String(de || '').split('.'); return t.length === 3 ? t[2] + '-' + t[1].padStart(2, '0') + '-' + t[0].padStart(2, '0') : ''; }

function meldung(text, art) {
  const m = $('mgrMeldung');
  m.innerHTML = text;
  m.className = 'red-meldung' + (art ? ' ' + art : '');
  m.hidden = !text;
}

// zusammengeführte Liste wie auf der Mitgliederseite (mit Herkunft)
function alle() {
  const liste = [];
  fest().forEach(function (m) {
    const k = schluessel(m.vorname, m.name), d = docs[k];
    liste.push(Object.assign({ k: k, herkunft: d ? 'geändert' : 'fest' }, m, d || {}));
  });
  Object.keys(docs).forEach(function (k) {
    if (!festEintrag(k)) liste.push(Object.assign({ k: k, herkunft: 'neu' }, docs[k]));
  });
  return liste.sort(function (a, b) { return a.name.localeCompare(b.name, 'de') || a.vorname.localeCompare(b.vorname, 'de'); });
}

async function bildUrl(m) {
  if (m.keinFoto) return '';
  if (m.bildId) {
    if (bildUrls[m.bildId]) return bildUrls[m.bildId];
    try {
      const d = await fs.getDoc(fs.doc(db, 'homepage_bilder', m.bildId));
      if (d.exists()) return (bildUrls[m.bildId] = URL.createObjectURL(new Blob([d.data().daten.toUint8Array()], { type: 'image/jpeg' })));
    } catch (e) { console.warn(e); }
    return '';
  }
  return m.bild || '';
}

// ---------- Liste ----------
async function ladeListe() {
  try {
    const snap = await fs.getDocs(fs.collection(db, 'homepage_mitglieder'));
    docs = {};
    snap.docs.forEach(function (d) { docs[d.id] = d.data(); });
  } catch (err) {
    $('mgrListe').innerHTML = '<p class="red-meldung fehler">Mitglieder nicht lesbar: ' + esc(err.message) + '</p>';
    return;
  }
  const liste = alle();
  const sichtbar = liste.filter(function (m) { return !m.ausgeblendet; });
  const weg = liste.filter(function (m) { return m.ausgeblendet; });
  $('mgrAnzahl').textContent = sichtbar.length + ' Mitglieder';
  $('mgrListe').innerHTML = '<div class="mgr-raster">' + sichtbar.map(function (m) {
    const hinweis = m.firebase && !docs[m.k] ? '<small>vorbereitet – erscheint, wenn in der Mitspielerliste als Mitglied angehakt</small>' : '';
    return '<div class="mgr-karte" data-k="' + esc(m.k) + '"><div class="mgr-bild" data-bild="' + esc(m.k) + '">' +
      esc((m.vorname.charAt(0) + m.name.charAt(0)).toUpperCase()) + '</div>' +
      '<div class="mgr-text"><strong>' + esc(m.vorname + ' ' + m.name) + '</strong>' +
      '<span>seit ' + esc(m.seit || '–') + (m.jahrgang ? ' · Jg. ' + esc(m.jahrgang) : '') + '</span>' + hinweis + '</div>' +
      '<div class="mgr-aktionen"><button type="button" class="red-knopf klein" data-aendern="' + esc(m.k) + '">Ändern</button>' +
      '<button type="button" class="red-knopf klein red-loeschen" data-weg="' + esc(m.k) + '">Entfernen</button></div></div>';
  }).join('') + '</div>' +
    (weg.length ? '<h3>Entfernte Mitglieder (nicht auf der Homepage)</h3><ul class="mgr-weg">' + weg.map(function (m) {
      return '<li>' + esc(m.vorname + ' ' + m.name) + ' <button type="button" class="red-knopf klein" data-zurueck="' + esc(m.k) + '">wieder anzeigen</button></li>';
    }).join('') + '</ul>' : '');
  // Vorschaubilder nachladen
  sichtbar.forEach(async function (m) {
    const url = await bildUrl(m);
    const el = $('mgrListe').querySelector('[data-bild="' + CSS.escape(m.k) + '"]');
    if (url && el) el.innerHTML = '<img src="' + esc(url) + '" alt="">';
  });
}

// ---------- Formular ----------
function formularLeeren() {
  bearbeite = null; neuesFoto = null; fotoWeg = false;
  ['mgrVorname', 'mgrName', 'mgrOrt', 'mgrJahrgang', 'mgrSeit', 'mgrAmt'].forEach(function (id) { $(id).value = ''; });
  $('mgrKeinFoto').checked = false;
  $('mgrVorname').disabled = $('mgrName').disabled = false;
  $('mgrFormTitel').textContent = 'Neues Mitglied';
  $('mgrNeu').hidden = true;
  zeigeFoto('');
}

function zeigeFoto(url) {
  $('mgrFoto').innerHTML = url ? '<img src="' + esc(url) + '" alt="">' : '<span>kein Foto</span>';
  $('mgrFotoWeg').hidden = !url;
}

async function bearbeiten(k) {
  const m = alle().find(function (x) { return x.k === k; });
  if (!m) return;
  formularLeeren();
  bearbeite = k;
  $('mgrVorname').value = m.vorname || '';
  $('mgrName').value = m.name || '';
  $('mgrOrt').value = m.ort || '';
  $('mgrJahrgang').value = m.jahrgang || '';
  $('mgrSeit').value = zuIso(m.seit);
  $('mgrAmt').value = m.amt || '';
  $('mgrKeinFoto').checked = !!m.keinFoto;
  $('mgrFormTitel').textContent = 'Mitglied ändern: ' + m.vorname + ' ' + m.name;
  $('mgrNeu').hidden = false;
  $('mgrFormular').scrollIntoView({ behavior: 'smooth', block: 'start' });
  zeigeFoto(await bildUrl(Object.assign({}, m, { keinFoto: false })));
}

async function speichern() {
  const vorname = $('mgrVorname').value.trim(), name = $('mgrName').value.trim();
  const seit = zuDeutsch($('mgrSeit').value);
  const jg = $('mgrJahrgang').value ? Number($('mgrJahrgang').value) : null;
  if (!vorname || !name) return meldung('Bitte Vorname und Name eingeben.', 'fehler');
  if (!seit) return meldung('Bitte „Mitglied seit“ eingeben.', 'fehler');
  if (jg !== null && !(jg >= 1900 && jg <= new Date().getFullYear())) return meldung('Bitte den Jahrgang vierstellig eingeben, z. B. 1952.', 'fehler');
  const k = bearbeite || schluessel(vorname, name);
  if (!bearbeite && (docs[k] || festEintrag(k)) && !(docs[k] || {}).ausgeblendet) {
    return meldung(esc(vorname + ' ' + name) + ' gibt es schon – bitte in der Liste unten auf „Ändern“ klicken.', 'fehler');
  }
  const knopf = $('mgrSpeichern');
  knopf.disabled = true;
  meldung('Wird gespeichert …');
  try {
    const alt = Object.assign({}, festEintrag(k) || {}, docs[k] || {});
    const daten = {
      vorname: vorname, name: name, ort: $('mgrOrt').value.trim(), jahrgang: jg, seit: seit,
      amt: $('mgrAmt').value.trim(), keinFoto: $('mgrKeinFoto').checked, ausgeblendet: false,
      vereinId: 'sinthern', autor: nutzer.displayName || nutzer.email || '', geaendert: fs.serverTimestamp()
    };
    if (neuesFoto) {
      const bref = fs.doc(fs.collection(db, 'homepage_bilder'));
      await fs.setDoc(bref, {
        daten: fs.Bytes.fromUint8Array(new Uint8Array(await neuesFoto.blob.arrayBuffer())),
        typ: 'image/jpeg', mitglied: k, vereinId: 'sinthern', hochgeladen: fs.serverTimestamp()
      });
      daten.bildId = bref.id;
      daten.bild = fs.deleteField();
    } else if (fotoWeg) {
      daten.bildId = fs.deleteField();
      daten.keinFoto = true;
    }
    await fs.setDoc(fs.doc(db, 'homepage_mitglieder', k), daten, { merge: true });
    if ((neuesFoto || fotoWeg) && alt.bildId) await fs.deleteDoc(fs.doc(db, 'homepage_bilder', alt.bildId)).catch(console.warn);
    formularLeeren();
    meldung('✔ Gespeichert. <a href="mitglieder.html" target="_blank">Mitgliederseite ansehen</a>', 'ok');
    ladeListe();
  } catch (err) {
    console.error(err);
    meldung('Speichern nicht möglich: ' + esc(err.message), 'fehler');
  } finally {
    knopf.disabled = false;
  }
}

async function entfernen(k) {
  const m = alle().find(function (x) { return x.k === k; });
  if (!m || !confirm(m.vorname + ' ' + m.name + ' von der Mitgliederseite entfernen?\n(Kann unten bei „Entfernte Mitglieder“ wieder angezeigt werden.)')) return;
  try {
    await fs.setDoc(fs.doc(db, 'homepage_mitglieder', k), Object.assign(
      docs[k] ? {} : { vorname: m.vorname, name: m.name, seit: m.seit || '' },
      { ausgeblendet: true, vereinId: 'sinthern', geaendert: fs.serverTimestamp() }), { merge: true });
    if (bearbeite === k) formularLeeren();
    meldung(esc(m.vorname + ' ' + m.name) + ' wird nicht mehr angezeigt.', 'ok');
    ladeListe();
  } catch (err) { meldung('Nicht möglich: ' + esc(err.message), 'fehler'); }
}

async function zurueckholen(k) {
  try {
    await fs.setDoc(fs.doc(db, 'homepage_mitglieder', k), { ausgeblendet: false, geaendert: fs.serverTimestamp() }, { merge: true });
    ladeListe();
  } catch (err) { meldung('Nicht möglich: ' + esc(err.message), 'fehler'); }
}

// ---------- Foto-Zuschnitt (4:5, Zoom, Verschieben) ----------
const zs = { bild: null, zoom: 1, cx: 0, cy: 0, zeiger: new Map(), abstand: 0 };

function zsGrund() { return Math.max(FOTO_B / zs.bild.width, FOTO_H / zs.bild.height); }
function zsBegrenzen() {
  const s = zsGrund() * zs.zoom, hw = FOTO_B / 2 / s, hh = FOTO_H / 2 / s;
  zs.cx = Math.min(Math.max(zs.cx, hw), zs.bild.width - hw);
  zs.cy = Math.min(Math.max(zs.cy, hh), zs.bild.height - hh);
}
function zsZeichnen(ctx) {
  const s = zsGrund() * zs.zoom;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, FOTO_B, FOTO_H);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(zs.bild, FOTO_B / 2 - zs.cx * s, FOTO_H / 2 - zs.cy * s, zs.bild.width * s, zs.bild.height * s);
}
function zsAnzeigen() { zsBegrenzen(); zsZeichnen($('mgrZsLeinwand').getContext('2d')); $('mgrZsZoom').value = zs.zoom; }
function zsZoom(z, px, py) {
  // px/py: Punkt auf der Leinwand (0…FOTO_B/H), der beim Zoomen an seiner Stelle bleibt
  const alt = zsGrund() * zs.zoom;
  z = Math.min(Math.max(z, 1), 5);
  if (px != null) {
    const ix = zs.cx + (px - FOTO_B / 2) / alt, iy = zs.cy + (py - FOTO_H / 2) / alt;
    const neu = zsGrund() * z;
    zs.cx = ix - (px - FOTO_B / 2) / neu;
    zs.cy = iy - (py - FOTO_H / 2) / neu;
  }
  zs.zoom = z;
  zsAnzeigen();
}
function zsPunkt(e) {
  const r = $('mgrZsLeinwand').getBoundingClientRect();
  return { x: (e.clientX - r.left) * FOTO_B / r.width, y: (e.clientY - r.top) * FOTO_H / r.height, f: FOTO_B / r.width };
}

async function zsOeffnen(datei) {
  try {
    zs.bild = await createImageBitmap(datei, { imageOrientation: 'from-image' });
  } catch (e) {
    zs.bild = await new Promise(function (ok, fehl) {
      const i = new Image();
      i.onload = function () { ok(i); };
      i.onerror = function () { fehl(new Error('Bild kann nicht gelesen werden')); };
      i.src = URL.createObjectURL(datei);
    });
  }
  zs.zoom = 1; zs.cx = zs.bild.width / 2; zs.cy = zs.bild.height / 2;
  zsAnzeigen();
  $('mgrZuschnitt').showModal();
}

function zsEinrichten() {
  const lw = $('mgrZsLeinwand');
  lw.width = FOTO_B; lw.height = FOTO_H;
  lw.addEventListener('pointerdown', function (e) {
    lw.setPointerCapture(e.pointerId);
    zs.zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zs.zeiger.size === 2) { const p = [...zs.zeiger.values()]; zs.abstand = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
  });
  lw.addEventListener('pointermove', function (e) {
    const alt = zs.zeiger.get(e.pointerId);
    if (!alt) return;
    zs.zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zs.zeiger.size === 2) {           // zwei Finger: Zoom
      const p = [...zs.zeiger.values()], d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      if (zs.abstand) {
        const m = zsPunkt({ clientX: (p[0].x + p[1].x) / 2, clientY: (p[0].y + p[1].y) / 2 });
        zsZoom(zs.zoom * d / zs.abstand, m.x, m.y);
      }
      zs.abstand = d;
      return;
    }
    const f = zsPunkt(e).f, s = zsGrund() * zs.zoom;   // ein Finger / Maus: verschieben
    zs.cx -= (e.clientX - alt.x) * f / s;
    zs.cy -= (e.clientY - alt.y) * f / s;
    zsAnzeigen();
  });
  const los = function (e) { zs.zeiger.delete(e.pointerId); zs.abstand = 0; };
  lw.addEventListener('pointerup', los);
  lw.addEventListener('pointercancel', los);
  lw.addEventListener('wheel', function (e) {
    e.preventDefault();
    const p = zsPunkt(e);
    zsZoom(zs.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), p.x, p.y);
  }, { passive: false });
  $('mgrZsZoom').addEventListener('input', function () { zsZoom(Number(this.value)); });
  $('mgrZsKleiner').addEventListener('click', function () { zsZoom(zs.zoom / 1.2); });
  $('mgrZsGroesser').addEventListener('click', function () { zsZoom(zs.zoom * 1.2); });
  $('mgrZsAbbrechen').addEventListener('click', function () { $('mgrZuschnitt').close(); });
  $('mgrZsUebernehmen').addEventListener('click', async function () {
    const c = document.createElement('canvas');
    c.width = FOTO_B; c.height = FOTO_H;
    zsZeichnen(c.getContext('2d'));
    const blob = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.88); });
    if (neuesFoto) URL.revokeObjectURL(neuesFoto.url);
    neuesFoto = { blob: blob, url: URL.createObjectURL(blob) };
    fotoWeg = false;
    $('mgrKeinFoto').checked = false;
    zeigeFoto(neuesFoto.url);
    $('mgrZuschnitt').close();
  });
}

// ---------- Start ----------
export function mitgliederStarten(opt) {
  db = opt.db; fs = opt.fs; nutzer = opt.nutzer;
  if (mitgliederStarten.fertig) { ladeListe(); return; }
  mitgliederStarten.fertig = true;
  zsEinrichten();
  $('mgrSpeichern').addEventListener('click', speichern);
  $('mgrNeu').addEventListener('click', function () { formularLeeren(); meldung(''); });
  $('mgrFotoWahl').addEventListener('click', function () { $('mgrFotoDatei').click(); });
  $('mgrFotoDatei').addEventListener('change', function (e) {
    const d = (e.target.files || [])[0];
    e.target.value = '';
    if (d) zsOeffnen(d).catch(function (err) { meldung('Foto kann nicht verwendet werden: ' + esc(err.message), 'fehler'); });
  });
  $('mgrFotoWeg').addEventListener('click', function () {
    if (neuesFoto) { URL.revokeObjectURL(neuesFoto.url); neuesFoto = null; }
    fotoWeg = true;
    zeigeFoto('');
  });
  $('mgrListe').addEventListener('click', function (e) {
    const a = e.target.closest('[data-aendern]'), w = e.target.closest('[data-weg]'), z = e.target.closest('[data-zurueck]');
    if (a) bearbeiten(a.dataset.aendern);
    if (w) entfernen(w.dataset.weg);
    if (z) zurueckholen(z.dataset.zurueck);
  });
  formularLeeren();
  ladeListe();
}
