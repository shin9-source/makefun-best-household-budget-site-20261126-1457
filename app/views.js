// DompetKeluarga — views.js
// Renderer lima halaman. Setiap fungsi menerima state + bulan aktif
// dan mengembalikan HTML; pengikatan event dilakukan di main.js.

(function () {
  "use strict";

  var DK = window.DK;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 100);
  }

  function progressBar(percent, over) {
    var p = Math.max(0, Math.min(100, percent));
    return '<div class="bar-track"><div class="bar-fill' + (over ? " over" : "") +
      '" style="width:' + p + '%"></div></div>';
  }

  function dateLabel(iso) {
    var parts = String(iso).split("-");
    var months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    var m = parseInt(parts[1], 10);
    return parseInt(parts[2], 10) + " " + (months[m - 1] || "") + " " + parts[0];
  }

  function defaultNewDate(monthId) {
    return monthId === "2026-10" ? "2026-10-31" : "2026-11-27";
  }

  // ---------- Dashboard ----------

  function renderDashboard(state, month) {
    var income = DK.totalIncome();
    var spent = DK.monthSpent(state, month);
    var left = income - spent;
    var byCat = DK.spentByCategory(state, month);
    var saved = byCat.tabungan + byCat.darurat;
    var overCats = [];
    for (var i = 0; i < DK.CATEGORIES.length; i++) {
      var c = DK.CATEGORIES[i];
      if (byCat[c.id] > state.budgets[c.id]) {
        overCats.push({ cat: c, spent: byCat[c.id], over: byCat[c.id] - state.budgets[c.id] });
      }
    }

    var parts = DK.CATEGORIES.map(function (c) {
      return { label: c.name, value: byCat[c.id], color: c.color };
    });

    var legend = DK.CATEGORIES.map(function (c) {
      var v = byCat[c.id];
      return '<li><span class="dot" style="background:' + c.color + '"></span>' +
        '<span class="legend-name">' + esc(c.name) + '</span>' +
        '<span class="legend-val">' + DK.formatIDR(v) + '</span>' +
        '<span class="legend-pct">' + pct(v, spent) + '%</span></li>';
    }).join("");

    var bars = DK.CATEGORIES.map(function (c) {
      var v = byCat[c.id], b = state.budgets[c.id];
      var over = v > b;
      return '<div class="budget-row' + (over ? " is-over" : "") + '">' +
        '<div class="budget-head"><span>' + esc(c.name) + '</span>' +
        '<span>' + DK.formatIDR(v) + ' / ' + DK.formatIDR(b) + '</span></div>' +
        progressBar(pct(v, b), over) +
        (over ? '<p class="over-note">Lebih ' + DK.formatIDR(v - b) + ' dari anggaran</p>' : "") +
        '</div>';
    }).join("");

    var recent = DK.monthTransactions(state, month).slice(0, 5).map(function (t) {
      var c = DK.categoryById(t.cat);
      return '<li><span class="tx-date">' + dateLabel(t.date) + '</span>' +
        '<span class="tx-desc">' + esc(t.desc) + '</span>' +
        '<span class="tx-cat" style="background:' + c.color + '">' + esc(c.name) + '</span>' +
        '<span class="tx-amount">-' + DK.formatIDR(t.amount) + '</span></li>';
    }).join("");

    var catOptions = DK.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
    }).join("");

    var warning = "";
    if (overCats.length) {
      var w = overCats[0];
      warning = '<div class="alert" role="alert"><strong>Perhatian:</strong> ' + esc(w.cat.name) +
        ' sudah ' + DK.formatIDR(w.spent) + ', lebih ' + DK.formatIDR(w.over) +
        ' dari anggaran ' + DK.formatIDR(state.budgets[w.cat.id]) +
        '. Kurangi belanja sampai akhir bulan atau geser dari kategori lain.</div>';
    }

    return '' +
      '<section class="page-head"><div><h1>Dashboard</h1>' +
      '<p class="subtitle">Keluarga Prasetyo, Jakarta &middot; ' + esc(DK.monthLabel(month)) + '</p></div>' +
      '<p class="month-note">Pemasukan ' + DK.formatIDR(income) + ' &middot; Anggaran ' + DK.formatIDR(DK.totalBudget()) + '</p></section>' +
      warning +
      '<section class="cards">' +
      '<div class="card stat"><span class="stat-label">Pemasukan</span><strong>' + DK.formatIDR(income) + '</strong><span class="stat-sub">Gaji Ayah Rp 8.000.000 + Usaha Ibu Rp 4.500.000</span></div>' +
      '<div class="card stat"><span class="stat-label">Pengeluaran</span><strong>' + DK.formatIDR(spent) + '</strong><span class="stat-sub">' + pct(spent, income) + '% dari pemasukan bulan ini</span></div>' +
      '<div class="card stat"><span class="stat-label">Sisa</span><strong>' + DK.formatIDR(left) + '</strong><span class="stat-sub">Rencana awal: sisa Rp 500.000</span></div>' +
      '<div class="card stat"><span class="stat-label">Tabungan</span><strong>' + DK.formatIDR(saved) + '</strong><span class="stat-sub">Tabungan + dana darurat bulan ini</span></div>' +
      '</section>' +
      '<section class="grid-2">' +
      '<div class="card"><h2>Pengeluaran per kategori</h2>' +
      '<div class="donut-wrap">' + window.DKCharts.donutSVG(parts, 220, 34) +
      '<div class="donut-center"><span>Total</span><strong>' + DK.formatShort(spent) + '</strong></div></div>' +
      '<ul class="legend">' + legend + '</ul></div>' +
      '<div class="card"><h2>Anggaran bulan ini</h2>' + bars +
      '<p class="card-link"><a href="#/anggaran">Atur anggaran &rarr;</a></p></div>' +
      '</section>' +
      '<section class="grid-2">' +
      '<div class="card"><h2>Transaksi terbaru</h2><ul class="tx-list">' + recent + '</ul>' +
      '<p class="card-link"><a href="#/transaksi">Lihat semua transaksi &rarr;</a></p></div>' +
      '<div class="card"><h2>Tambah Cepat</h2>' +
      '<form id="quick-add" class="form-stack">' +
      '<label>Deskripsi<input name="desc" type="text" required maxlength="80" placeholder="cth. Pasar Minggu — sayur &amp; buah"></label>' +
      '<label>Jumlah (Rp)<input name="amount" type="number" min="0" step="500" required placeholder="150000"></label>' +
      '<label>Kategori<select name="cat">' + catOptions + '</select></label>' +
      '<label>Tanggal<input name="date" type="date" value="' + defaultNewDate(month) + '" required></label>' +
      '<button class="btn primary" type="submit">Simpan transaksi</button>' +
      '<p class="form-note">Tersimpan di perangkat ini dan langsung mengubah ringkasan serta grafik.</p>' +
      '</form></div>' +
      '</section>';
  }

  // ---------- Transaksi ----------

  function renderTransaksi(state, ui) {
    var month = ui.month;
    var all = DK.allTransactions(state);
    var filtered = all.filter(function (t) {
      if (ui.cat !== "all" && t.cat !== ui.cat) return false;
      if (ui.month !== "all" && DK.monthOf(t.date) !== ui.month) return false;
      if (ui.q) {
        var hay = (t.desc + " " + DK.categoryById(t.cat).name).toLowerCase();
        if (hay.indexOf(ui.q.toLowerCase()) === -1) return false;
      }
      return true;
    });
    var total = 0;
    for (var i = 0; i < filtered.length; i++) total += filtered[i].amount;

    var catOptions = '<option value="all">Semua kategori</option>' + DK.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '"' + (ui.cat === c.id ? " selected" : "") + '>' + esc(c.name) + '</option>';
    }).join("");
    var monthOptions = '<option value="all">Semua bulan</option>' + DK.MONTHS.map(function (m) {
      return '<option value="' + m.id + '"' + (ui.month === m.id ? " selected" : "") + '>' + esc(m.label) + '</option>';
    }).join("");

    var rows = filtered.map(function (t) {
      var c = DK.categoryById(t.cat);
      if (ui.editId === t.id) {
        return '<tr class="edit-row"><td colspan="5"><form class="edit-form" data-edit-form="' + t.id + '">' +
          '<input name="date" type="date" value="' + esc(t.date) + '" required>' +
          '<input name="desc" type="text" value="' + esc(t.desc) + '" required maxlength="80">' +
          '<select name="cat">' + DK.CATEGORIES.map(function (cc) {
            return '<option value="' + cc.id + '"' + (cc.id === t.cat ? " selected" : "") + '>' + esc(cc.name) + '</option>';
          }).join("") + '</select>' +
          '<input name="amount" type="number" min="0" step="500" value="' + t.amount + '" required>' +
          '<button class="btn small primary" type="submit">Simpan</button>' +
          '<button class="btn small" type="button" data-action="cancel-edit">Batal</button>' +
          '</form></td></tr>';
      }
      return '<tr><td>' + dateLabel(t.date) + '</td>' +
        '<td>' + esc(t.desc) + '</td>' +
        '<td><span class="tx-cat" style="background:' + c.color + '">' + esc(c.name) + '</span></td>' +
        '<td class="num">-' + DK.formatIDR(t.amount) + '</td>' +
        '<td class="row-actions"><button class="btn small" data-action="edit-tx" data-id="' + t.id + '">Ubah</button> ' +
        '<button class="btn small danger" data-action="del-tx" data-id="' + t.id + '">Hapus</button></td></tr>';
    }).join("");

    return '' +
      '<section class="page-head"><div><h1>Transaksi</h1>' +
      '<p class="subtitle">' + filtered.length + ' transaksi &middot; Total berjalan ' + DK.formatIDR(total) + '</p></div></section>' +
      '<section class="card"><form id="tx-filter" class="filters">' +
      '<label>Kategori<select name="cat">' + catOptions + '</select></label>' +
      '<label>Bulan<select name="month">' + monthOptions + '</select></label>' +
      '<label>Cari<input name="q" type="search" value="' + esc(ui.q) + '" placeholder="cth. pasar, PLN, bensin"></label>' +
      '</form></section>' +
      '<section class="card"><h2>Tambah transaksi</h2>' +
      '<form id="tx-add" class="form-inline">' +
      '<input name="date" type="date" value="' + defaultNewDate(month === "all" ? "2026-11" : month) + '" required>' +
      '<input name="desc" type="text" required maxlength="80" placeholder="Deskripsi">' +
      '<select name="cat">' + DK.CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
      }).join("") + '</select>' +
      '<input name="amount" type="number" min="0" step="500" required placeholder="Jumlah Rp">' +
      '<button class="btn primary" type="submit">Tambah</button></form></section>' +
      '<section class="card table-card"><table class="tx-table">' +
      '<thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th>Jumlah</th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="5" class="empty">Tidak ada transaksi yang cocok dengan filter.</td></tr>') + '</tbody>' +
      '<tfoot><tr><td colspan="3">Total yang tampil</td><td class="num">' + DK.formatIDR(total) + '</td><td></td></tr></tfoot>' +
      '</table></section>';
  }

  // ---------- Anggaran ----------

  function renderAnggaran(state, month) {
    var byCat = DK.spentByCategory(state, month);
    var rows = DK.CATEGORIES.map(function (c) {
      var v = byCat[c.id], b = state.budgets[c.id];
      var over = v > b;
      var remain = b - v;
      return '<div class="card budget-card' + (over ? " is-over" : "") + '">' +
        '<div class="budget-card-head"><span class="dot" style="background:' + c.color + '"></span>' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<span class="budget-pct">' + pct(v, b) + '%</span></div>' +
        progressBar(pct(v, b), over) +
        '<p class="budget-nums">Terpakai <strong>' + DK.formatIDR(v) + '</strong> dari ' + DK.formatIDR(b) + '</p>' +
        '<p class="' + (over ? "over-note" : "ok-note") + '">' +
        (over ? 'Lebih ' + DK.formatIDR(-remain) + ' — kurangi belanja atau naikkan anggaran.'
              : 'Sisa ' + DK.formatIDR(remain) + ' untuk bulan ini.') + '</p>' +
        '<form class="budget-form" data-budget-form="' + c.id + '">' +
        '<label>Anggaran baru (Rp)<input name="budget" type="number" min="0" step="10000" value="' + b + '" required></label>' +
        '<button class="btn small primary" type="submit">Simpan anggaran</button></form>' +
        '</div>';
    }).join("");

    var totalSpent = DK.monthSpent(state, month);
    var totalB = DK.totalBudget();
    return '' +
      '<section class="page-head"><div><h1>Anggaran</h1>' +
      '<p class="subtitle">' + esc(DK.monthLabel(month)) + ' &middot; Total anggaran ' + DK.formatIDR(totalB) +
      ' &middot; Terpakai ' + DK.formatIDR(totalSpent) + ' (' + pct(totalSpent, totalB) + '%)</p></div></section>' +
      '<div class="alert soft"><strong>Aturan rumah:</strong> total anggaran Rp 12.000.000 dari pemasukan Rp 12.500.000, ' +
      'menyisakan Rp 500.000 sebagai cadangan. Ubah angka di bawah ini, lalu tekan Simpan anggaran — grafik dan dashboard ikut berubah.</div>' +
      '<section class="grid-budget">' + rows + '</section>';
  }

  // ---------- Laporan ----------

  function renderLaporan(state) {
    var nowM = "2026-11", prevM = "2026-10";
    var nowCat = DK.spentByCategory(state, nowM);
    var prevCat = DK.spentByCategory(state, prevM);
    var nowTotal = DK.monthSpent(state, nowM);
    var prevTotal = DK.monthSpent(state, prevM);

    var bars = window.DKCharts.barsSVG(DK.MONTHLY_HISTORY.map(function (h) {
      return { label: h.label, spent: h.spent, income: h.income };
    }), 640, 260);

    var compRows = DK.CATEGORIES.map(function (c) {
      var n = nowCat[c.id], p = prevCat[c.id];
      var diff = n - p;
      var dpct = p ? Math.round((diff / p) * 100) : (n ? 100 : 0);
      var cls = diff > 0 ? "up" : (diff < 0 ? "down" : "same");
      var arrow = diff > 0 ? "▲" : (diff < 0 ? "▼" : "—");
      return '<tr><td><span class="dot" style="background:' + c.color + '"></span> ' + esc(c.name) + '</td>' +
        '<td class="num">' + DK.formatIDR(p) + '</td>' +
        '<td class="num">' + DK.formatIDR(n) + '</td>' +
        '<td class="num ' + cls + '">' + arrow + ' ' + DK.formatIDR(Math.abs(diff)) + ' (' + (diff > 0 ? "+" : diff < 0 ? "−" : "") + Math.abs(dpct) + '%)</td></tr>';
    }).join("");

    var totalDiff = nowTotal - prevTotal;
    var totalPct = Math.round((totalDiff / prevTotal) * 100);
    var foodDiff = nowCat.belanja - prevCat.belanja;
    var foodPct = Math.round((foodDiff / prevCat.belanja) * 100);
    var healthDiff = nowCat.kesehatan - prevCat.kesehatan;
    var healthPct = Math.round((healthDiff / prevCat.kesehatan) * 100);
    var transportDiff = nowCat.transport - prevCat.transport;
    var transportPct = Math.round((transportDiff / prevCat.transport) * 100);

    return '' +
      '<section class="page-head"><div><h1>Laporan</h1>' +
      '<p class="subtitle">November 2026 dibandingkan Oktober 2026 &middot; Total pengeluaran naik ' +
      DK.formatIDR(totalDiff) + ' (+' + totalPct + '%)</p></div></section>' +
      '<section class="card"><h2>Pengeluaran 6 bulan terakhir</h2>' + bars +
      '<p class="chart-note">Garis putus-putus: pemasukan bulanan Rp 12.500.000. November adalah bulan pengeluaran tertinggi dalam 6 bulan terakhir.</p></section>' +
      '<section class="card table-card"><h2>Per kategori: Oktober &rarr; November</h2>' +
      '<table class="tx-table"><thead><tr><th>Kategori</th><th>Oktober</th><th>November</th><th>Perubahan</th></tr></thead>' +
      '<tbody>' + compRows + '</tbody>' +
      '<tfoot><tr><td>Total</td><td class="num">' + DK.formatIDR(prevTotal) + '</td>' +
      '<td class="num">' + DK.formatIDR(nowTotal) + '</td>' +
      '<td class="num up">▲ ' + DK.formatIDR(totalDiff) + ' (+' + totalPct + '%)</td></tr></tfoot>' +
      '</table></section>' +
      '<section class="card"><h2>Yang perlu diperhatikan</h2><ul class="insights">' +
      '<li><strong>Belanja Harian naik ' + foodPct + '% (+' + DK.formatIDR(foodDiff) + ')</strong> dari Oktober, dan melewati anggaran Rp 2.800.000. ' +
      'Kenaikan terbesar dari belanja mingguan Pasar Minggu dan pembelian beras 10 kg di Tokopedia. Batasi belanja pasar ke dua kali seminggu sampai akhir bulan.</li>' +
      '<li><strong>Kesehatan naik ' + healthPct + '% (+' + DK.formatIDR(healthDiff) + ')</strong> karena periksa gigi anak Rp 125.000 dan pembelian vitamin di apotek. ' +
      'Ini pengeluaran sekali waktu, bukan kebiasaan baru — bulan depan diperkirakan kembali ke sekitar Rp 150.000–Rp 200.000.</li>' +
      '<li><strong>Transport naik ' + transportPct + '% (+' + DK.formatIDR(transportDiff) + ')</strong> karena servis motor Rp 270.000. ' +
      'Di luar servis, bensin dan ojek online stabil di sekitar Rp 780.000.</li>' +
      '<li><strong>Tabungan tetap jalan:</strong> setoran tabungan naik dari Rp 1.800.000 menjadi Rp 2.000.000 dan dana darurat tetap Rp 750.000, ' +
      'sehingga total yang disisihkan bulan ini Rp 2.750.000 (22% dari pemasukan).</li>' +
      '<li><strong>Sisa bulan ini Rp ' + DK.formatIDR(DK.totalIncome() - nowTotal) + '.</strong> ' +
      'Masih positif, tapi lebih kecil dari rencana Rp 500.000 karena Belanja Harian lewat anggaran. ' +
      'Kalau belanja ditekan Rp 150.000, sisa akhir bulan kembali ke rencana.</li>' +
      '</ul></section>';
  }

  // ---------- Rencana & Tabungan ----------

  function renderRencana(state, month) {
    var income = DK.totalIncome();
    var byCat = DK.spentByCategory(state, month);
    var need = 0, want = 0, save = 0;
    for (var i = 0; i < DK.CATEGORIES.length; i++) {
      var c = DK.CATEGORIES[i];
      if (c.kind === "need") need += byCat[c.id];
      else if (c.kind === "want") want += byCat[c.id];
      else save += byCat[c.id];
    }

    var goals = state.goals.map(function (g) {
      var p = pct(g.saved, g.target);
      var remain = g.target - g.saved;
      return '<div class="card goal-card">' +
        '<h3>' + esc(g.name) + '</h3><p class="goal-desc">' + esc(g.desc) + '</p>' +
        '<p class="goal-nums"><strong>' + DK.formatIDR(g.saved) + '</strong> dari ' + DK.formatIDR(g.target) + ' (' + p + '%)</p>' +
        progressBar(p, false) +
        '<p class="' + (remain <= 0 ? "ok-note" : "goal-remain") + '">' +
        (remain <= 0 ? "Target tercapai." : "Kurang " + DK.formatIDR(remain) + " lagi.") + '</p>' +
        '<form class="deposit-form" data-deposit-form="' + g.id + '">' +
        '<label>Setor (Rp)<input name="amount" type="number" min="1000" step="1000" value="100000" required></label>' +
        '<button class="btn small primary" type="submit">Setor</button></form>' +
        '</div>';
    }).join("");

    var monthlySpend = DK.monthSpent(state, month);
    var savedDarurat = 0;
    for (var j = 0; j < state.goals.length; j++) {
      if (state.goals[j].id === "g-darurat") savedDarurat = state.goals[j].saved;
    }

    return '' +
      '<section class="page-head"><div><h1>Rencana &amp; Tabungan</h1>' +
      '<p class="subtitle">Target keluarga dan aturan 50/30/20 untuk pemasukan ' + DK.formatIDR(income) + ' per bulan</p></div></section>' +
      '<section class="grid-3">' + goals + '</section>' +
      '<section class="grid-2">' +
      '<div class="card"><h2>Kalkulator dana darurat</h2>' +
      '<p class="card-text">Pengeluaran bulan ini (' + esc(DK.monthLabel(month)) + ') adalah <strong>' + DK.formatIDR(monthlySpend) + '</strong>, dihitung dari semua transaksi bulan ini.</p>' +
      '<form id="emergency-calc" class="form-stack">' +
      '<label>Berapa bulan pengeluaran yang disiapkan?' +
      '<select name="months"><option value="3">3 bulan — minimum</option>' +
      '<option value="6" selected>6 bulan — disarankan</option>' +
      '<option value="12">12 bulan — sangat aman</option></select></label>' +
      '<p class="calc-result" id="emergency-result"></p>' +
      '<p class="form-note">Dana darurat terkumpul sekarang ' + DK.formatIDR(savedDarurat) + '.</p>' +
      '</form></div>' +
      '<div class="card"><h2>Aturan 50/30/20</h2>' +
      '<p class="card-text">Dari pemasukan ' + DK.formatIDR(income) + ':</p>' +
      '<ul class="rule-list">' +
      '<li><strong>Kebutuhan 50% — ' + DK.formatIDR(6250000) + '</strong><span>Realisasi bulan ini ' + DK.formatIDR(need) + ' (' + pct(need, income) + '%)</span></li>' +
      '<li><strong>Keinginan 30% — ' + DK.formatIDR(3750000) + '</strong><span>Realisasi bulan ini ' + DK.formatIDR(want) + ' (' + pct(want, income) + '%)</span></li>' +
      '<li><strong>Tabungan 20% — ' + DK.formatIDR(2500000) + '</strong><span>Realisasi bulan ini ' + DK.formatIDR(save) + ' (' + pct(save, income) + '%)</span></li>' +
      '</ul>' +
      '<p class="card-text">Keluarga ini menabung ' + pct(save, income) + '% — di atas patokan 20%. ' +
      'Kebutuhan ' + pct(need, income) + '% melewati 50% karena cicilan motor dan SPP sekolah; ' +
      'keinginan hanya ' + pct(want, income) + '%, jauh di bawah 30%, sehingga masih ada ruang untuk kebutuhan.</p>' +
      '</div></section>';
  }

  window.DKViews = {
    renderDashboard: renderDashboard,
    renderTransaksi: renderTransaksi,
    renderAnggaran: renderAnggaran,
    renderLaporan: renderLaporan,
    renderRencana: renderRencana,
    esc: esc
  };
})();
