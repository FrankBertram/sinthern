// Mitglieder des 1. Sintherner Skatclubs – Daten für die Steckbrief-Kacheln (mitglieder.html)
// Felder: vorname, name, ort, jahrgang, seit (TT.MM.JJJJ), bild (optional, Porträt 4:5),
//         original (optional, großes Foto für die Lightbox), amt (optional),
//         auch (optional: andere Schreibweisen in den Monatssieger-Daten),
//         firebase (optional: Name wie in der Mitspielerliste „Nachname, Vorname" – der Steckbrief
//                   erscheint nur, wenn dort „Mitglied" angehakt ist; „seit" kommt dann aus dem Eintritt),
//         marke (optional: eigenes Schild statt „Neu im Club")
// Neues Mitglied: Zeile kopieren und anpassen. Ohne Foto werden die Initialen gezeigt.
window.MITGLIEDER = [
  { vorname: 'Frank', name: 'Bertram', ort: 'Pulheim', jahrgang: 1967, seit: '12.03.2024', amt: 'Spielleiter und Mannschaftsführer',
    bild: 'bilder/mitglieder/bertram.jpg', original: 'bilder/frank-bertramimg_0285-high.jpg' },
  { vorname: 'Norbert', name: 'Bleckmann', ort: 'Pulheim', jahrgang: 1956, seit: '31.01.2023',
    bild: 'bilder/mitglieder/bleckmann.jpg', original: 'bilder/norbert-bleckmann-img_0296-high.jpg' },
  // Gottfried Böllsterling: aus Datenschutzgründen KEIN Foto veröffentlichen (Wunsch 11/2026)
  { vorname: 'Gottfried', name: 'Böllsterling', ort: '', jahrgang: null, seit: '06.01.2026', keinFoto: true },
  { vorname: 'Jo', name: 'Brand', ort: 'Pulheim', jahrgang: 1949, seit: '10.03.2026',
    bild: 'bilder/mitglieder/brand.jpg', original: 'bilder/foto-neues-mitglied-jo-brand-img_0502-high.jpg' },
  { vorname: 'Heinz', name: 'Bühl', ort: 'Frechen', jahrgang: 1956, seit: '01.08.2022',
    bild: 'bilder/mitglieder/buehl.jpg', original: 'bilder/monatssieger-januar-h-b-hl-img_8693-high.jpg' },
  // Ingo Dietze: früheres Mitglied (Clubmeister 2002 und 2006), Wiedereintritt evtl. zum 01.01.2027.
  // Erscheint erst, wenn er in der Mitspielerliste (Spieltag-App) als Mitglied angehakt ist.
  { vorname: 'Ingo', name: 'Dietze', ort: '', jahrgang: null, seit: '01.01.2027', firebase: 'Dietze, Ingo', marke: 'Wieder dabei' },
  { vorname: 'Kai', name: 'Faßbender', ort: 'Bergheim', jahrgang: 1966, seit: '26.03.2024',
    bild: 'bilder/mitglieder/fassbender.jpg', original: 'bilder/kai-fa-bender-high.jpg' },
  { vorname: 'Harry', name: 'Gebhardt', ort: 'Frechen-Königsdorf', jahrgang: 1959, seit: '14.01.2025',
    bild: 'bilder/img_8687-harry-gebhardt-high.jpg' },
  { vorname: 'Norbert', name: 'Götte', ort: 'Pulheim', jahrgang: 1952, seit: '17.01.2017',
    bild: 'bilder/mitglieder/goette.jpg', original: 'bilder/monatssiegerjuni2023norbertgtteimg_6056.jpg' },
  { vorname: 'Alexander', name: 'Grapatin', ort: 'Frechen', jahrgang: 1958, seit: '04.11.2025',
    bild: 'bilder/mitglieder/grapatin.jpg', original: 'bilder/foto-neues-mitglied-alexander-grapertin-img_9767-high.jpg' },
  { vorname: 'Alfred', name: 'Gruschka', ort: 'Bergheim', jahrgang: 1953, seit: '29.07.2025',
    bild: 'bilder/mitglieder/gruschka.jpg', original: 'bilder/foto-norbert-lenz-img_9511-high.jpg' },
  { vorname: 'Klaus-Dieter', name: 'Heimann', ort: 'Hürth', jahrgang: 1955, seit: '01.01.2024', auch: ['Klaus Heimann'],
    bild: 'bilder/mitglieder/heimann.jpg', original: 'bilder/klaus-dieterheimannimg_7317.jpg' },
  { vorname: 'Michael', name: 'Hetz', ort: 'Grevenbroich', jahrgang: 1967, seit: '23.10.2023',
    bild: 'bilder/mitglieder/hetz.jpg', original: 'bilder/hetzmichaelneuesmitgliedseit24102023img_6788.jpg' },
  { vorname: 'Bodo', name: 'Holtkamp', ort: 'Frechen', jahrgang: 1948, seit: '01.12.2016' },
  { vorname: 'Joachim', name: 'Jeske', ort: 'Elsdorf', jahrgang: 1934, seit: '01.10.2004',
    bild: 'bilder/mitglieder/jeske.jpg', original: 'bilder/monatssieger-november-2025-joachim-jeske-img_9990-high.jpg' },
  { vorname: 'Norbert', name: 'Josek', ort: 'Bergheim', jahrgang: 1962, seit: '24.02.2026',
    bild: 'bilder/mitglieder/josek.jpg', original: 'bilder/norbert-josek-img_0399-high.jpg' },
  { vorname: 'Max', name: 'Kraus', ort: 'Köln', jahrgang: 1982, seit: '10.02.2026',
    bild: 'bilder/mitglieder/kraus.jpg', original: 'bilder/foto-neues-mitglied-kraus-max-img_0630-high.jpg' },
  { vorname: 'Kurt', name: 'Langer', ort: 'Pulheim', jahrgang: 1945, seit: '12.09.1992', amt: 'Pressewart und Homepage',
    bild: 'bilder/mitglieder/langer.jpg', original: 'bilder/monatssieger9-september-2024-kurt-langer-img_8191-high.jpg' },
  { vorname: 'Martin', name: 'Mauelshagen', ort: 'Pulheim', jahrgang: 1978, seit: '01.03.2026',
    bild: 'bilder/mitglieder/mauelshagen.jpg', original: 'bilder/foto-neues-mitglied-martin-mauelshagen-img_0522-high.jpg' },
  { vorname: 'Ralf', name: 'Pestotnik', ort: 'Pulheim', jahrgang: 1961, seit: '29.03.2022', amt: 'Stellv. Vorsitzender' },
  { vorname: 'Wilfried', name: 'Puls', ort: 'Pulheim', jahrgang: 1951, seit: '17.09.2022',
    bild: 'bilder/mitglieder/puls.jpg', original: 'bilder/foto-monatssieger-september-2025-w-puls-img_9738-high.jpg' },
  { vorname: 'Herbert', name: 'Schekerka', ort: 'Pulheim', jahrgang: 1947, seit: '01.04.2025',
    bild: 'bilder/mitglieder/schekerka.jpg', original: 'bilder/foto-schekerka-herbert-img_8932-high-hh7hac.jpg' },
  { vorname: 'Dieter', name: 'Schnecke', ort: 'Frechen', jahrgang: 1957, seit: '06.05.2018', amt: 'Vorsitzender und Kassierer',
    bild: 'bilder/mitglieder/schnecke.jpg', original: 'bilder/foto-monatssieger-mai-2025-dieter-schnecke-img_8978-high.jpg' },
  { vorname: 'Peter', name: 'Schwarz', ort: 'Bergheim', jahrgang: 1949, seit: '15.02.2022',
    bild: 'bilder/mitglieder/schwarz.jpg', original: 'bilder/monatssieger4-april-2026-peter-schwarz-img_0564-high.jpg' },
  { vorname: 'Bernhard', name: 'Selzer', ort: 'Pulheim', jahrgang: 1954, seit: '08.09.2020' }
];

// Schlüssel eines Mitglieds (Dokument-ID in Firebase homepage_mitglieder), z. B. „kurt-langer".
// Änderungen aus der Redaktion mit demselben Schlüssel überschreiben den Eintrag oben.
window.mitgliedSchluessel = function (vorname, name) {
  return String((vorname || '') + ' ' + (name || '')).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
};
