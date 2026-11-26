// DompetKeluarga — charts.js
// Pembangun grafik SVG murni (tanpa library): donut per kategori dan
// bar per bulan. Semua angka dihitung dari data yang dilewatkan.

(function () {
  "use strict";

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Donut: parts = [{ label, value, color }]. Mengembalikan string SVG.
  function donutSVG(parts, size, thickness) {
    size = size || 220;
    thickness = thickness || 34;
    var cx = size / 2, cy = size / 2;
    var r = (size - thickness) / 2 - 2;
    var total = 0;
    for (var i = 0; i < parts.length; i++) total += parts[i].value;
    if (total <= 0) {
      return '<svg class="chart-svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Belum ada pengeluaran">' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e7dfcf" stroke-width="' + thickness + '"/>' +
        '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" class="donut-center">Rp 0</text></svg>';
    }
    var out = '<svg class="chart-svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Pembagian pengeluaran per kategori">';
    var startAngle = -Math.PI / 2;
    for (var j = 0; j < parts.length; j++) {
      var p = parts[j];
      if (p.value <= 0) continue;
      var frac = p.value / total;
      var endAngle = startAngle + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
      var x2 = cx + r * Math.cos(endAngle), y2 = cy + r * Math.sin(endAngle);
      // Celah tipis antar irisan agar terbaca.
      var gap = 0.012;
      var a1 = startAngle + gap, a2 = endAngle - gap;
      if (a2 <= a1) { a1 = startAngle; a2 = endAngle; }
      var gx1 = cx + r * Math.cos(a1), gy1 = cy + r * Math.sin(a1);
      var gx2 = cx + r * Math.cos(a2), gy2 = cy + r * Math.sin(a2);
      out += '<path d="M ' + gx1.toFixed(2) + ' ' + gy1.toFixed(2) +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + gx2.toFixed(2) + ' ' + gy2.toFixed(2) +
        '" fill="none" stroke="' + p.color + '" stroke-width="' + thickness + '">' +
        '<title>' + esc(p.label) + ': ' + esc(window.DK.formatIDR(p.value)) + '</title></path>';
      startAngle = endAngle;
    }
    out += "</svg>";
    return out;
  }

  // Bar chart: rows = [{ label, spent, income }]. Garis putus-putus
  // menandai pemasukan bulanan agar pengeluaran bisa dibandingkan.
  function barsSVG(rows, width, height) {
    width = width || 640;
    height = height || 260;
    var padL = 52, padR = 12, padT = 18, padB = 30;
    var maxV = 0;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].spent > maxV) maxV = rows[i].spent;
      if (rows[i].income > maxV) maxV = rows[i].income;
    }
    if (maxV <= 0) maxV = 1;
    maxV = maxV * 1.08;
    var plotW = width - padL - padR, plotH = height - padT - padB;
    function y(v) { return padT + plotH - (v / maxV) * plotH; }
    var out = '<svg class="chart-svg bars" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Pengeluaran per bulan selama enam bulan">';
    // Garis grid + label sumbu.
    var steps = 4;
    for (var g = 0; g <= steps; g++) {
      var gv = (maxV / 1.08) * g / steps;
      var gy = y(gv);
      out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (width - padR) + '" y2="' + gy.toFixed(1) + '" class="grid-line"/>' +
        '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="axis-label">' +
        window.DK.formatShort(gv) + '</text>';
    }
    // Garis pemasukan: label di kiri agar tidak menabrak nilai batang Nov.
    var iy = y(rows[0].income);
    out += '<line x1="' + padL + '" y1="' + iy.toFixed(1) + '" x2="' + (width - padR) + '" y2="' + iy.toFixed(1) + '" class="income-line"/>' +
      '<text x="' + (padL + 4) + '" y="' + (iy - 5).toFixed(1) + '" text-anchor="start" class="income-label">Pemasukan ' +
      window.DK.formatShort(rows[0].income) + '</text>';
    // Batang.
    var slot = plotW / rows.length;
    var barW = Math.min(56, slot * 0.58);
    for (var b = 0; b < rows.length; b++) {
      var bx = padL + slot * b + (slot - barW) / 2;
      var by = y(rows[b].spent);
      var bh = Math.max(2, padT + plotH - by);
      var over = rows[b].spent > rows[b].income;
      out += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) +
        '" rx="5" class="' + (over ? "bar-over" : "bar-ok") + '">' +
        '<title>' + esc(rows[b].label) + ': ' + esc(window.DK.formatIDR(rows[b].spent)) + '</title></rect>' +
        '<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (by - 6).toFixed(1) + '" text-anchor="middle" class="bar-value">' +
        window.DK.formatShort(rows[b].spent) + '</text>' +
        '<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle" class="axis-label">' +
        esc(rows[b].label) + '</text>';
    }
    out += "</svg>";
    return out;
  }

  window.DKCharts = { donutSVG: donutSVG, barsSVG: barsSVG };
})();
