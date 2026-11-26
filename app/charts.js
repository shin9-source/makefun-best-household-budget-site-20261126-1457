"use strict";
/* DompetKeluarga — charts.js
   Semua grafik digambar sebagai SVG murni dari data, tanpa pustaka
   dan tanpa gambar luar. Fungsi-fungsi di sini hanya mengembalikan
   string SVG/HTML yang disisipkan views.js ke halaman. */

var CHART_COLORS = ["#2e7d5b", "#2563eb", "#7c3aed", "#d97706", "#db2777", "#0891b2", "#4d7c0f", "#0f766e", "#64748b"];

/* Donut pembagian pengeluaran per kategori. */
function donutChart(byCat, total) {
  var size = 220;
  var cx = size / 2;
  var cy = size / 2;
  var r = 82;
  var stroke = 30;
  var circ = 2 * Math.PI * r;
  var offset = 0;
  var parts = "";
  var legend = "";
  var i = 0;
  var sorted = CATEGORIES.slice().sort(function (a, b) {
    return (byCat[b.id] || 0) - (byCat[a.id] || 0);
  });
  for (var k = 0; k < sorted.length; k++) {
    var c = sorted[k];
    var val = byCat[c.id] || 0;
    if (val <= 0 || total <= 0) continue;
    var frac = val / total;
    var len = frac * circ;
    var gap = frac > 0.985 ? 0 : 2;
    parts += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c.color + '" stroke-width="' + stroke + '" stroke-dasharray="' + Math.max(len - gap, 1).toFixed(1) + " " + (circ - Math.max(len - gap, 1)).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" />';
    offset += len;
    i++;
  }
  var svg = '<svg class="donut" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Diagram lingkaran pembagian pengeluaran per kategori">' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e8e4db" stroke-width="' + stroke + '" />' +
    parts +
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-total">' + fmtShort(total) + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-label">Total belanja</text>' +
    "</svg>";
  for (var j = 0; j < sorted.length; j++) {
    var c2 = sorted[j];
    var v2 = byCat[c2.id] || 0;
    if (v2 <= 0) continue;
    legend += '<li><span class="dot" style="background:' + c2.color + '"></span>' +
      '<span class="leg-name">' + escHtml(c2.name) + '</span>' +
      '<span class="leg-val">' + fmtIDR(v2) + " · " + fmtPct(total > 0 ? (v2 / total) * 100 : 0) + "</span></li>";
  }
  return '<div class="donut-wrap">' + svg + '<ul class="legend">' + legend + "</ul></div>";
}

/* Bar chart 6 bulan + garis pemasukan. Label garis ditaruh di ujung kiri,
   di atas garis, jauh dari angka di atas batang. */
function barChart(series, income) {
  var w = 640;
  var h = 300;
  var padL = 68;
  var padR = 12;
  var padT = 30;
  var padB = 30;
  var maxVal = income;
  for (var i = 0; i < series.length; i++) if (series[i].total > maxVal) maxVal = series[i].total;
  maxVal = Math.ceil(maxVal / 1000000) * 1000000;
  var plotW = w - padL - padR;
  var plotH = h - padT - padB;
  function yOf(v) { return padT + plotH - (v / maxVal) * plotH; }
  var slot = plotW / series.length;
  var barW = Math.min(56, slot * 0.58);
  var out = "";
  var gridVals = [0, maxVal / 2, maxVal];
  for (var g = 0; g < gridVals.length; g++) {
    var gv = gridVals[g];
    var gy = yOf(gv);
    out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" class="grid" />';
    out += '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="axis">' + fmtShort(gv) + "</text>";
  }
  var lineY = yOf(income);
  out += '<line x1="' + padL + '" y1="' + lineY.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + lineY.toFixed(1) + '" class="income-line" />';
  /* Label garis pemasukan TIDAK ditulis di dalam SVG: ia hidup sebagai
     legenda HTML di atas grafik, supaya tidak pernah menabrak angka
     batang. Angka batang ditulis di DALAM batang (putih di batang
     November yang gelap, tinta di batang lain yang terang). */
  for (var b = 0; b < series.length; b++) {
    var s = series[b];
    var cx = padL + slot * b + slot / 2;
    var top = yOf(s.total);
    var isLast = b === series.length - 1;
    out += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + barW + '" height="' + (yOf(0) - top).toFixed(1) + '" rx="5" class="' + (isLast ? "bar bar-now" : "bar") + '" />';
    /* Label singkat tanpa "Rp" (sumbu sudah berlabel Rp) supaya muat
       di dalam lebar batang; posisi 22 unit di bawah tepi atas. */
    var shortVal = (Math.round((s.total / 1000000) * 10) / 10).toString().replace(".", ",") + " jt";
    out += '<text x="' + cx.toFixed(1) + '" y="' + (top + 22).toFixed(1) + '" text-anchor="middle" class="' + (isLast ? "bar-val bar-val-now" : "bar-val") + '">' + shortVal + "</text>";
    out += '<text x="' + cx.toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="axis">' + escHtml(s.label) + "</text>";
  }
  return '<svg class="barchart" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Grafik batang pengeluaran enam bulan terakhir">' + out + "</svg>";
}

/* Bilah progres pemakaian anggaran satu kategori. */
function budgetBar(spent, limit) {
  var pct = limit > 0 ? (spent / limit) * 100 : 0;
  var shown = Math.min(pct, 100);
  var cls = pct > 100 ? "over" : pct > 85 ? "warn" : "ok";
  return '<div class="pbar ' + cls + '" role="img" aria-label="Terpakai ' + fmtPct(pct) + ' dari anggaran">' +
    '<div class="pbar-fill" style="width:' + shown.toFixed(1) + '%"></div></div>' +
    '<div class="pbar-text"><span>' + fmtIDR(spent) + " dari " + fmtIDR(limit) + "</span><span>" + fmtPct(pct) + "</span></div>";
}

/* Bilah progres target tabungan. */
function goalBar(saved, target, color) {
  var pct = target > 0 ? (saved / target) * 100 : 0;
  var shown = Math.min(pct, 100);
  return '<div class="pbar goal"><div class="pbar-fill" style="width:' + shown.toFixed(1) + "%;background:" + color + '"></div></div>' +
    '<div class="pbar-text"><span>' + fmtIDR(saved) + " dari " + fmtIDR(target) + "</span><span>" + fmtPct(pct) + "</span></div>";
}

/* Dua bilah berdampingan: target 50/30/20 lawan realisasi. */
function splitCompareRow(label, targetPct, realPct, targetRp, realRp, color) {
  return '<div class="split-row">' +
    '<div class="split-label">' + escHtml(label) + "</div>" +
    '<div class="split-bars">' +
    '<div class="split-line"><span class="split-tag">Target ' + targetPct + '%</span><div class="pbar"><div class="pbar-fill" style="width:' + targetPct + "%;background:#b9b2a4" + '"></div></div><span class="split-val">' + fmtIDR(targetRp) + "</span></div>" +
    '<div class="split-line"><span class="split-tag">Nyata ' + fmtPct(realPct) + '</span><div class="pbar"><div class="pbar-fill" style="width:' + Math.min(realPct, 100).toFixed(1) + "%;background:" + color + '"></div></div><span class="split-val">' + fmtIDR(realRp) + "</span></div>" +
    "</div></div>";
}
