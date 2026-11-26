"use strict";
/* DompetKeluarga — views.js
   Tampilan lima halaman. Setiap fungsi mengembalikan string HTML
   untuk satu halaman; main.js yang menaruhnya ke halaman dan
   memasang semua tombol serta formulir. Angka selalu dihitung
   dari state, bukan ditulis mati. */

function summaryCards(summary) {
  var saved = summary.byCat.tabungan || 0;
  return '<section class="cards" aria-label="Ringkasan bulan ini">' +
    '<article class="card card-income"><p class="card-label">Pemasukan</p>' +
    '<p class="card-value">' + fmtIDR(summary.income) + '</p>' +
    '<p class="card-sub">Gaji + usaha sampingan · ' + escHtml(summary.label) + "</p></article>" +
    '<article class="card card-spent"><p class="card-label">Pengeluaran</p>' +
    '<p class="card-value">' + fmtIDR(summary.spent) + '</p>' +
    '<p class="card-sub">' + summary.count + " transaksi · " + fmtPct(summary.income > 0 ? (summary.spent / summary.income) * 100 : 0) + " dari pemasukan</p></article>" +
    '<article class="card card-left"><p class="card-label">Sisa Uang</p>' +
    '<p class="card-value">' + fmtIDR(summary.remaining) + '</p>' +
    '<p class="card-sub">' + (summary.remaining >= 0 ? "Masih di bawah pemasukan — bagus." : "Pengeluaran melewati pemasukan!") + "</p></article>" +
    '<article class="card card-save"><p class="card-label">Ditabung bulan ini</p>' +
    '<p class="card-value">' + fmtIDR(saved) + '</p>' +
    '<p class="card-sub">' + fmtPct(summary.income > 0 ? (saved / summary.income) * 100 : 0) + " dari pemasukan · target 20%</p></article>" +
    "</section>";
}

function overWarningHtml(overList) {
  if (!overList.length) {
    return '<div class="alert alert-ok" role="status"><strong>Aman:</strong> semua kategori masih di dalam anggaran bulan ini.</div>';
  }
  var items = "";
  for (var i = 0; i < overList.length; i++) {
    var o = overList[i];
    items += "<li><strong>" + escHtml(o.cat.name) + "</strong> lewat " + fmtIDR(o.over) +
      " — realisasi " + fmtIDR(o.spent) + " dari batas " + fmtIDR(o.limit) + ".</li>";
  }
  return '<div class="alert alert-over" role="alert"><strong>Peringatan anggaran!</strong> ' +
    overList.length + " kategori melewati batas:" + "<ul>" + items + "</ul>" +
    '<p class="alert-tip">Kurangi belanja kategori itu minggu ini, atau naikkan batasnya di halaman <a href="#/anggaran">Anggaran</a>.</p></div>';
}

function latestTxHtml(list, n) {
  var rows = "";
  var count = Math.min(n, list.length);
  for (var i = 0; i < count; i++) {
    var t = list[i];
    var c = categoryById(t.cat);
    rows += '<li class="tx-mini"><span class="dot" style="background:' + (c ? c.color : "#64748b") + '"></span>' +
      '<span class="tx-mini-desc">' + escHtml(t.desc) + '<small>' + fmtDate(t.date) + " · " + escHtml(c ? c.name : t.cat) + "</small></span>" +
      '<span class="tx-mini-amt">' + fmtIDR(t.amount) + "</span></li>";
  }
  return '<ul class="tx-list">' + rows + "</ul>";
}

function quickAddHtml() {
  var opts = "";
  for (var i = 0; i < CATEGORIES.length; i++) {
    opts += '<option value="' + CATEGORIES[i].id + '">' + escHtml(CATEGORIES[i].name) + "</option>";
  }
  return '<form id="quick-add" class="quick-add" aria-label="Tambah pengeluaran cepat">' +
    '<div class="field"><label for="qf-desc">Keterangan</label>' +
    '<input id="qf-desc" name="desc" type="text" placeholder="cth: Belanja sayur pasar" required maxlength="80"></div>' +
    '<div class="field"><label for="qf-amount">Jumlah (Rp)</label>' +
    '<input id="qf-amount" name="amount" type="number" min="0" step="500" placeholder="50000" required></div>' +
    '<div class="field"><label for="qf-cat">Kategori</label><select id="qf-cat" name="cat">' + opts + "</select></div>" +
    '<div class="field"><label for="qf-date">Tanggal</label>' +
    '<input id="qf-date" name="date" type="date" value="2026-11-26" min="2026-10-01" max="2026-11-30" required></div>' +
    '<button class="btn btn-primary" type="submit">+ Catat Pengeluaran</button>' +
    '<p class="form-note" id="quick-add-note">Tersimpan di perangkat ini. Anggaran dan grafik langsung ikut berubah.</p>' +
    "</form>";
}

function renderDashboard(state) {
  var summary = monthSummary(state, FAMILY.monthKey);
  var over = overBudgetCats(state, FAMILY.monthKey);
  var budgetRows = "";
  var sorted = CATEGORIES.slice().sort(function (a, b) {
    return (summary.byCat[b.id] || 0) - (summary.byCat[a.id] || 0);
  });
  for (var i = 0; i < sorted.length; i++) {
    var c = sorted[i];
    var spent = summary.byCat[c.id] || 0;
    var limit = state.budgets[c.id];
    var pct = limit > 0 ? (spent / limit) * 100 : 0;
    var flag = pct > 100 ? ' <span class="flag flag-over">LEWAT ' + fmtIDR(spent - limit) + "</span>" : pct > 85 ? ' <span class="flag flag-warn">Hampir habis</span>' : "";
    budgetRows += '<li class="budget-row"><div class="budget-head"><span class="budget-name"><span class="dot" style="background:' + c.color + '"></span>' + escHtml(c.name) + flag + "</span></div>" + budgetBar(spent, limit) + "</li>";
  }
  return '<h1>Dashboard — ' + escHtml(FAMILY.name) + "</h1>" +
    '<p class="lede">Uang keluarga bulan ' + escHtml(summary.label) + " di Jakarta: pemasukan " + fmtIDR(summary.income) +
    ", anggaran " + fmtIDR(sumBudgets(state)) + ", sudah terpakai " + fmtIDR(summary.spent) + ".</p>" +
    summaryCards(summary) +
    overWarningHtml(over) +
    '<div class="grid-2">' +
    '<section class="panel"><h2>Ke mana uang pergi?</h2>' + donutChart(summary.byCat, summary.spent) + "</section>" +
    '<section class="panel"><h2>Anggaran per kategori</h2><ul class="budget-list">' + budgetRows + '</ul><p class="panel-link"><a href="#/anggaran">Ubah batas anggaran &rarr;</a></p></section>' +
    "</div>" +
    '<div class="grid-2">' +
    '<section class="panel"><h2>Transaksi terbaru</h2>' + latestTxHtml(summary.list, 5) + '<p class="panel-link"><a href="#/transaksi">Lihat semua transaksi &rarr;</a></p></section>' +
    '<section class="panel"><h2>Tambah Cepat</h2><p class="panel-sub">Catat pengeluaran baru tanpa pindah halaman.</p>' + quickAddHtml() + "</section>" +
    "</div>";
}

function sumBudgets(state) {
  var sum = 0;
  for (var k in state.budgets) sum += state.budgets[k];
  return sum;
}

function filterTransactions(state, ui) {
  var list = transactionsInMonth(state, ui.txMonth);
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var t = list[i];
    if (ui.txCat !== "semua" && t.cat !== ui.txCat) continue;
    if (ui.txQuery) {
      var q = ui.txQuery.toLowerCase();
      var hay = (t.desc + " " + (categoryById(t.cat) ? categoryById(t.cat).name : "") + " " + t.date).toLowerCase();
      if (hay.indexOf(q) === -1) continue;
    }
    out.push(t);
  }
  return out;
}

function renderTransactions(state, ui) {
  var monthOpts = "";
  var months = [["2026-11", "November 2026"], ["2026-10", "Oktober 2026"]];
  for (var m = 0; m < months.length; m++) {
    monthOpts += '<option value="' + months[m][0] + '"' + (ui.txMonth === months[m][0] ? " selected" : "") + ">" + months[m][1] + "</option>";
  }
  var catOpts = '<option value="semua"' + (ui.txCat === "semua" ? " selected" : "") + ">Semua kategori</option>";
  for (var i = 0; i < CATEGORIES.length; i++) {
    catOpts += '<option value="' + CATEGORIES[i].id + '"' + (ui.txCat === CATEGORIES[i].id ? " selected" : "") + ">" + escHtml(CATEGORIES[i].name) + "</option>";
  }
  var list = filterTransactions(state, ui);
  var total = sumAmounts(list);
  var rows = "";
  for (var j = 0; j < list.length; j++) {
    var t = list[j];
    var c = categoryById(t.cat);
    rows += '<tr><td>' + fmtDate(t.date) + "</td>" +
      "<td>" + escHtml(t.desc) + "</td>" +
      '<td><span class="chip"><span class="dot" style="background:' + (c ? c.color : "#64748b") + '"></span>' + escHtml(c ? c.name : t.cat) + "</span></td>" +
      '<td class="num">' + fmtIDR(t.amount) + "</td>" +
      '<td class="actions"><button class="btn btn-small" type="button" data-edit="' + t.id + '">Ubah</button> ' +
      '<button class="btn btn-small btn-danger" type="button" data-delete="' + t.id + '">Hapus</button></td></tr>';
  }
  if (!rows) rows = '<tr><td colspan="5" class="empty">Tidak ada transaksi yang cocok dengan filter. Coba ubah bulan, kategori, atau kata kunci.</td></tr>';
  var editPanel = "";
  if (ui.editingId) {
    var et = null;
    for (var e = 0; e < state.transactions.length; e++) {
      if (state.transactions[e].id === ui.editingId) et = state.transactions[e];
    }
    if (et) {
      var eOpts = "";
      for (var k = 0; k < CATEGORIES.length; k++) {
        eOpts += '<option value="' + CATEGORIES[k].id + '"' + (et.cat === CATEGORIES[k].id ? " selected" : "") + ">" + escHtml(CATEGORIES[k].name) + "</option>";
      }
      editPanel = '<section class="panel edit-panel" id="edit-panel"><h2>Ubah transaksi</h2>' +
        '<form id="edit-form" class="form-grid">' +
        '<div class="field"><label for="ef-desc">Keterangan</label><input id="ef-desc" type="text" value="' + escHtml(et.desc) + '" required maxlength="80"></div>' +
        '<div class="field"><label for="ef-amount">Jumlah (Rp)</label><input id="ef-amount" type="number" min="0" step="500" value="' + et.amount + '" required></div>' +
        '<div class="field"><label for="ef-cat">Kategori</label><select id="ef-cat">' + eOpts + "</select></div>" +
        '<div class="field"><label for="ef-date">Tanggal</label><input id="ef-date" type="date" value="' + et.date + '" min="2026-10-01" max="2026-11-30" required></div>' +
        '<button class="btn btn-primary" type="submit">Simpan Perubahan</button> ' +
        '<button class="btn" type="button" id="edit-cancel">Batal</button></form></section>';
    }
  }
  var addOpts = "";
  for (var a = 0; a < CATEGORIES.length; a++) {
    addOpts += '<option value="' + CATEGORIES[a].id + '">' + escHtml(CATEGORIES[a].name) + "</option>";
  }
  return "<h1>Transaksi</h1>" +
    '<p class="lede">Semua pemasukan dan pengeluaran keluarga. Tambah, ubah, atau hapus — total di bawah tabel langsung ikut berubah dan tersimpan di perangkat ini.</p>' +
    '<section class="panel"><h2>Tambah transaksi baru</h2>' +
    '<form id="tx-add" class="form-grid" aria-label="Tambah transaksi">' +
    '<div class="field"><label for="tf-desc">Keterangan</label><input id="tf-desc" type="text" placeholder="cth: Belanja sayur pasar" required maxlength="80"></div>' +
    '<div class="field"><label for="tf-amount">Jumlah (Rp)</label><input id="tf-amount" type="number" min="0" step="500" placeholder="50000" required></div>' +
    '<div class="field"><label for="tf-cat">Kategori</label><select id="tf-cat">' + addOpts + "</select></div>" +
    '<div class="field"><label for="tf-date">Tanggal</label><input id="tf-date" type="date" value="' + (ui.txMonth === "2026-10" ? "2026-10-15" : "2026-11-26") + '" min="2026-10-01" max="2026-11-30" required></div>' +
    '<button class="btn btn-primary" type="submit">+ Tambah Transaksi</button>' +
    '<p class="form-note" id="tx-add-note"></p></form></section>' +
    editPanel +
    '<section class="panel"><h2>Daftar transaksi</h2>' +
    '<div class="filters" role="search">' +
    '<div class="field"><label for="f-month">Bulan</label><select id="f-month">' + monthOpts + "</select></div>" +
    '<div class="field"><label for="f-cat">Kategori</label><select id="f-cat">' + catOpts + "</select></div>" +
    '<div class="field field-grow"><label for="f-q">Cari keterangan</label><input id="f-q" type="search" placeholder="cth: bensin, pasar, SPP…" value="' + escHtml(ui.txQuery) + '"></div>' +
    '<button class="btn" type="button" id="f-reset">Reset filter</button></div>' +
    '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead>' +
    "<tbody>" + rows + "</tbody>" +
    '<tfoot><tr><td colspan="3">Total ' + list.length + ' transaksi</td><td class="num" id="tx-total">' + fmtIDR(total) + "</td><td></td></tr></tfoot>" +
    "</table></div></section>";
}

function renderBudget(state) {
  var summary = monthSummary(state, FAMILY.monthKey);
  var over = overBudgetCats(state, FAMILY.monthKey);
  var totalLimit = sumBudgets(state);
  var rows = "";
  for (var i = 0; i < CATEGORIES.length; i++) {
    var c = CATEGORIES[i];
    var spent = summary.byCat[c.id] || 0;
    var limit = state.budgets[c.id];
    var pct = limit > 0 ? (spent / limit) * 100 : 0;
    var status = pct > 100 ? '<span class="flag flag-over">LEWAT ' + fmtIDR(spent - limit) + "</span>" : pct > 85 ? '<span class="flag flag-warn">Hampir habis</span>' : '<span class="flag flag-ok">Aman</span>';
    rows += '<article class="budget-card panel"><div class="budget-card-head"><span class="dot" style="background:' + c.color + '"></span>' +
      "<div><h3>" + escHtml(c.name) + "</h3><p>" + escHtml(c.note) + "</p></div>" + status + "</div>" +
      budgetBar(spent, limit) +
      '<div class="field budget-edit"><label for="bg-' + c.id + '">Batas anggaran (Rp)</label>' +
      '<input id="bg-' + c.id + '" type="number" min="0" step="50000" value="' + limit + '" data-budget="' + c.id + '"></div></article>';
  }
  return "<h1>Anggaran</h1>" +
    '<p class="lede">Atur batas belanja tiap kategori untuk ' + escHtml(summary.label) + ". Total batas saat ini " + fmtIDR(totalLimit) +
    " dari pemasukan " + fmtIDR(summary.income) + " — sisanya " + fmtIDR(summary.income - totalLimit) + " tidak dianggarkan.</p>" +
    overWarningHtml(over) +
    '<div class="budget-actions"><button class="btn btn-primary" type="button" id="budget-save">Simpan Anggaran</button> ' +
    '<button class="btn" type="button" id="budget-reset">Kembalikan ke awal</button> ' +
    '<span class="form-note" id="budget-note"></span></div>' +
    '<div class="budget-grid">' + rows + "</div>";
}

function renderReport(state) {
  var series = monthlySeries(state);
  var oct = monthSummary(state, "2026-10");
  var nov = monthSummary(state, "2026-11");
  var rows = "";
  var sorted = CATEGORIES.slice().sort(function (a, b) {
    return (nov.byCat[b.id] || 0) - (nov.byCat[a.id] || 0);
  });
  for (var i = 0; i < sorted.length; i++) {
    var c = sorted[i];
    var o = oct.byCat[c.id] || 0;
    var n = nov.byCat[c.id] || 0;
    var diff = n - o;
    var diffPct = o > 0 ? (diff / o) * 100 : (n > 0 ? 100 : 0);
    var sign = diff > 0 ? "+" : "";
    var cls = diff > 0 ? "up" : diff < 0 ? "down" : "";
    rows += "<tr><td>" + escHtml(c.name) + '</td><td class="num">' + fmtIDR(o) + '</td><td class="num">' + fmtIDR(n) + '</td><td class="num ' + cls + '">' + sign + fmtIDR(diff) + " (" + sign + fmtPct(diffPct) + ")</td></tr>";
  }
  var insights = buildInsights(state, oct, nov);
  var items = "";
  for (var j = 0; j < insights.length; j++) items += "<li>" + insights[j] + "</li>";
  return "<h1>Laporan</h1>" +
    '<p class="lede">Perbandingan belanja keluarga dari bulan ke bulan. Semua angka di halaman ini dihitung langsung dari transaksi yang tercatat — ubah transaksi, laporan ikut berubah.</p>' +
    '<section class="panel"><h2>Pengeluaran 6 bulan terakhir</h2>' +
    '<p class="chart-legend"><span class="income-swatch" aria-hidden="true"></span> Garis putus-putus = pemasukan bulanan ' + fmtIDR(FAMILY.income) + "</p>" +
    barChart(series, FAMILY.income) +
    '<p class="chart-note">Garis putus-putus adalah pemasukan bulanan ' + fmtIDR(FAMILY.income) + ". November adalah bulan belanja tertinggi setengah tahun ini.</p></section>" +
    '<section class="panel"><h2>Oktober &rarr; November 2026 per kategori</h2>' +
    '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Kategori</th><th class="num">Oktober</th><th class="num">November</th><th class="num">Selisih</th></tr></thead>' +
    "<tbody>" + rows + "</tbody>" +
    '<tfoot><tr><td>Total</td><td class="num">' + fmtIDR(oct.spent) + '</td><td class="num">' + fmtIDR(nov.spent) + '</td><td class="num">' + (nov.spent >= oct.spent ? "+" : "") + fmtIDR(nov.spent - oct.spent) + " (" + (nov.spent >= oct.spent ? "+" : "") + fmtPct(oct.spent > 0 ? ((nov.spent - oct.spent) / oct.spent) * 100 : 0) + ")</td></tr></tfoot>" +
    "</table></div></section>" +
    '<section class="panel"><h2>5 hal yang perlu diketahui</h2><ol class="insights">' + items + "</ol></section>";
}

function buildInsights(state, oct, nov) {
  var out = [];
  var over = overBudgetCats(state, "2026-11");
  if (over.length) {
    var o = over[0];
    out.push("<strong>" + escHtml(o.cat.name) + " melewati anggaran " + fmtIDR(o.over) + ".</strong> Realisasi " + fmtIDR(o.spent) +
      " dari batas " + fmtIDR(o.limit) + " (" + fmtPct((o.spent / o.limit) * 100) + "). Belanja pasar minggu depan sebaiknya dipangkas atau batasnya dinaikkan di halaman Anggaran.");
  } else {
    out.push("<strong>Semua kategori aman.</strong> Tidak ada kategori yang melewati anggaran bulan ini.");
  }
  var diff = nov.spent - oct.spent;
  var diffPct = oct.spent > 0 ? (diff / oct.spent) * 100 : 0;
  out.push("<strong>Belanja naik " + fmtIDR(diff) + " (" + (diff >= 0 ? "+" : "") + fmtPct(diffPct) + ") dibanding Oktober.</strong> " +
    "Dari " + fmtIDR(oct.spent) + " menjadi " + fmtIDR(nov.spent) + ". Kenaikan terbesar ada di belanja harian dan tagihan listrik.");
  var topCat = null;
  var topVal = 0;
  for (var i = 0; i < CATEGORIES.length; i++) {
    var v = nov.byCat[CATEGORIES[i].id] || 0;
    if (v > topVal) { topVal = v; topCat = CATEGORIES[i]; }
  }
  out.push("<strong>" + escHtml(topCat.name) + " adalah pos terbesar: " + fmtIDR(topVal) + " (" + fmtPct(nov.spent > 0 ? (topVal / nov.spent) * 100 : 0) + " dari total).</strong> " +
    "Pos ini paling menentukan apakah anggaran bulanan tercapai.");
  out.push("<strong>Sisa uang bulan ini " + fmtIDR(nov.remaining) + ".</strong> Dari pemasukan " + fmtIDR(nov.income) +
    " setelah belanja " + fmtIDR(nov.spent) + ". Sisa ini bisa langsung dipindah ke Dana Darurat supaya tidak ikut terbelanja.");
  var saved = nov.byCat.tabungan || 0;
  var savedPct = nov.income > 0 ? (saved / nov.income) * 100 : 0;
  var targetSave = Math.round(nov.income * 0.2);
  out.push("<strong>Tabungan baru " + fmtPct(savedPct) + " dari pemasukan.</strong> Target keluarga adalah 20% (" + fmtIDR(targetSave) +
    "), jadi masih kurang " + fmtIDR(Math.max(targetSave - saved, 0)) + " bulan ini. Lihat halaman Rencana &amp; Tabungan untuk mengejarnya.");
  return out;
}

function renderPlans(state, ui) {
  var nov = monthSummary(state, "2026-11");
  var cards = "";
  for (var i = 0; i < state.goals.length; i++) {
    var g = state.goals[i];
    var left = Math.max(g.target - g.saved, 0);
    cards += '<article class="panel goal-card"><div class="goal-head"><span class="dot" style="background:' + g.color + '"></span>' +
      "<div><h3>" + escHtml(g.name) + "</h3><p>" + escHtml(g.desc) + "</p></div></div>" +
      goalBar(g.saved, g.target, g.color) +
      '<p class="goal-left">' + (left > 0 ? "Kurang " + fmtIDR(left) + " lagi." : "Target tercapai!") + "</p>" +
      '<div class="deposit-row"><label for="dep-' + g.id + '">Setor (Rp)</label>' +
      '<input id="dep-' + g.id + '" type="number" min="0" step="50000" placeholder="100000" data-deposit="' + g.id + '">' +
      '<button class="btn btn-primary" type="button" data-deposit-btn="' + g.id + '">Setor</button></div></article>';
  }
  var months = ui.emergencyMonths || 6;
  var fund = nov.spent * months;
  var btns = "";
  var choices = [3, 6, 12];
  for (var m = 0; m < choices.length; m++) {
    btns += '<button class="btn' + (months === choices[m] ? " btn-primary" : "") + '" type="button" data-emergency="' + choices[m] + '">' + choices[m] + " bulan</button> ";
  }
  var needsCats = ["belanja", "transport", "tagihan", "kesehatan", "pendidikan"];
  var wantsCats = ["makan", "hiburan", "lainnya"];
  var needs = 0;
  var wants = 0;
  for (var n = 0; n < needsCats.length; n++) needs += nov.byCat[needsCats[n]] || 0;
  for (var w = 0; w < wantsCats.length; w++) wants += nov.byCat[wantsCats[w]] || 0;
  var saved = nov.byCat.tabungan || 0;
  var income = nov.income;
  return "<h1>Rencana &amp; Tabungan</h1>" +
    '<p class="lede">Tiga target tabungan keluarga, kalkulator dana darurat, dan perbandingan aturan 50/30/20 dengan kenyataan bulan ' + escHtml(nov.label) + ".</p>" +
    '<section><h2>Target tabungan</h2><div class="goal-grid">' + cards + "</div></section>" +
    '<div class="grid-2">' +
    '<section class="panel"><h2>Kalkulator dana darurat</h2>' +
    '<p class="panel-sub">Dana darurat ideal = pengeluaran bulanan &times; jumlah bulan. Pengeluaran bulan ini ' + fmtIDR(nov.spent) + ".</p>" +
    '<div class="btn-row" role="group" aria-label="Pilih jangka dana darurat">' + btns + "</div>" +
    '<p class="emergency-result" id="emergency-result">Dana darurat ' + months + " bulan: <strong>" + fmtIDR(fund) + "</strong></p>" +
    '<p class="panel-sub">Dana darurat yang sudah terkumpul ' + fmtIDR(state.goals[0].saved) + " dari target " + fmtIDR(state.goals[0].target) +
    " — kurang " + fmtIDR(Math.max(state.goals[0].target - state.goals[0].saved, 0)) + ". Setor lewat kartu Dana Darurat di atas.</p></section>" +
    '<section class="panel"><h2>Aturan 50/30/20 vs kenyataan</h2>' +
    '<p class="panel-sub">Dari pemasukan ' + fmtIDR(income) + ": 50% kebutuhan, 30% keinginan, 20% tabungan.</p>" +
    splitCompareRow("Kebutuhan", 50, income > 0 ? (needs / income) * 100 : 0, Math.round(income * 0.5), needs, "#2e7d5b") +
    splitCompareRow("Keinginan", 30, income > 0 ? (wants / income) * 100 : 0, Math.round(income * 0.3), wants, "#d97706") +
    splitCompareRow("Tabungan", 20, income > 0 ? (saved / income) * 100 : 0, Math.round(income * 0.2), saved, "#0f766e") +
    '<p class="panel-sub">Kebutuhan bulan ini ' + fmtPct(income > 0 ? (needs / income) * 100 : 0) + " — di atas target 50%, terutama karena belanja harian dan tagihan. " +
    "Sisa " + fmtIDR(nov.remaining) + " yang belum terbelanja bisa menutup kekurangan tabungan.</p></section>" +
    "</div>";
}
