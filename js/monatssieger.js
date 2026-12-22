// Seite „Clubmeister/Monatssieger": Jahresleiste rechts, 4x3-Raster der Monate;
// letzter Knopf „1992–2021": Clubmeister der Jahre vor den Monatssiegern als Tabelle (js/clubmeister-daten.js)
(function () {
  var DATEN = window.MONATSSIEGER || {};
  var MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August',
    'September', 'Oktober', 'November', 'Dezember'];
  var jahre = [];
  var ALT = 'alt';   // Knopf und Sprungziel #alt für die älteren Clubmeister
  var festgelegt = /^#(\d{4}|alt)$/.test(location.hash); // Jahr per Link oder Klick gewählt
  var raster = document.getElementById('msRaster');
  var leiste = document.getElementById('msJahre');
  var titel = document.getElementById('msTitel');
  var heute = new Date();

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pkt(n) { return Number(n).toLocaleString('de-DE'); }
  function initialen(name) {
    return name.split(/\s+/).map(function (t) { return t.charAt(0); }).join('').slice(0, 2).toUpperCase();
  }

  function offen(jahr, m) {
    return jahr > heute.getFullYear() || (jahr === heute.getFullYear() && m >= heute.getMonth() + 1);
  }

  function karte(jahr, m) {
    var e = (DATEN[jahr] || {})[m];
    var club = m === 12;
    var kopf = club
      ? '<div class="ms-monat ms-club-kopf">🏆 Clubmeister ' + jahr + '</div>'
      : '<div class="ms-monat">' + MONATE[m - 1] + '</div>';
    var klasse = 'ms-karte' + (club ? ' ms-club' : '');
    if (!e) {
      var text;
      if (club) text = offen(jahr, m)
        ? 'Die Clubmeisterschaft ' + jahr + ' läuft noch &ndash; der Clubmeister steht im Dezember fest.'
        : 'Keine Angaben zur Clubmeisterschaft.';
      else if (offen(jahr, m)) text = 'Noch offen';
      else text = 'Keine Angaben';
      return '<article class="' + klasse + ' ms-leer">' + kopf + '<div class="ms-leertext">' + text + '</div></article>';
    }
    if (e.kein) {
      return '<article class="ms-karte ms-leer">' + kopf + '<div class="ms-leertext">' + esc(e.kein) + '</div></article>';
    }
    var sieger = e.platz[0];
    var alt = club ? 'Clubmeister ' + jahr + ': ' + e.platz.map(function (p) { return p[0]; }).join(', ')
      : 'Monatssieger ' + MONATE[m - 1] + ' ' + jahr + ': ' + sieger[0];
    var foto = e.bild
      ? '<a class="ms-foto lightbox" href="' + esc(e.bild) + '"><img src="' + esc(e.bild) + '" alt="' + esc(alt) + '" loading="lazy"></a>'
      : '<div class="ms-foto ms-ohne" aria-hidden="true"><span>' + esc(initialen(sieger[0])) + '</span></div>';
    var liste = e.platz.map(function (p, i) {
      return '<li><span class="ms-platz">' + (i + 1) + '.</span><span class="ms-name">' + esc(p[0]) +
        '</span><span class="ms-pkt">' + pkt(p[1]) + '</span></li>';
    }).join('');
    return '<article class="' + klasse + '">' + kopf + foto +
      '<div class="ms-sieger">' + esc(sieger[0]) + '</div>' +
      (club ? '<div class="ms-unter">Jahreswertung</div>' : '') +
      '<ol class="ms-liste">' + liste + '</ol>' +
      (e.hinweis ? '<div class="ms-hinweis">' + esc(e.hinweis) + '</div>' : '') +
      '</article>';
  }

  // Clubmeister vor dem ersten Jahr mit Monatssiegern
  function altJahre() {
    var CM = window.CLUBMEISTER || {}, erstes = jahre[jahre.length - 1];
    var j = Object.keys(CM).map(Number).filter(function (x) { return x < erstes; });
    if (!j.length) return [];
    var liste = [];
    for (var x = Math.max.apply(null, j); x >= Math.min.apply(null, j); x--) liste.push(x);
    return liste;
  }
  function altName(liste) { return liste[liste.length - 1] + '–' + liste[0]; }
  function zeigeAlt() {
    var CM = window.CLUBMEISTER || {}, liste = altJahre();
    titel.textContent = 'Clubmeister ' + altName(liste);
    raster.innerHTML = '<div class="ms-alt"><table class="ms-alt-tabelle"><thead><tr><th>Jahr</th><th>Clubmeister</th><th>2. Platz</th><th>3. Platz</th></tr></thead><tbody>' +
      liste.map(function (j) {
        var p = CM[j];
        if (!p) return '<tr class="ms-alt-kein"><td>' + j + '</td><td colspan="3">' + (j === 2020 ? 'Keine Clubmeisterschaft (Corona)' : 'Keine Angaben') + '</td></tr>';
        return '<tr><td>' + j + '</td>' + [0, 1, 2].map(function (i) { return '<td>' + esc(p[i] || '') + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>' +
      '<p class="ms-alt-hinweis">Monatssieger sind erst ab ' + jahre[jahre.length - 1] + ' erfasst.</p></div>';
    Array.prototype.forEach.call(leiste.querySelectorAll('button'), function (b) {
      var aktiv = b.dataset.jahr === ALT;
      b.classList.toggle('aktiv', aktiv);
      b.setAttribute('aria-pressed', aktiv ? 'true' : 'false');
    });
    if (location.hash !== '#' + ALT) history.replaceState(null, '', '#' + ALT);
  }

  function zeige(jahr) {
    if (jahr === ALT && altJahre().length) return zeigeAlt();
    if (jahre.indexOf(jahr) < 0) jahr = jahre[0];
    titel.innerHTML = 'Clubmeister/<wbr>Monatssieger ' + jahr;  // <wbr>: Umbruch nach / auf dem Handy
    // Neueste zuerst (Dezember = Clubmeister … Januar); Monate ohne Eintrag werden nicht angezeigt
    var monate = [];
    for (var m = 12; m >= 1; m--) {
      if ((DATEN[jahr] || {})[m]) monate.push(m);
    }
    raster.innerHTML = monate.map(function (mm) { return karte(jahr, mm); }).join('');
    Array.prototype.forEach.call(leiste.querySelectorAll('button'), function (b) {
      var aktiv = Number(b.dataset.jahr) === jahr;
      b.classList.toggle('aktiv', aktiv);
      b.setAttribute('aria-pressed', aktiv ? 'true' : 'false');
    });
    if (location.hash !== '#' + jahr) history.replaceState(null, '', '#' + jahr);
  }

  function leisteAufbauen() {
    jahre = Object.keys(DATEN).map(Number).sort(function (a, b) { return b - a; });
    leiste.innerHTML = jahre.map(function (j) {
      return '<button type="button" data-jahr="' + j + '">' + j + '</button>';
    }).join('');
    var alt = altJahre();
    if (alt.length) leiste.innerHTML += '<button type="button" data-jahr="' + ALT + '" class="ms-alt-knopf" title="Clubmeister ' +
      altName(alt) + '">' + altName(alt) + '</button>';
  }
  leisteAufbauen();
  leiste.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) { festgelegt = true; zeige(b.dataset.jahr === ALT ? ALT : Number(b.dataset.jahr)); }
  });

  // Monatssieger aus der Redaktion (Firebase, js/monatssieger-firebase.js) ergänzen
  function ausHash() { var h = location.hash.slice(1); return h === ALT ? ALT : Number(h); }
  window.msNeuZeichnen = function () {
    var aktuell = ausHash();
    leisteAufbauen();
    zeige(festgelegt && aktuell ? aktuell : jahre[0]);
  };
  window.addEventListener('hashchange', function () { zeige(ausHash()); });

  zeige(ausHash() || jahre[0]);
})();
