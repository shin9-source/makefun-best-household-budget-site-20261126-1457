"use strict";
/* DompetKeluarga — data.js
   Satu-satunya sumber data situs: keluarga, kategori + anggaran,
   transaksi contoh Oktober–November 2026, target tabungan, dan
   penyimpanan lokal. Tidak ada data yang diambil dari luar. */

var DK_STORAGE_KEY = "dompetkeluarga-v1";

var FAMILY = {
  name: "Keluarga Prasetyo",
  city: "Jakarta",
  members: "Ayah, Ibu, dan 2 anak",
  income: 12500000,
  monthLabel: "November 2026",
  monthKey: "2026-11"
};

var CATEGORIES = [
  { id: "belanja",    name: "Belanja Harian", budget: 2800000, color: "#2e7d5b", note: "Pasar, supermarket, kebutuhan dapur" },
  { id: "transport",  name: "Transport",      budget: 1500000, color: "#2563eb", note: "Bensin, tol, parkir, ojek" },
  { id: "tagihan",    name: "Tagihan",        budget: 2200000, color: "#7c3aed", note: "Listrik, air, internet, iuran" },
  { id: "makan",      name: "Makan di Luar",  budget: 1200000, color: "#d97706", note: "Resto, makan siang, jajan" },
  { id: "hiburan",    name: "Hiburan",        budget: 800000,  color: "#db2777", note: "Streaming, bioskop, rekreasi" },
  { id: "kesehatan",  name: "Kesehatan",      budget: 700000,  color: "#0891b2", note: "Dokter, apotek, vitamin" },
  { id: "pendidikan", name: "Pendidikan",     budget: 1500000, color: "#4d7c0f", note: "SPP, les, buku" },
  { id: "tabungan",   name: "Tabungan",       budget: 1000000, color: "#0f766e", note: "Setoran tabungan bulanan" },
  { id: "lainnya",    name: "Lainnya",        budget: 300000,  color: "#64748b", note: "Keperluan lain-lain" }
];

function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === id) return CATEGORIES[i];
  }
  return null;
}

function totalBudget() {
  var sum = 0;
  for (var i = 0; i < CATEGORIES.length; i++) sum += CATEGORIES[i].budget;
  return sum;
}

/* Riwayat pengeluaran bulanan Juni–September 2026 (bulan yang sudah lewat,
   dicatat dari pembukuan keluarga). Oktober dan November dihitung langsung
   dari daftar transaksi di bawah supaya angkanya selalu konsisten. */
var MONTHLY_HISTORY = [
  { key: "2026-06", label: "Jun 2026", total: 9850000 },
  { key: "2026-07", label: "Jul 2026", total: 10400000 },
  { key: "2026-08", label: "Agu 2026", total: 10150000 },
  { key: "2026-09", label: "Sep 2026", total: 10900000 }
];

var MONTH_LABELS = {
  "2026-06": "Juni 2026", "2026-07": "Juli 2026", "2026-08": "Agustus 2026",
  "2026-09": "September 2026", "2026-10": "Oktober 2026", "2026-11": "November 2026"
};

/* Transaksi contoh. Oktober: 16 transaksi, total Rp 10.230.000.
   November: 24 transaksi, total Rp 11.570.000. */
var SEED_TRANSACTIONS = [
  /* ---- Oktober 2026 (16 transaksi, Rp 10.230.000) ---- */
  { id: "okt-01", date: "2026-10-01", desc: "Setoran tabungan bulanan", cat: "tabungan", amount: 1000000 },
  { id: "okt-02", date: "2026-10-02", desc: "Belanja mingguan pasar", cat: "belanja", amount: 700000 },
  { id: "okt-03", date: "2026-10-03", desc: "SPP sekolah anak", cat: "pendidikan", amount: 1400000 },
  { id: "okt-04", date: "2026-10-05", desc: "Listrik PLN", cat: "tagihan", amount: 700000 },
  { id: "okt-05", date: "2026-10-06", desc: "Bensin mobil", cat: "transport", amount: 800000 },
  { id: "okt-06", date: "2026-10-08", desc: "Makan keluarga di resto", cat: "makan", amount: 500000 },
  { id: "okt-07", date: "2026-10-09", desc: "Belanja bulanan supermarket", cat: "belanja", amount: 650000 },
  { id: "okt-08", date: "2026-10-10", desc: "Air PDAM + internet", cat: "tagihan", amount: 550000 },
  { id: "okt-09", date: "2026-10-12", desc: "Apotek dan vitamin", cat: "kesehatan", amount: 390000 },
  { id: "okt-10", date: "2026-10-14", desc: "Langganan streaming + bioskop", cat: "hiburan", amount: 490000 },
  { id: "okt-11", date: "2026-10-16", desc: "Belanja mingguan pasar", cat: "belanja", amount: 600000 },
  { id: "okt-12", date: "2026-10-17", desc: "Iuran RT + keamanan lingkungan", cat: "tagihan", amount: 800000 },
  { id: "okt-13", date: "2026-10-20", desc: "Bensin + tol", cat: "transport", amount: 500000 },
  { id: "okt-14", date: "2026-10-21", desc: "Makan malam keluarga", cat: "makan", amount: 450000 },
  { id: "okt-15", date: "2026-10-23", desc: "Belanja mingguan pasar", cat: "belanja", amount: 650000 },
  { id: "okt-16", date: "2026-10-26", desc: "Pulsa darurat", cat: "lainnya", amount: 50000 },

  /* ---- November 2026 (24 transaksi, Rp 11.570.000) ---- */
  { id: "nov-01", date: "2026-11-01", desc: "Setoran tabungan bulanan", cat: "tabungan", amount: 1000000 },
  { id: "nov-02", date: "2026-11-02", desc: "Belanja mingguan Pasar Minggu", cat: "belanja", amount: 620000 },
  { id: "nov-03", date: "2026-11-04", desc: "SPP sekolah anak", cat: "pendidikan", amount: 1100000 },
  { id: "nov-04", date: "2026-11-05", desc: "Listrik PLN", cat: "tagihan", amount: 780000 },
  { id: "nov-05", date: "2026-11-05", desc: "Isi bensin mobil", cat: "transport", amount: 450000 },
  { id: "nov-06", date: "2026-11-06", desc: "Air PDAM", cat: "tagihan", amount: 210000 },
  { id: "nov-07", date: "2026-11-07", desc: "Belanja bulanan supermarket", cat: "belanja", amount: 850000 },
  { id: "nov-08", date: "2026-11-08", desc: "Makan keluarga di resto", cat: "makan", amount: 420000 },
  { id: "nov-09", date: "2026-11-09", desc: "Langganan streaming", cat: "hiburan", amount: 170000 },
  { id: "nov-10", date: "2026-11-10", desc: "Internet rumah", cat: "tagihan", amount: 560000 },
  { id: "nov-11", date: "2026-11-11", desc: "Apotek dan vitamin", cat: "kesehatan", amount: 230000 },
  { id: "nov-12", date: "2026-11-12", desc: "Tol + parkir", cat: "transport", amount: 320000 },
  { id: "nov-13", date: "2026-11-13", desc: "Belanja mingguan pasar", cat: "belanja", amount: 540000 },
  { id: "nov-14", date: "2026-11-14", desc: "Kado ulang tahun tetangga", cat: "lainnya", amount: 250000 },
  { id: "nov-15", date: "2026-11-15", desc: "Makan siang kantor dan jajan", cat: "makan", amount: 280000 },
  { id: "nov-16", date: "2026-11-16", desc: "Nonton bioskop keluarga", cat: "hiburan", amount: 450000 },
  { id: "nov-17", date: "2026-11-17", desc: "Iuran RT + keamanan lingkungan", cat: "tagihan", amount: 600000 },
  { id: "nov-18", date: "2026-11-18", desc: "Les matematika dan buku", cat: "pendidikan", amount: 350000 },
  { id: "nov-19", date: "2026-11-19", desc: "Bensin mobil", cat: "transport", amount: 380000 },
  { id: "nov-20", date: "2026-11-20", desc: "Belanja mingguan + daging", cat: "belanja", amount: 590000 },
  { id: "nov-21", date: "2026-11-21", desc: "Periksa dokter anak", cat: "kesehatan", amount: 450000 },
  { id: "nov-22", date: "2026-11-22", desc: "Makan malam keluarga", cat: "makan", amount: 350000 },
  { id: "nov-23", date: "2026-11-24", desc: "Ojek online", cat: "transport", amount: 270000 },
  { id: "nov-24", date: "2026-11-26", desc: "Belanja mingguan pasar", cat: "belanja", amount: 350000 }
];

/* Tiga target tabungan keluarga. */
var SEED_GOALS = [
  { id: "darurat", name: "Dana Darurat", desc: "Cadangan bila ada kebutuhan mendadak atau pemasukan berhenti.", target: 30000000, saved: 12500000, color: "#0f766e" },
  { id: "liburan", name: "Liburan Keluarga ke Bandung", desc: "Liburan akhir tahun: penginapan, makan, dan tiket wisata.", target: 8000000, saved: 3200000, color: "#2563eb" },
  { id: "motor", name: "DP Motor Baru", desc: "Uang muka motor untuk antar-jemput anak sekolah.", target: 15000000, saved: 6750000, color: "#d97706" }
];

/* ---- Status aplikasi (disimpan di localStorage) ---- */

function defaultBudgets() {
  var b = {};
  for (var i = 0; i < CATEGORIES.length; i++) b[CATEGORIES[i].id] = CATEGORIES[i].budget;
  return b;
}

function cloneSeed() {
  return {
    transactions: SEED_TRANSACTIONS.map(function (t) {
      return { id: t.id, date: t.date, desc: t.desc, cat: t.cat, amount: t.amount };
    }),
    budgets: defaultBudgets(),
    goals: SEED_GOALS.map(function (g) {
      return { id: g.id, name: g.name, desc: g.desc, target: g.target, saved: g.saved, color: g.color };
    })
  };
}

function loadState() {
  try {
    var raw = window.localStorage.getItem(DK_STORAGE_KEY);
    if (!raw) return cloneSeed();
    var data = JSON.parse(raw);
    if (!data || !data.transactions || !data.budgets || !data.goals) return cloneSeed();
    return data;
  } catch (e) {
    return cloneSeed();
  }
}

function saveState(state) {
  try {
    window.localStorage.setItem(DK_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    /* Penyimpanan penuh atau diblokir: situs tetap jalan untuk sesi ini. */
  }
}

function resetState() {
  try { window.localStorage.removeItem(DK_STORAGE_KEY); } catch (e) {}
  return cloneSeed();
}

/* ---- Hitung-hitungan ---- */

function monthKeyOf(dateStr) {
  return dateStr.slice(0, 7);
}

function transactionsInMonth(state, monthKey) {
  var out = [];
  for (var i = 0; i < state.transactions.length; i++) {
    if (monthKeyOf(state.transactions[i].date) === monthKey) out.push(state.transactions[i]);
  }
  out.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  return out;
}

function sumAmounts(list) {
  var sum = 0;
  for (var i = 0; i < list.length; i++) sum += list[i].amount;
  return sum;
}

function totalsByCategory(list) {
  var byCat = {};
  for (var i = 0; i < CATEGORIES.length; i++) byCat[CATEGORIES[i].id] = 0;
  for (var j = 0; j < list.length; j++) {
    if (byCat[list[j].cat] === undefined) byCat[list[j].cat] = 0;
    byCat[list[j].cat] += list[j].amount;
  }
  return byCat;
}

/* Ringkasan satu bulan: pemasukan tetap, pengeluaran dari transaksi. */
function monthSummary(state, monthKey) {
  var list = transactionsInMonth(state, monthKey);
  var spent = sumAmounts(list);
  return {
    monthKey: monthKey,
    label: MONTH_LABELS[monthKey] || monthKey,
    income: FAMILY.income,
    spent: spent,
    remaining: FAMILY.income - spent,
    count: list.length,
    byCat: totalsByCategory(list),
    list: list
  };
}

/* Deret 6 bulan untuk grafik: Jun–Sep dari riwayat, Okt–Nov dihitung live. */
function monthlySeries(state) {
  var series = MONTHLY_HISTORY.map(function (m) {
    return { key: m.key, label: m.label, total: m.total };
  });
  var oct = monthSummary(state, "2026-10");
  var nov = monthSummary(state, "2026-11");
  series.push({ key: "2026-10", label: "Okt 2026", total: oct.spent });
  series.push({ key: "2026-11", label: "Nov 2026", total: nov.spent });
  return series;
}

/* Kategori yang melewati anggaran pada satu bulan. */
function overBudgetCats(state, monthKey) {
  var summary = monthSummary(state, monthKey);
  var over = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    var c = CATEGORIES[i];
    var spent = summary.byCat[c.id] || 0;
    var limit = state.budgets[c.id];
    if (spent > limit) over.push({ cat: c, spent: spent, limit: limit, over: spent - limit });
  }
  return over;
}

function newTxId(state) {
  return "tx-" + Date.now().toString(36) + "-" + state.transactions.length;
}

/* ---- Format angka ---- */

function fmtIDR(n) {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

function fmtShort(n) {
  if (n >= 1000000) {
    var jt = n / 1000000;
    var txt = (Math.round(jt * 10) / 10).toString().replace(".", ",");
    return "Rp " + txt + " jt";
  }
  if (n >= 1000) return "Rp " + Math.round(n / 1000) + " rb";
  return "Rp " + Math.round(n);
}

function fmtPct(n) {
  return (Math.round(n * 10) / 10).toString().replace(".", ",") + "%";
}

function fmtDate(dateStr) {
  var parts = dateStr.split("-");
  var months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  var d = parseInt(parts[2], 10);
  var m = months[parseInt(parts[1], 10) - 1];
  return d + " " + m + " " + parts[0];
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
