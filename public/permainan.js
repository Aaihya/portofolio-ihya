/* Permainan kecil Setip. Dipakai di halaman tanpa internet (bermain.html) dan halaman 404.
   Berdiri sendiri tanpa pustaka, supaya tetap jalan saat tidak ada sinyal. */
(function () {
  "use strict";
  var TINTA = "#23294a", PINK = "#f7a3b5", HIJAU = "#2f9e6e", KUNING = "#ffd04a", BIRU = "#2f55c8", TINGGI = 270, TANAH = 222;

  window.mulaiSetip = function (wadah) {
    if (wadah.__setip) return wadah.__setip.berhenti;
    wadah.innerHTML = '<div class="gim"><canvas class="gim-kanvas" tabindex="0" role="application" aria-label="Permainan Setip. Spasi atau panah atas untuk melompat, panah bawah untuk menunduk."></canvas>' +
      '<p class="gim-pesan" aria-live="polite"></p><p class="gim-skor"><span></span><b>00000</b></p>' +
      '<div class="gim-tombol"><button type="button" data-aksi="tunduk">Nunduk</button><button type="button" data-aksi="lompat">Lompat</button></div>' +
      '<p class="gim-cara">Spasi atau panah atas untuk lompat, panah bawah untuk nunduk</p></div>';
    var c = wadah.querySelector("canvas"), x = c.getContext("2d"), pesan = wadah.querySelector(".gim-pesan"), skorEl = wadah.querySelector(".gim-skor b"), rekorEl = wadah.querySelector(".gim-skor span");
    var L = 900, skala = 1, status = "siap", laju = 0, jarak = 0, skor = 0, rekor = 0, lama = 0, id = 0, waktu = 0, jeda = 0, kalah = 0;
    var s = { y: 0, vy: 0, tunduk: false, tahan: false, fase: 0 }, rintang = [], awan = [], remah = [], bintik = [];
    try { rekor = Number(localStorage.getItem("setip-rekor")) || 0; } catch (e) { /* penyimpanan diblokir */ }

    function ukur() {
      var r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width) return;
      skala = r.height / TINGGI; L = r.width / skala; c.width = r.width * d; c.height = r.height * d; x.setTransform(skala * d, 0, 0, skala * d, 0, 0);
      x.lineCap = x.lineJoin = "round";
      if (!awan.length) for (var i = 0; i < 5; i++) awan.push({ x: Math.random() * L, y: 34 + Math.random() * 66, s: 0.7 + Math.random() * 0.6 });
      if (!bintik.length) for (i = 0; i < 40; i++) bintik.push({ x: Math.random() * 1600, y: TANAH + 10 + Math.random() * 28, l: 3 + Math.random() * 12 });
    }
    function lima(n) { return ("00000" + Math.floor(n)).slice(-5); }
    function tulisSkor() { skorEl.textContent = lima(skor); rekorEl.textContent = rekor ? "Terbaik " + lima(rekor) : ""; }
    function mulai() { status = "lari"; laju = 340; jarak = skor = 0; rintang = []; remah = []; jeda = 700; s.y = 0; s.vy = 0; s.tunduk = false; pesan.textContent = ""; c.focus({ preventScroll: true }); }
    function lompat() {
      if (status !== "lari") { if (waktu - kalah > 0.45 || status === "siap") { mulai(); s.vy = 860; } return; }
      if (s.y <= 0.5) { s.vy = 860; s.tunduk = false; for (var i = 0; i < 5; i++) debu(); }
    }
    function tunduk(a) { s.tahan = a; if (a && status === "lari" && s.y > 0) s.vy = Math.min(s.vy, -700); }
    function debu() { remah.push({ x: 92 + Math.random() * 26, y: TANAH - 2, vx: -60 - Math.random() * 120, vy: -40 - Math.random() * 120, u: 0.5 }); }

    /* Setiap benda digambar dengan goyangan kecil, senada dengan situsnya. */
    var getar = 0;
    function g(n) { var v = Math.sin((n + getar * 7.3) * 12.9898) * 43758.5453; return (v - Math.floor(v) - 0.5) * 1.5; }
    function jalur(t, isi, tebal, tutup) {
      x.beginPath(); for (var i = 0; i < t.length; i++) x.lineTo(t[i][0] + g(i + t[0][0] * 0.01), t[i][1] + g(i + 31)); if (tutup !== false) x.closePath();
      if (isi) { x.fillStyle = isi; x.fill(); } x.lineWidth = tebal || 3; x.strokeStyle = TINTA; x.stroke();
    }
    function pensil(a, h) { jalur([[a, TANAH], [a, TANAH - h + 16], [a + 8, TANAH - h], [a + 16, TANAH - h + 16], [a + 16, TANAH]], KUNING); jalur([[a + 5, TANAH - h + 7], [a + 8, TANAH - h], [a + 11, TANAH - h + 7]], TINTA, 1); jalur([[a, TANAH - 12], [a + 16, TANAH - 12], [a + 16, TANAH], [a, TANAH]], PINK); x.lineWidth = 2; x.beginPath(); x.moveTo(a + 8, TANAH - 16); x.lineTo(a + 8, TANAH - h + 20); x.stroke(); }
    function rautan(a) { jalur([[a, TANAH], [a + 5, TANAH - 32], [a + 41, TANAH - 32], [a + 46, TANAH]], BIRU); jalur([[a + 13, TANAH - 25], [a + 34, TANAH - 25], [a + 28, TANAH - 9], [a + 17, TANAH - 9]], "#dfe5f2", 2.5); x.fillStyle = TINTA; x.beginPath(); x.arc(a + 23, TANAH - 18, 2.6, 0, 7); x.fill(); }
    function pesawat(a, b) { var n = Math.sin(waktu * 7 + a * 0.01) * 2; jalur([[a, b + 12 + n], [a + 48, b + n], [a + 36, b + 13 + n], [a + 46, b + 23 + n]], "#fff"); jalur([[a, b + 12 + n], [a + 36, b + 13 + n]], null, 2, false); jalur([[a + 18, b + 13 + n], [a + 22, b + 23 + n], [a + 30, b + 14 + n]], "#dfe5f2", 2.5); }
    function setip(t) {
      var diTanah = s.y <= 0.5, lari = status === "lari" && diTanah, a = Math.sin(s.fase), k = s.tunduk ? 0.56 : 1, b = TANAH - s.y, bx = 84;
      x.save(); x.translate(bx, b); x.strokeStyle = TINTA; x.lineWidth = 3.4;
      [[9, a], [25, -a]].forEach(function (q) { var r = lari ? q[1] * 9 : (diTanah ? 0 : 5), naik = lari ? Math.max(0, Math.cos(s.fase) * (q[1] === a ? 1 : -1)) * 5 : 0; x.beginPath(); x.moveTo(q[0], -16); x.lineTo(q[0] + r, -4 - naik); x.stroke(); x.fillStyle = "#3a4166"; x.beginPath(); x.ellipse(q[0] + r + 2, -3.4 - naik, 6, 3.6, 0, 0, 7); x.fill(); x.stroke(); });
      x.translate(17, -12 - (lari ? Math.abs(Math.cos(s.fase)) * 2.5 : 0)); x.scale(1 + (1 - k) * 0.35, k); x.rotate(status === "lari" ? 0.06 : Math.sin(t * 2) * 0.02);
      x.beginPath(); x.moveTo(-15, 0); x.lineTo(-15, -46); x.quadraticCurveTo(-14, -57, -4, -58); x.lineTo(9, -56); x.quadraticCurveTo(16, -55, 16, -46); x.lineTo(16, 0); x.closePath(); x.fillStyle = PINK; x.fill(); x.stroke();
      x.fillStyle = HIJAU; x.beginPath(); x.rect(-18, -25, 37, 25); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.fillRect(-16.3, -17, 33.6, 7); x.lineWidth = 2; x.beginPath(); x.moveTo(-17, -17); x.lineTo(18, -17); x.moveTo(-17, -10); x.lineTo(18, -10); x.stroke();
      [-2, 9].forEach(function (e) { x.fillStyle = "#fff"; x.lineWidth = 2.4; x.beginPath(); x.ellipse(e, -40, 5.4, 6.2, 0, 0, 7); x.fill(); x.stroke(); if (status === "kalah") { x.beginPath(); x.moveTo(e - 2.5, -42.5); x.lineTo(e + 2.5, -37.5); x.moveTo(e + 2.5, -42.5); x.lineTo(e - 2.5, -37.5); x.stroke(); } else { x.fillStyle = TINTA; x.beginPath(); x.arc(e + 1.6, -39.5, 2.3, 0, 7); x.fill(); } });
      x.beginPath(); if (status === "kalah") x.arc(4, -28, 3, Math.PI, 0); else x.arc(4, -32, 3.4, 0.2, Math.PI - 0.2); x.stroke();
      x.restore();
    }
    function gambar() {
      x.clearRect(0, 0, L, TINGGI);
      x.strokeStyle = "#8c93b0"; x.lineWidth = 2;
      awan.forEach(function (w) { x.save(); x.translate(w.x, w.y); x.scale(w.s, w.s); x.beginPath(); x.moveTo(0, 14); x.quadraticCurveTo(-4, 2, 12, 4); x.quadraticCurveTo(20, -9, 34, 0); x.quadraticCurveTo(50, -3, 50, 8); x.quadraticCurveTo(58, 16, 44, 17); x.quadraticCurveTo(22, 21 + g(3), 0, 14); x.stroke(); x.restore(); });
      x.strokeStyle = TINTA; x.lineWidth = 3.4; x.beginPath(); for (var i = 0; i <= L + 20; i += 20) x.lineTo(i, TANAH + g(Math.floor((i + jarak) / 20)) * 0.8); x.stroke();
      x.lineWidth = 2; x.strokeStyle = "#8c93b0"; bintik.forEach(function (b) { var a = ((b.x - jarak) % 1600 + 1600) % 1600; if (a < L) { x.beginPath(); x.moveTo(a, b.y); x.lineTo(a + b.l, b.y); x.stroke(); } });
      rintang.forEach(function (r) { if (r.j === "pensil") for (var i = 0; i < r.n; i++) pensil(r.x + i * 18, r.h - (i % 2) * 9); else if (r.j === "rautan") rautan(r.x); else pesawat(r.x, r.y); });
      x.lineWidth = 4; remah.forEach(function (r) { x.strokeStyle = PINK; x.beginPath(); x.moveTo(r.x, r.y); x.lineTo(r.x + 5, r.y + 3); x.stroke(); });
      setip(waktu);
    }
    function kotak(r) { return r.j === "pensil" ? [r.x + 4, TANAH - r.h + 6, r.n * 18 - 9, r.h] : r.j === "rautan" ? [r.x + 5, TANAH - 29, 36, 29] : [r.x + 6, r.y + 4, 36, 15]; }
    function maju(dt) {
      waktu += dt; if (!s.t || waktu - s.t > 0.13) { s.t = waktu; getar = (getar + 1) % 3; }
      if (status !== "lari") { s.fase += 0; awan.forEach(function (w) { w.x -= dt * 5; if (w.x < -70) w.x = L + 20; }); return; }
      laju = Math.min(760, laju + dt * 7.5); jarak += laju * dt; skor = jarak / 14; s.fase += dt * laju * 0.05;
      s.vy -= 2450 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; } s.tunduk = s.tahan && s.y < 2;
      awan.forEach(function (w) { w.x -= dt * laju * 0.12; if (w.x < -70) { w.x = L + 20 + Math.random() * 80; w.y = 34 + Math.random() * 66; } });
      jeda -= laju * dt;
      if (jeda <= 0) {
        var a = Math.random();
        if (skor > 180 && a < 0.27) rintang.push({ j: "pesawat", x: L + 40, y: Math.random() < 0.7 ? TANAH - 76 : TANAH - 118 });
        else if (a < 0.5) rintang.push({ j: "rautan", x: L + 40 });
        else rintang.push({ j: "pensil", x: L + 40, n: 1 + Math.floor(Math.random() * (skor > 320 ? 3 : skor > 90 ? 2 : 1.2)), h: 44 + Math.random() * 14 });
        jeda = laju * (0.92 + Math.random() * 0.85);
      }
      var p = [92, TANAH - s.y - (s.tunduk ? 36 : 64), 20, s.tunduk ? 32 : 60];
      for (var i = rintang.length - 1; i >= 0; i--) {
        var r = rintang[i]; r.x -= laju * dt * (r.j === "pesawat" ? 1.12 : 1); if (r.x < -90) { rintang.splice(i, 1); continue; }
        var k = kotak(r);
        if (p[0] < k[0] + k[2] && p[0] + p[2] > k[0] && p[1] < k[1] + k[3] && p[1] + p[3] > k[1]) {
          status = "kalah"; kalah = waktu; s.tahan = false;
          if (skor > rekor) { rekor = Math.floor(skor); try { localStorage.setItem("setip-rekor", String(rekor)); } catch (e) { /* tidak apa-apa */ } pesan.textContent = "Rekor baru! Tekan spasi atau ketuk untuk main lagi."; }
          else pesan.textContent = "Aduh, kepatil. Tekan spasi atau ketuk untuk main lagi.";
        }
      }
      if (s.y <= 0.5 && Math.random() < dt * 9) debu();
      remah = remah.filter(function (r) { r.u -= dt; r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 500 * dt; return r.u > 0; });
    }
    function putar(t) { var dt = Math.min(0.034, (t - lama) / 1000 || 0); lama = t; maju(dt); gambar(); tulisSkor(); id = requestAnimationFrame(putar); }

    function turun(e) {
      if (/^(a|button|input|textarea)$/i.test(e.target.tagName) && !wadah.contains(e.target)) return;
      if (e.code === "Space" || e.code === "ArrowUp") { if (e.target.tagName === "BUTTON" && e.code === "Space") return; e.preventDefault(); if (!e.repeat) lompat(); }
      if (e.code === "ArrowDown") { e.preventDefault(); tunduk(true); }
    }
    function naik(e) { if (e.code === "ArrowDown") tunduk(false); }
    window.addEventListener("keydown", turun); window.addEventListener("keyup", naik); window.addEventListener("resize", ukur);
    c.addEventListener("pointerdown", function (e) { e.preventDefault(); lompat(); });
    wadah.querySelectorAll("button").forEach(function (b) {
      if (b.dataset.aksi === "lompat") b.addEventListener("pointerdown", function (e) { e.preventDefault(); lompat(); });
      else { b.addEventListener("pointerdown", function (e) { e.preventDefault(); tunduk(true); }); ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { b.addEventListener(n, function () { tunduk(false); }); }); }
    });
    ukur(); tulisSkor(); pesan.textContent = "Tekan spasi atau ketuk untuk mulai lari"; id = requestAnimationFrame(putar);
    function berhenti() { cancelAnimationFrame(id); window.removeEventListener("keydown", turun); window.removeEventListener("keyup", naik); window.removeEventListener("resize", ukur); wadah.__setip = null; wadah.innerHTML = ""; }
    wadah.__setip = { berhenti: berhenti, lihat: function () { return { status: status, skor: skor, laju: laju, rintang: rintang.map(function (r) { return { j: r.j, x: r.x, y: r.y, n: r.n }; }), y: s.y }; } };
    return berhenti;
  };
})();
