// DompetKeluarga — data.js
// Seed data + store localStorage + format Rupiah + util bulan.
// Semua angka berasal dari data keluarga contoh di bawah; tidak ada
// angka yang dibuat saat jalan (tanpa Date.now / Math.random).

(function () {
  "use strict";

  var STORE_KEY = "dompetkeluarga-v1";

  // Kategori anggaran, lengkap dengan warna untuk grafik dan batas
  // bulanan November 2026. Total anggaran: Rp 12.000.000.
  var CATEGORIES = [
    { id: "belanja",    name: "Belanja Harian",   color: "#2e7d4f", kind: "need" },
    { id: "listrik",    name: "Listrik & Air",    color: "#0e7490", kind: "need" },
    { id: "transport",  name: "Transport",        color: "#b45309", kind: "need" },
    { id: "pendidikan", name: "Pendidikan Anak",  color: "#4d7c0f", kind: "need" },
    { id: "kesehatan",  name: "Kesehatan",        color: "#be185d", kind: "need" },
    { id: "cicilan",    name: "Cicilan Motor",    color: "#6d28d9", kind: "need" },
    { id: "hiburan",    name: "Hiburan & Jajan",  color: "#d97706", kind: "want" },
    { id: "tabungan",   name: "Tabungan",         color: "#1d4ed8", kind: "save" },
    { id: "darurat",    name: "Dana Darurat",     color: "#0f766e", kind: "save" },
    { id: "lain",       name: "Lain-lain",        color: "#78716c", kind: "need" }
  ];

  var BUDGETS = {
    belanja: 2800000, listrik: 850000, transport: 1200000,
    pendidikan: 1500000, kesehatan: 600000, cicilan: 1100000,
    hiburan: 700000, tabungan: 2000000, darurat: 750000, lain: 500000
  };

  // Pemasukan bulanan keluarga (tetap tiap bulan pada contoh ini).
  var INCOME = [
    { source: "Gaji Ayah", amount: 8000000 },
    { source: "Usaha Ibu", amount: 4500000 }
  ];

  var MONTHS = [
    { id: "2026-10", label: "Oktober 2026" },
    { id: "2026-11", label: "November 2026" }
  ];

  // Ringkasan pengeluaran 6 bulan terakhir (Juni–September adalah
  // ringkasan bulanan keluarga; Oktober–November sama dengan jumlah
  // transaksi di bawah). Pemasukan tiap bulan Rp 12.500.000.
  var MONTHLY_HISTORY = [
    { month: "2026-06", label: "Jun", spent: 10200000, income: 12500000 },
    { month: "2026-07", label: "Jul", spent: 10650000, income: 12500000 },
    { month: "2026-08", label: "Agu", spent: 10400000, income: 12500000 },
    { month: "2026-09", label: "Sep", spent: 11100000, income: 12500000 },
    { month: "2026-10", label: "Okt", spent: 10230000, income: 12500000 },
    { month: "2026-11", label: "Nov", spent: 11570000, income: 12500000 }
  ];

  // Target tabungan keluarga.
  var GOALS = [
    { id: "g-darurat", name: "Dana Darurat", desc: "Jaring pengaman keluarga untuk 3 bulan pengeluaran.", target: 30000000, saved: 18500000 },
    { id: "g-liburan", name: "Liburan Keluarga", desc: "Liburan akhir tahun ke Yogyakarta, 4 orang.", target: 8000000, saved: 3200000 },
    { id: "g-motor", name: "DP Motor Baru", desc: "Uang muka motor baru pengganti motor lama.", target: 5000000, saved: 1750000 }
  ];

  // Transaksi seed. Jumlah per kategori per bulan sudah dihitung agar
  // sama dengan ringkasan: November total Rp 11.570.000, Oktober
  // total Rp 10.230.000. Belanja Harian November Rp 2.950.000,
  // melewati anggarannya Rp 2.800.000.
  var SEED_TRANSACTIONS = [
    // ---- Oktober 2026 ----
    { id: "t001", date: "2026-10-03", desc: "Pasar Minggu — sayur, ayam & buah", cat: "belanja", amount: 640000 },
    { id: "t002", date: "2026-10-04", desc: "Token PLN", cat: "listrik", amount: 520000 },
    { id: "t003", date: "2026-10-05", desc: "Bensin Pertalite", cat: "transport", amount: 300000 },
    { id: "t004", date: "2026-10-06", desc: "BPJS Kesehatan", cat: "kesehatan", amount: 150000 },
    { id: "t005", date: "2026-10-10", desc: "Indomaret — susu, telur & dapur", cat: "belanja", amount: 580000 },
    { id: "t006", date: "2026-10-11", desc: "PDAM", cat: "listrik", amount: 300000 },
    { id: "t007", date: "2026-10-12", desc: "GoPay — ojek online", cat: "transport", amount: 240000 },
    { id: "t008", date: "2026-10-15", desc: "SPP sekolah anak", cat: "pendidikan", amount: 1200000 },
    { id: "t009", date: "2026-10-17", desc: "Pasar Minggu — belanja mingguan", cat: "belanja", amount: 720000 },
    { id: "t010", date: "2026-10-19", desc: "Bensin Pertalite", cat: "transport", amount: 300000 },
    { id: "t011", date: "2026-10-24", desc: "Alfamart — beras & kebutuhan dapur", cat: "belanja", amount: 700000 },
    { id: "t012", date: "2026-10-26", desc: "Cicilan motor", cat: "cicilan", amount: 1100000 },
    { id: "t013", date: "2026-10-27", desc: "Setoran tabungan", cat: "tabungan", amount: 1800000 },
    { id: "t014", date: "2026-10-28", desc: "Setoran dana darurat", cat: "darurat", amount: 750000 },
    { id: "t015", date: "2026-10-29", desc: "Nonton bioskop & jajan keluarga", cat: "hiburan", amount: 590000 },
    { id: "t016", date: "2026-10-30", desc: "Pulsa & paket data", cat: "lain", amount: 340000 },
    // ---- November 2026 ----
    { id: "t017", date: "2026-11-01", desc: "Setoran tabungan", cat: "tabungan", amount: 2000000 },
    { id: "t018", date: "2026-11-01", desc: "Setoran dana darurat", cat: "darurat", amount: 750000 },
    { id: "t019", date: "2026-11-01", desc: "SPP sekolah anak", cat: "pendidikan", amount: 1200000 },
    { id: "t020", date: "2026-11-02", desc: "Pasar Minggu — sayur, ayam & buah", cat: "belanja", amount: 500000 },
    { id: "t021", date: "2026-11-03", desc: "Token PLN", cat: "listrik", amount: 500000 },
    { id: "t022", date: "2026-11-04", desc: "Bensin Pertalite", cat: "transport", amount: 300000 },
    { id: "t023", date: "2026-11-05", desc: "Indomaret — susu, telur & dapur", cat: "belanja", amount: 420000 },
    { id: "t024", date: "2026-11-05", desc: "Cicilan motor", cat: "cicilan", amount: 1100000 },
    { id: "t025", date: "2026-11-06", desc: "BPJS Kesehatan", cat: "kesehatan", amount: 150000 },
    { id: "t026", date: "2026-11-08", desc: "Pasar Minggu — ikan & lauk", cat: "belanja", amount: 380000 },
    { id: "t027", date: "2026-11-08", desc: "Nonton bioskop keluarga", cat: "hiburan", amount: 240000 },
    { id: "t028", date: "2026-11-10", desc: "PDAM", cat: "listrik", amount: 280000 },
    { id: "t029", date: "2026-11-11", desc: "GoPay — ojek online", cat: "transport", amount: 180000 },
    { id: "t030", date: "2026-11-12", desc: "Tokopedia — beras 10 kg & minyak", cat: "belanja", amount: 610000 },
    { id: "t031", date: "2026-11-15", desc: "Jajan anak & kopi", cat: "hiburan", amount: 160000 },
    { id: "t032", date: "2026-11-16", desc: "Apotek — vitamin & obat", cat: "kesehatan", amount: 145000 },
    { id: "t033", date: "2026-11-18", desc: "Bensin Pertalite", cat: "transport", amount: 300000 },
    { id: "t034", date: "2026-11-19", desc: "Pasar Minggu — belanja mingguan", cat: "belanja", amount: 540000 },
    { id: "t035", date: "2026-11-20", desc: "Buku & les bahasa Inggris", cat: "pendidikan", amount: 300000 },
    { id: "t036", date: "2026-11-22", desc: "Langganan streaming & jajan", cat: "hiburan", amount: 240000 },
    { id: "t037", date: "2026-11-23", desc: "Periksa gigi anak", cat: "kesehatan", amount: 125000 },
    { id: "t038", date: "2026-11-24", desc: "Alfamart — kebutuhan dapur", cat: "belanja", amount: 500000 },
    { id: "t039", date: "2026-11-25", desc: "Servis motor & parkir", cat: "transport", amount: 270000 },
    { id: "t040", date: "2026-11-26", desc: "Pulsa, paket data & perbaikan kran", cat: "lain", amount: 380000 }
  ];

  // ---------- util ----------

  function formatIDR(n) {
    var v = Math.round(Number(n) || 0);
    var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (v < 0 ? "-Rp " : "Rp ") + s;
  }

  function formatShort(n) {
    var v = Number(n) || 0;
    if (v >= 1000000) return "Rp " + (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 1).replace(".", ",") + " jt";
    if (v >= 1000) return "Rp " + Math.round(v / 1000) + " rb";
    return formatIDR(v);
  }

  function monthOf(dateStr) { return String(dateStr).slice(0, 7); }

  function monthLabel(monthId) {
    for (var i = 0; i < MONTHS.length; i++) {
      if (MONTHS[i].id === monthId) return MONTHS[i].label;
    }
    return monthId;
  }

  function categoryById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return { id: id, name: id, color: "#78716c", kind: "need" };
  }

  function totalIncome() {
    var s = 0;
    for (var i = 0; i < INCOME.length; i++) s += INCOME[i].amount;
    return s;
  }

  function totalBudget() {
    var s = 0;
    for (var k in BUDGETS) s += BUDGETS[k];
    return s;
  }

  // ---------- store ----------

  function seedState() {
    return {
      transactions: SEED_TRANSACTIONS.slice(),
      budgets: Object.assign({}, BUDGETS),
      goals: GOALS.map(function (g) { return Object.assign({}, g); }),
      nextId: 100
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) {
        var fresh = seedState();
        saveState(fresh);
        return fresh;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) {
        var reseeded = seedState();
        saveState(reseeded);
        return reseeded;
      }
      if (!parsed.goals) parsed.goals = GOALS.map(function (g) { return Object.assign({}, g); });
      if (!parsed.nextId) parsed.nextId = 100;
      return parsed;
    } catch (e) {
      return seedState();
    }
  }

  function saveState(state) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function resetState() {
    var fresh = seedState();
    saveState(fresh);
    return fresh;
  }

  // ---------- hitung dari transaksi ----------

  function spentByCategory(state, monthId) {
    var out = {};
    for (var i = 0; i < CATEGORIES.length; i++) out[CATEGORIES[i].id] = 0;
    for (var j = 0; j < state.transactions.length; j++) {
      var t = state.transactions[j];
      if (monthOf(t.date) === monthId && out.hasOwnProperty(t.cat)) out[t.cat] += t.amount;
    }
    return out;
  }

  function monthSpent(state, monthId) {
    var byCat = spentByCategory(state, monthId);
    var s = 0;
    for (var k in byCat) s += byCat[k];
    return s;
  }

  function monthTransactions(state, monthId) {
    var list = [];
    for (var i = 0; i < state.transactions.length; i++) {
      if (monthOf(state.transactions[i].date) === monthId) list.push(state.transactions[i]);
    }
    list.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
    return list;
  }

  function allTransactions(state) {
    var list = state.transactions.slice();
    list.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
    return list;
  }

  function addTransaction(state, tx) {
    var id = "u" + String(state.nextId);
    state.nextId += 1;
    var created = {
      id: id, date: tx.date, desc: tx.desc, cat: tx.cat,
      amount: Math.max(0, Math.round(Number(tx.amount) || 0))
    };
    state.transactions.push(created);
    saveState(state);
    return created;
  }

  function updateTransaction(state, id, patch) {
    for (var i = 0; i < state.transactions.length; i++) {
      if (state.transactions[i].id === id) {
        if (patch.date) state.transactions[i].date = patch.date;
        if (patch.desc) state.transactions[i].desc = patch.desc;
        if (patch.cat) state.transactions[i].cat = patch.cat;
        if (patch.amount !== undefined) {
          state.transactions[i].amount = Math.max(0, Math.round(Number(patch.amount) || 0));
        }
        saveState(state);
        return state.transactions[i];
      }
    }
    return null;
  }

  function deleteTransaction(state, id) {
    for (var i = 0; i < state.transactions.length; i++) {
      if (state.transactions[i].id === id) {
        state.transactions.splice(i, 1);
        saveState(state);
        return true;
      }
    }
    return false;
  }

  window.DK = {
    CATEGORIES: CATEGORIES, BUDGETS: BUDGETS, INCOME: INCOME,
    MONTHS: MONTHS, MONTHLY_HISTORY: MONTHLY_HISTORY, GOALS: GOALS,
    formatIDR: formatIDR, formatShort: formatShort,
    monthOf: monthOf, monthLabel: monthLabel, categoryById: categoryById,
    totalIncome: totalIncome, totalBudget: totalBudget,
    loadState: loadState, saveState: saveState, resetState: resetState,
    spentByCategory: spentByCategory, monthSpent: monthSpent,
    monthTransactions: monthTransactions, allTransactions: allTransactions,
    addTransaction: addTransaction, updateTransaction: updateTransaction,
    deleteTransaction: deleteTransaction
  };
})();
