"use strict";
/* DompetKeluarga — main.js
   Titik masuk situs: memuat state, merender halaman sesuai hash,
   dan memasang semua kontrol (formulir, filter, tombol). Semua
   perubahan disimpan ke localStorage lewat data.js. */

var UI = {
  txMonth: "2026-11",
  txCat: "semua",
  txQuery: "",
  editingId: null,
  emergencyMonths: 6
};

var ROUTES = {
  dashboard: { render: renderDashboard, title: "Dashboard" },
  transaksi: { render: renderTransactions, title: "Transaksi" },
  anggaran: { render: renderBudget, title: "Anggaran" },
  laporan: { render: renderReport, title: "Laporan" },
  rencana: { render: renderPlans, title: "Rencana & Tabungan" }
};

var state = loadState();

function currentRoute() {
  var hash = window.location.hash || "#/dashboard";
  var name = hash.replace(/^#\//, "").split("?")[0].split("/")[0];
  if (!ROUTES[name]) name = "dashboard";
  return name;
}

function render() {
  var name = currentRoute();
  var view = document.getElementById("view");
  if (!view) return;
  var route = ROUTES[name];
  view.innerHTML = route.render(state, UI);
  var links = document.querySelectorAll(".nav-link");
  for (var i = 0; i < links.length; i++) {
    var on = links[i].getAttribute("href") === "#/" + name;
    if (on) links[i].setAttribute("aria-current", "page");
    else links[i].removeAttribute("aria-current");
  }
  document.title = "DompetKeluarga — " + route.title;
  bindPage(name);
  var main = document.getElementById("main");
  if (main) main.scrollTop = 0;
  window.scrollTo(0, 0);
}

function persist() {
  saveState(state);
}

function readAmount(input) {
  if (!input) return null;
  var v = parseInt(input.value, 10);
  if (isNaN(v) || v < 0) return null;
  return v;
}

function addTransaction(desc, amount, cat, date) {
  var t = { id: newTxId(state), date: date, desc: desc, cat: cat, amount: amount };
  state.transactions.push(t);
  persist();
  return t;
}

function bindPage(name) {
  var quick = document.getElementById("quick-add");
  if (quick) {
    quick.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var desc = document.getElementById("qf-desc").value.trim();
      var amount = readAmount(document.getElementById("qf-amount"));
      var cat = document.getElementById("qf-cat").value;
      var date = document.getElementById("qf-date").value;
      var note = document.getElementById("quick-add-note");
      if (!desc || amount === null || !date) {
        note.textContent = "Lengkapi keterangan, jumlah, dan tanggal dulu.";
        return;
      }
      addTransaction(desc, amount, cat, date);
      note.textContent = "Tersimpan: " + desc + " — " + fmtIDR(amount) + ".";
      render();
      var n2 = document.getElementById("quick-add-note");
      if (n2) n2.textContent = "Tersimpan: " + desc + " — " + fmtIDR(amount) + ".";
    });
  }

  var txAdd = document.getElementById("tx-add");
  if (txAdd) {
    txAdd.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var desc = document.getElementById("tf-desc").value.trim();
      var amount = readAmount(document.getElementById("tf-amount"));
      var cat = document.getElementById("tf-cat").value;
      var date = document.getElementById("tf-date").value;
      var note = document.getElementById("tx-add-note");
      if (!desc || amount === null || !date) {
        note.textContent = "Lengkapi keterangan, jumlah, dan tanggal dulu.";
        return;
      }
      addTransaction(desc, amount, cat, date);
      UI.txMonth = monthKeyOf(date);
      UI.editingId = null;
      render();
      var n2 = document.getElementById("tx-add-note");
      if (n2) n2.textContent = "Transaksi baru tersimpan: " + desc + " — " + fmtIDR(amount) + ".";
    });
  }

  var editForm = document.getElementById("edit-form");
  if (editForm) {
    editForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var id = UI.editingId;
      if (!id) return;
      var desc = document.getElementById("ef-desc").value.trim();
      var amount = readAmount(document.getElementById("ef-amount"));
      var cat = document.getElementById("ef-cat").value;
      var date = document.getElementById("ef-date").value;
      if (!desc || amount === null || !date) return;
      for (var i = 0; i < state.transactions.length; i++) {
        if (state.transactions[i].id === id) {
          state.transactions[i].desc = desc;
          state.transactions[i].amount = amount;
          state.transactions[i].cat = cat;
          state.transactions[i].date = date;
          break;
        }
      }
      persist();
      UI.editingId = null;
      UI.txMonth = monthKeyOf(date);
      render();
    });
    var cancel = document.getElementById("edit-cancel");
    if (cancel) {
      cancel.addEventListener("click", function () {
        UI.editingId = null;
        render();
      });
    }
  }

  var monthSel = document.getElementById("f-month");
  if (monthSel) {
    monthSel.addEventListener("change", function () {
      UI.txMonth = monthSel.value;
      UI.editingId = null;
      render();
    });
  }
  var catSel = document.getElementById("f-cat");
  if (catSel) {
    catSel.addEventListener("change", function () {
      UI.txCat = catSel.value;
      render();
    });
  }
  var q = document.getElementById("f-q");
  if (q) {
    q.addEventListener("input", function () {
      UI.txQuery = q.value;
      renderKeepFocus("f-q", q.value.length);
    });
  }
  var resetF = document.getElementById("f-reset");
  if (resetF) {
    resetF.addEventListener("click", function () {
      UI.txCat = "semua";
      UI.txQuery = "";
      UI.txMonth = "2026-11";
      UI.editingId = null;
      render();
    });
  }

  var saveBtn = document.getElementById("budget-save");
  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      var inputs = document.querySelectorAll("[data-budget]");
      for (var i = 0; i < inputs.length; i++) {
        var v = readAmount(inputs[i]);
        if (v !== null) state.budgets[inputs[i].getAttribute("data-budget")] = v;
      }
      persist();
      render();
      var note = document.getElementById("budget-note");
      if (note) note.textContent = "Anggaran tersimpan. Total batas sekarang " + fmtIDR(sumBudgets(state)) + ".";
    });
  }
  var resetB = document.getElementById("budget-reset");
  if (resetB) {
    resetB.addEventListener("click", function () {
      state.budgets = defaultBudgets();
      persist();
      render();
      var note = document.getElementById("budget-note");
      if (note) note.textContent = "Anggaran dikembalikan ke batas awal.";
    });
  }

  var depBtns = document.querySelectorAll("[data-deposit-btn]");
  for (var d = 0; d < depBtns.length; d++) {
    depBtns[d].addEventListener("click", function (ev) {
      var btn = ev.currentTarget;
      var gid = btn.getAttribute("data-deposit-btn");
      var input = document.getElementById("dep-" + gid);
      var v = readAmount(input);
      if (v === null || v <= 0) {
        if (input) input.focus();
        return;
      }
      for (var i = 0; i < state.goals.length; i++) {
        if (state.goals[i].id === gid) {
          state.goals[i].saved += v;
          break;
        }
      }
      persist();
      render();
    });
  }

  var emBtns = document.querySelectorAll("[data-emergency]");
  for (var e = 0; e < emBtns.length; e++) {
    emBtns[e].addEventListener("click", function (ev) {
      UI.emergencyMonths = parseInt(ev.currentTarget.getAttribute("data-emergency"), 10);
      render();
    });
  }

  var view = document.getElementById("view");
  if (view) {
    view.addEventListener("click", onViewClick);
  }
}

function renderKeepFocus(inputId, caret) {
  render();
  var el = document.getElementById(inputId);
  if (el) {
    el.focus();
    try {
      var pos = Math.min(caret, el.value.length);
      el.setSelectionRange(pos, pos);
    } catch (e) {}
  }
}

function onViewClick(ev) {
  var t = ev.target;
  while (t && t !== ev.currentTarget) {
    if (t.getAttribute) {
      var editId = t.getAttribute("data-edit");
      if (editId) {
        UI.editingId = editId;
        render();
        var panel = document.getElementById("edit-panel");
        if (panel) panel.scrollIntoView();
        return;
      }
      var delId = t.getAttribute("data-delete");
      if (delId) {
        var label = "";
        for (var i = 0; i < state.transactions.length; i++) {
          if (state.transactions[i].id === delId) label = state.transactions[i].desc;
        }
        if (window.confirm("Hapus transaksi “" + label + "”?")) {
          state.transactions = state.transactions.filter(function (x) { return x.id !== delId; });
          if (UI.editingId === delId) UI.editingId = null;
          persist();
          render();
        }
        return;
      }
    }
    t = t.parentNode;
  }
}

function bindShell() {
  var reset = document.getElementById("reset-data");
  if (reset) {
    reset.addEventListener("click", function () {
      if (window.confirm("Kembalikan semua data ke contoh awal Keluarga Prasetyo? Perubahanmu akan hilang.")) {
        state = resetState();
        UI.txMonth = "2026-11";
        UI.txCat = "semua";
        UI.txQuery = "";
        UI.editingId = null;
        UI.emergencyMonths = 6;
        render();
      }
    });
  }
  window.addEventListener("hashchange", render);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", function () {
    bindShell();
    render();
  });
} else {
  bindShell();
  render();
}
