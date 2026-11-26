// DompetKeluarga — main.js
// Router hash + wiring event. Semua perubahan data tersimpan di
// localStorage lewat DK, lalu halaman dirender ulang.

(function () {
  "use strict";

  var DK = window.DK;
  var state = DK.loadState();
  var month = "2026-11";
  var ui = { cat: "all", month: "2026-11", q: "", editId: null };
  var app = document.getElementById("app");

  function route() {
    var hash = window.location.hash || "#/";
    var page = hash.replace(/^#\/?/, "").split("/")[0];
    var valid = ["", "transaksi", "anggaran", "laporan", "rencana"];
    if (valid.indexOf(page) === -1) page = "";
    return page;
  }

  function setNav(page) {
    var links = document.querySelectorAll(".nav-link");
    for (var i = 0; i < links.length; i++) {
      var target = links[i].getAttribute("href").replace(/^#\/?/, "").split("/")[0];
      if (target === page) links[i].classList.add("active");
      else links[i].classList.remove("active");
    }
  }

  function render() {
    var page = route();
    setNav(page);
    var html = "";
    if (page === "transaksi") html = window.DKViews.renderTransaksi(state, ui);
    else if (page === "anggaran") html = window.DKViews.renderAnggaran(state, month);
    else if (page === "laporan") html = window.DKViews.renderLaporan(state);
    else if (page === "rencana") html = window.DKViews.renderRencana(state, month);
    else html = window.DKViews.renderDashboard(state, month);
    app.innerHTML = html;
    syncMonthSelect();
    if (page === "rencana") updateEmergencyCalc();
  }

  function syncMonthSelect() {
    var sel = document.getElementById("month-select");
    if (sel) sel.value = month;
  }

  function monthName() { return DK.monthLabel(month); }

  // Kalkulator dana darurat: bulan x pengeluaran bulan berjalan.
  function updateEmergencyCalc() {
    var form = document.getElementById("emergency-calc");
    var out = document.getElementById("emergency-result");
    if (!form || !out) return;
    var months = parseInt(form.elements["months"].value, 10) || 6;
    var spend = DK.monthSpent(state, month);
    var target = spend * months;
    var saved = 0;
    for (var i = 0; i < state.goals.length; i++) {
      if (state.goals[i].id === "g-darurat") saved = state.goals[i].saved;
    }
    var gap = target - saved;
    out.innerHTML = "Target dana darurat " + months + " bulan: <strong>" + DK.formatIDR(target) + "</strong><br>" +
      (gap > 0
        ? "Terkumpul " + DK.formatIDR(saved) + " (" + Math.round((saved / target) * 100) + "%). Masih kurang " + DK.formatIDR(gap) + "."
        : "Terkumpul " + DK.formatIDR(saved) + " — target sudah tercapai.");
  }

  function readForm(form) {
    var data = {};
    var els = form.elements;
    for (var i = 0; i < els.length; i++) {
      if (els[i].name) data[els[i].name] = els[i].value;
    }
    return data;
  }

  function addTxFromForm(form) {
    var d = readForm(form);
    var amount = Math.round(Number(d.amount) || 0);
    if (!d.desc || !d.desc.trim() || amount <= 0 || !d.date) return false;
    if (DK.CATEGORIES.map(function (c) { return c.id; }).indexOf(d.cat) === -1) return false;
    DK.addTransaction(state, {
      date: d.date, desc: d.desc.trim(), cat: d.cat, amount: amount
    });
    return true;
  }

  // ---------- event ----------

  document.addEventListener("submit", function (ev) {
    var form = ev.target;
    ev.preventDefault();
    if (form.id === "quick-add" || form.id === "tx-add") {
      if (addTxFromForm(form)) {
        ui.editId = null;
        render();
        var note = document.createElement("p");
        note.className = "saved-note";
        note.textContent = "Transaksi tersimpan.";
        var head = app.querySelector(".page-head");
        if (head) head.appendChild(note);
      }
      return;
    }
    if (form.id === "emergency-calc") { updateEmergencyCalc(); return; }
    var editId = form.getAttribute("data-edit-form");
    if (editId) {
      var d = readForm(form);
      var amount = Math.round(Number(d.amount) || 0);
      if (d.desc && d.desc.trim() && amount > 0 && d.date) {
        DK.updateTransaction(state, editId, {
          date: d.date, desc: d.desc.trim(), cat: d.cat, amount: amount
        });
      }
      ui.editId = null;
      render();
      return;
    }
    var budgetCat = form.getAttribute("data-budget-form");
    if (budgetCat) {
      var b = readForm(form);
      var val = Math.round(Number(b.budget) || 0);
      if (val >= 0) {
        state.budgets[budgetCat] = val;
        DK.saveState(state);
      }
      render();
      return;
    }
    var goalId = form.getAttribute("data-deposit-form");
    if (goalId) {
      var g = readForm(form);
      var amt = Math.round(Number(g.amount) || 0);
      if (amt > 0) {
        for (var i = 0; i < state.goals.length; i++) {
          if (state.goals[i].id === goalId) state.goals[i].saved += amt;
        }
        DK.saveState(state);
      }
      render();
      return;
    }
  });

  document.addEventListener("click", function (ev) {
    var el = ev.target;
    while (el && el !== document) {
      var action = el.getAttribute ? el.getAttribute("data-action") : null;
      if (action) break;
      el = el.parentNode;
    }
    if (!el || el === document) return;
    var id = el.getAttribute("data-id");
    if (action === "del-tx") {
      DK.deleteTransaction(state, id);
      ui.editId = null;
      render();
    } else if (action === "edit-tx") {
      ui.editId = id;
      render();
    } else if (action === "cancel-edit") {
      ui.editId = null;
      render();
    }
  });

  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.id === "month-select") {
      month = el.value;
      ui.month = el.value;
      ui.editId = null;
      render();
      return;
    }
    if (el.form && el.form.id === "tx-filter") {
      ui.cat = el.form.elements["cat"].value;
      ui.month = el.form.elements["month"].value;
      ui.q = el.form.elements["q"].value;
      render();
      var q = document.querySelector('#tx-filter input[name="q"]');
      if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
      return;
    }
    if (el.form && el.form.id === "emergency-calc") {
      updateEmergencyCalc();
    }
  });

  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (el.form && el.form.id === "tx-filter" && el.name === "q") {
      ui.cat = el.form.elements["cat"].value;
      ui.month = el.form.elements["month"].value;
      ui.q = el.value;
      render();
      var q = document.querySelector('#tx-filter input[name="q"]');
      if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    }
  });

  window.addEventListener("hashchange", function () {
    ui.editId = null;
    render();
    window.scrollTo(0, 0);
  });

  render();
})();
