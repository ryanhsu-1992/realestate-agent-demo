/* 買賣稅費試算：純前端計算，不上傳任何資料。
   稅率依財政部、內政部公開規定（查證至 2026 年）。實際應納以稅捐機關核定為準。 */
(function (root) {
  "use strict";

  var WAN = 10000;
  var DEED_RATE = 0.06;           // 契稅條例第 3、4 條：買賣契稅 6%（房屋）
  var STAMP_RATE = 0.001;         // 印花稅法第 7 條第 4 款：不動產契據 1‰
  var REG_RATE = 0.001;           // 土地法第 76 條：權利變更登記費 1‰
  var TITLE_FEE = 80;             // 書狀費每張 80 元
  var CGT_FEE_RATE = 0.03;        // 房地合一費用未提示：成交價 3%，上限 30 萬
  var CGT_FEE_CAP = 300000;
  var CGT_HOME_EXEMPT = 4000000;  // 自住優惠免稅額 400 萬
  var AGENT_CAP = 0.06;           // 仲介報酬雙方合計法定上限 6%
  var LINE_URL = "https://line.me/R/oaMessage/@652ddpuz/?text=";

  var HOLD_RATES = { "2": 0.45, "5": 0.35, "10": 0.2, "10+": 0.15 };
  var HOLD_LABELS = {
    "2": "持有 2 年以內，稅率 45%",
    "5": "持有超過 2 年、未逾 5 年，稅率 35%",
    "10": "持有超過 5 年、未逾 10 年，稅率 20%",
    "10+": "持有超過 10 年，稅率 15%"
  };
  // 土地增值稅一般用地速算（土地稅法第 33 條）：[第2級 a,b] [第3級 a,b] → a×漲價 - b×調整後原地價
  var LV_TABLE = {
    "20":  { 2: [0.3, 0.1],  3: [0.4, 0.3] },
    "30":  { 2: [0.28, 0.08], 3: [0.36, 0.24] },
    "40":  { 2: [0.27, 0.07], 3: [0.34, 0.21] },
    "40+": { 2: [0.26, 0.06], 3: [0.32, 0.18] }
  };

  function round(n) { return Math.round(n); }
  function floorFee(n) { return Math.floor(Math.max(0, n)); } // 登記費未滿 1 元不予計費

  function landValueTax(opts) {
    var value = +opts.value || 0;
    var prev = +opts.prev || 0;
    var cpi = (+opts.cpi || 0) / 100;
    if (cpi <= 0) cpi = 1;
    var improve = +opts.improve || 0;
    if (value <= 0 || prev < 0) return { ready: false };
    var base = prev * cpi;
    var gain = Math.max(0, value - base - improve);
    if (opts.selfUse) {
      return { ready: true, gain: gain, tax: round(gain * 0.1), ratio: base > 0 ? gain / base : 0, bracket: 0, label: "自用住宅用地稅率 10%" };
    }
    var years = LV_TABLE[opts.holdYears] ? opts.holdYears : "20";
    var ratio = base > 0 ? gain / base : (gain > 0 ? Infinity : 0);
    var tax, bracket, label;
    if (gain === 0) {
      tax = 0; bracket = 1; label = "無漲價，土地增值稅 0 元";
    } else if (ratio < 1) {
      tax = gain * 0.2; bracket = 1; label = "一般用地第 1 級，稅率 20%";
    } else if (ratio < 2) {
      var t2 = LV_TABLE[years][2];
      tax = gain * t2[0] - base * t2[1];
      bracket = 2; label = "一般用地第 2 級（漲價 1～2 倍）";
    } else {
      var t3 = LV_TABLE[years][3];
      tax = gain * t3[0] - base * t3[1];
      bracket = 3; label = "一般用地第 3 級（漲價 2 倍以上）";
    }
    return { ready: true, gain: gain, tax: round(Math.max(0, tax)), ratio: ratio, bracket: bracket, label: label, base: base };
  }

  function houseLandTax(opts) {
    var price = +opts.price || 0;
    var cost = +opts.cost || 0;
    if (price <= 0) return { ready: false };
    if (!opts.isNew) {
      return { ready: true, oldSystem: true, tax: 0, income: 0, taxable: 0, rate: 0, fees: 0, feeNote: "" };
    }
    var entered = opts.fee == null || opts.fee === "" || isNaN(+opts.fee);
    var fees, feeNote;
    if (entered) {
      fees = Math.min(price * CGT_FEE_RATE, CGT_FEE_CAP);
      feeNote = "費用未填，先依規定按成交價 3% 推計（上限 30 萬元）";
    } else {
      fees = Math.max(0, +opts.fee);
      feeNote = "依您填寫的可舉證費用計算，請保留單據";
    }
    var landGain = Math.max(0, +opts.landGain || 0);
    var income = price - cost - fees - landGain;
    if (income < 0) income = 0; // 所得為負時當次無應納，損失得依規定於後三年減除（本試算不列）
    if (opts.selfUse) {
      var taxable = Math.max(0, income - CGT_HOME_EXEMPT);
      return { ready: true, fees: round(fees), feeNote: feeNote, landGain: landGain, income: round(income), taxable: round(taxable), rate: 0.1, tax: round(taxable * 0.1), label: "自住優惠：課稅所得 400 萬元以內免稅，超過部分 10%" };
    }
    var hold = opts.hold || "10";
    var rate = (opts.involuntary && (hold === "2" || hold === "5")) ? 0.2 : (HOLD_RATES[hold] || 0.2);
    var label = (opts.involuntary && (hold === "2" || hold === "5"))
      ? "非自願因素出售且持有 5 年以下，稅率 20%"
      : (HOLD_LABELS[hold] || HOLD_LABELS["10"]);
    return { ready: true, fees: round(fees), feeNote: feeNote, landGain: landGain, income: round(income), taxable: round(income), rate: rate, tax: round(income * rate), label: label };
  }

  function buyerTaxes(opts) {
    var house = +opts.houseValue || 0;
    var landAnnounce = +opts.landAnnounce || 0;
    var landDeclare = +opts.landDeclare || 0;
    var titles = Math.max(0, Math.floor(+opts.titles || 0));
    var deed = house > 0 ? { ready: true, tax: round(house * DEED_RATE) } : { ready: false, tax: 0 };
    var stampBase = house + landAnnounce;
    var stamp = stampBase > 0 ? { ready: true, tax: round(stampBase * STAMP_RATE), base: stampBase } : { ready: false, tax: 0 };
    var bReg = house > 0 ? floorFee(house * REG_RATE) : 0;
    var lReg = landDeclare > 0 ? floorFee(landDeclare * REG_RATE) : 0;
    var title = titles > 0 ? titles * TITLE_FEE : 0;
    var regReady = house > 0 || landDeclare > 0 || titles > 0;
    return {
      deed: deed,
      stamp: stamp,
      reg: { ready: regReady, building: bReg, land: lReg, title: title, tax: bReg + lReg + title }
    };
  }

  function agentFee(price, ratePct) {
    var rate = (+ratePct || 0) / 100;
    var fee = round((+price || 0) * rate);
    return { rate: rate, fee: fee, overCap: rate > AGENT_CAP + 1e-12 };
  }

  function prorateAnnual(annual, start, end, close) {
    // close inclusive for seller; buyer starts the next day
    if (!(annual > 0) || !start || !end || !close) return { ready: false };
    var s = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    var e = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
    var c = Date.UTC(close.getFullYear(), close.getMonth(), close.getDate());
    if (c < s) c = s;
    if (c > e) c = e;
    var days = Math.round((e - s) / 86400000) + 1;
    var sellerDays = Math.round((c - s) / 86400000) + 1;
    var buyerDays = days - sellerDays;
    return {
      ready: true,
      days: days,
      sellerDays: sellerDays,
      buyerDays: buyerDays,
      seller: round(annual * sellerDays / days),
      buyer: round(annual * buyerDays / days)
    };
  }

  function houseTaxPeriod(close) {
    var y = close.getFullYear(), m = close.getMonth();
    var startY = m >= 6 ? y : y - 1; // July=6
    return { start: new Date(startY, 6, 1), end: new Date(startY + 1, 5, 30) };
  }
  function landTaxPeriod(close) {
    var y = close.getFullYear();
    return { start: new Date(y, 0, 1), end: new Date(y, 11, 31) };
  }

  function formatMoney(n) {
    n = round(+n || 0);
    var sign = n < 0 ? "−" : "";
    n = Math.abs(n);
    if (n === 0) return "0 元";
    var yuan = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    if (n >= WAN) {
      var w = n / WAN;
      var wTxt = (Math.abs(w - round(w)) < 1e-6) ? String(round(w)) : w.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
      wTxt = wTxt.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      if (n % WAN === 0) return sign + wTxt + " 萬元";
      if (n >= 100000) return sign + yuan + " 元（" + wTxt + " 萬）";
    }
    return sign + yuan + " 元";
  }

  function computeAll(input) {
    var price = +input.price || 0;
    var warnings = [];
    var land = (input.landValue > 0 && input.landPrev >= 0 && input.landValue)
      ? landValueTax({
          value: input.landValue,
          prev: input.landPrev,
          cpi: input.cpi,
          improve: input.improve,
          holdYears: input.landHold,
          selfUse: input.landSelfUse
        })
      : { ready: false };

    var cgt = houseLandTax({
      isNew: input.isNew,
      price: price,
      cost: input.cost,
      fee: input.cgtFee,
      landGain: land.ready ? land.gain : 0,
      hold: input.hold,
      selfUse: input.selfUse,
      involuntary: input.involuntary
    });

    var buyer = buyerTaxes({
      houseValue: input.houseValue,
      landAnnounce: input.landValue || 0,
      landDeclare: input.landDeclare,
      titles: input.titles
    });

    var sellAgent = agentFee(price, input.sellAgentPct);
    var buyAgent = agentFee(price, input.buyAgentPct);
    if (sellAgent.overCap) warnings.push("賣方仲介費率超過成交價 6%，已超過法定合計上限，請再確認。");
    if (buyAgent.overCap) warnings.push("買方仲介費率超過成交價 6%，已超過法定合計上限，請再確認。");
    if (!sellAgent.overCap && !buyAgent.overCap && sellAgent.rate + buyAgent.rate > AGENT_CAP + 1e-12) {
      warnings.push("買賣雙方仲介費率合計超過成交價 6%（法定上限是合計、不是單一方固定 4% 或 2%），請再確認。");
    }

    var sellNotary = input.sellNotary == null || input.sellNotary === "" || isNaN(+input.sellNotary) ? null : Math.max(0, +input.sellNotary);
    var buyNotary = input.buyNotary == null || input.buyNotary === "" || isNaN(+input.buyNotary) ? null : Math.max(0, +input.buyNotary);

    var close = input.closeDate || null;
    var housePr = { ready: false }, landPr = { ready: false };
    if (close && (input.houseTaxAnnual > 0 || input.landTaxAnnual > 0)) {
      if (input.houseTaxAnnual > 0) {
        var hp = houseTaxPeriod(close);
        housePr = prorateAnnual(input.houseTaxAnnual, hp.start, hp.end, close);
        housePr.periodStart = hp.start;
        housePr.periodEnd = hp.end;
      }
      if (input.landTaxAnnual > 0) {
        var lp = landTaxPeriod(close);
        landPr = prorateAnnual(input.landTaxAnnual, lp.start, lp.end, close);
        landPr.periodStart = lp.start;
        landPr.periodEnd = lp.end;
      }
    }

    function sum(nums) {
      var t = 0, any = false;
      nums.forEach(function (n) { if (n != null && !isNaN(n)) { t += n; any = true; } });
      return any ? t : null;
    }

    var sellerItems = [];
    if (land.ready) sellerItems.push({ key: "lv", name: "土地增值稅", amount: land.tax, note: land.label, side: "seller" });
    if (cgt.ready && input.isNew) sellerItems.push({ key: "cgt", name: "房地合一稅", amount: cgt.tax, note: cgt.label, side: "seller" });
    if (price > 0 && input.sellAgentPct != null && input.sellAgentPct !== "") {
      sellerItems.push({ key: "sAgent", name: "仲介服務費", amount: sellAgent.fee, note: "以成交價 × " + trimNum(input.sellAgentPct) + "% 估算，可議價", side: "seller" });
    }
    if (sellNotary != null) sellerItems.push({ key: "sNotary", name: "代書費", amount: sellNotary, note: "依您填寫的金額，實際依與地政士的約定", side: "seller" });
    if (housePr.ready) sellerItems.push({ key: "sHouseTax", name: "房屋稅（交屋日前按日分攤）", amount: housePr.seller, note: "常見依契約按日分攤，不是稅法強制分配", side: "seller" });
    if (landPr.ready) sellerItems.push({ key: "sLandTax", name: "地價稅（交屋日前按日分攤）", amount: landPr.seller, note: "常見依契約按日分攤，不是稅法強制分配", side: "seller" });

    var buyerItems = [];
    if (buyer.deed.ready) buyerItems.push({ key: "deed", name: "契稅", amount: buyer.deed.tax, note: "房屋評定現值 × 6%，通常由買方申報繳納", side: "buyer" });
    if (buyer.stamp.ready) buyerItems.push({ key: "stamp", name: "印花稅（契據）", amount: buyer.stamp.tax, note: "以房屋評定現值加土地公告現值估算公契金額 × 0.1%，由誰負擔依雙方約定", side: "buyer" });
    if (buyer.reg.ready) {
      var rNote = [];
      if (input.houseValue > 0) rNote.push("建物按核定契價（此處用評定現值）0.1%");
      if (input.landDeclare > 0) rNote.push("土地按申報地價 0.1%");
      if (input.titles > 0) rNote.push("書狀費每張 80 元");
      buyerItems.push({ key: "reg", name: "登記規費", amount: buyer.reg.tax, note: rNote.join("、"), side: "buyer" });
    }
    if (price > 0 && input.buyAgentPct != null && input.buyAgentPct !== "") {
      buyerItems.push({ key: "bAgent", name: "仲介服務費", amount: buyAgent.fee, note: "以成交價 × " + trimNum(input.buyAgentPct) + "% 估算，可議價", side: "buyer" });
    }
    if (buyNotary != null) buyerItems.push({ key: "bNotary", name: "代書費", amount: buyNotary, note: "依您填寫的金額，實際依與地政士的約定", side: "buyer" });
    if (housePr.ready) buyerItems.push({ key: "bHouseTax", name: "房屋稅（交屋日次日起按日分攤）", amount: housePr.buyer, note: "常見依契約按日分攤，不是稅法強制分配", side: "buyer" });
    if (landPr.ready) buyerItems.push({ key: "bLandTax", name: "地價稅（交屋日次日起按日分攤）", amount: landPr.buyer, note: "常見依契約按日分攤，不是稅法強制分配", side: "buyer" });

    return {
      price: price,
      land: land,
      cgt: cgt,
      buyer: buyer,
      sellAgent: sellAgent,
      buyAgent: buyAgent,
      sellerItems: sellerItems,
      buyerItems: buyerItems,
      sellerTotal: sum(sellerItems.map(function (x) { return x.amount; })),
      buyerTotal: sum(buyerItems.map(function (x) { return x.amount; })),
      warnings: warnings,
      housePr: housePr,
      landPr: landPr,
      missingLand: !land.ready,
      missingCost: input.isNew && !(input.cost > 0)
    };
  }

  function trimNum(v) {
    var s = String(+v);
    return s;
  }

  /* ---------- DOM ---------- */
  function $(sel, el) { return (el || document).querySelector(sel); }
  function parseNum(raw) {
    if (raw == null) return NaN;
    var s = String(raw).trim().replace(/,/g, "").replace(/／/g, "/").replace(/\s/g, "");
    if (!s) return NaN;
    s = s.replace(/元$/g, "");
    var wan = /萬$/.test(s);
    if (wan) s = s.replace(/萬$/, "");
    if (!s || !isFinite(+s)) return NaN;
    var n = +s;
    return wan ? n * WAN : n;
  }
  function wanToYuan(raw) {
    if (raw == null) return NaN;
    var s = String(raw).trim();
    if (!s) return NaN;
    if (/萬/.test(s) || /元$/.test(s)) return parseNum(s);
    var n = parseNum(s);
    if (isNaN(n)) return NaN;
    return n * WAN;
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
  function checked(id) { var el = document.getElementById(id); return !!(el && el.checked); }

  function readInput() {
    var closeRaw = val("txc-close");
    var closeDate = closeRaw ? new Date(closeRaw + "T00:00:00") : null;
    if (closeDate && isNaN(closeDate.getTime())) closeDate = null;
    var feeRaw = val("txc-cgt-fee");
    var sellNotaryRaw = val("txc-sell-notary");
    var buyNotaryRaw = val("txc-buy-notary");
    return {
      price: wanToYuan(val("txc-price")),
      isNew: $("input[name='txc-regime']:checked") ? $("input[name='txc-regime']:checked").value === "new" : true,
      cost: wanToYuan(val("txc-cost")),
      cgtFee: feeRaw.trim() === "" ? "" : wanToYuan(feeRaw),
      hold: val("txc-hold") || "10",
      selfUse: checked("txc-self"),
      involuntary: checked("txc-involuntary"),
      landValue: wanToYuan(val("txc-land-now")),
      landPrev: wanToYuan(val("txc-land-prev")),
      cpi: parseNum(val("txc-cpi")),
      improve: wanToYuan(val("txc-improve")) || 0,
      landHold: val("txc-land-hold") || "20",
      landSelfUse: checked("txc-land-self"),
      houseValue: wanToYuan(val("txc-house-value")),
      landDeclare: wanToYuan(val("txc-land-declare")),
      titles: parseNum(val("txc-titles")),
      sellAgentPct: val("txc-sell-agent").trim() === "" ? "" : parseNum(val("txc-sell-agent")),
      buyAgentPct: val("txc-buy-agent").trim() === "" ? "" : parseNum(val("txc-buy-agent")),
      sellNotary: sellNotaryRaw.trim() === "" ? "" : parseNum(sellNotaryRaw),
      buyNotary: buyNotaryRaw.trim() === "" ? "" : parseNum(buyNotaryRaw),
      houseTaxAnnual: parseNum(val("txc-house-tax")),
      landTaxAnnual: parseNum(val("txc-land-tax")),
      closeDate: closeDate
    };
  }

  function setRole(role) {
    var rootEl = $("#tax-calc");
    if (!rootEl) return;
    rootEl.setAttribute("data-role", role);
    var tabs = rootEl.querySelectorAll("[data-txc-role]");
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-txc-role") === role;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    rootEl.querySelectorAll("[data-txc-pane]").forEach(function (p) {
      p.hidden = p.getAttribute("data-txc-pane") !== role;
    });
    render();
  }

  function fieldError(id, msg) {
    var field = document.getElementById(id);
    if (!field) return;
    var wrap = field.closest(".field") || field.parentElement;
    if (wrap) wrap.classList.toggle("is-invalid", !!msg);
    var err = document.getElementById(id + "-err");
    if (err) err.textContent = msg || "";
    field.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function validate(input) {
    var ok = true;
    fieldError("txc-price", "");
    fieldError("txc-sell-agent", "");
    fieldError("txc-buy-agent", "");
    fieldError("txc-cpi", "");
    if (String(val("txc-price") || "").trim() !== "" && !(input.price > 0)) {
      fieldError("txc-price", "請填寫成交總價，且必須大於 0。");
      ok = false;
    }
    if (input.sellAgentPct !== "" && (isNaN(input.sellAgentPct) || input.sellAgentPct < 0)) {
      fieldError("txc-sell-agent", "請填 0 以上的費率。");
      ok = false;
    }
    if (input.buyAgentPct !== "" && (isNaN(input.buyAgentPct) || input.buyAgentPct < 0)) {
      fieldError("txc-buy-agent", "請填 0 以上的費率。");
      ok = false;
    }
    if (val("txc-cpi").trim() !== "" && (isNaN(input.cpi) || input.cpi <= 0)) {
      fieldError("txc-cpi", "物價指數請填大於 0 的數字，一般是 100 或以上。");
      ok = false;
    }
    return ok;
  }

  function itemRow(it) {
    return '<li class="txc__row"><div><span class="txc__name">' + escapeHtml(it.name) + '</span>' +
      (it.note ? '<span class="txc__note">' + escapeHtml(it.note) + "</span>" : "") +
      '</div><div class="txc__amt">' + formatMoney(it.amount) + "</div></li>";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render() {
    var box = $("#txc-result");
    if (!box) return;
    var input = readInput();
    var valid = validate(input);
    if (!valid) {
      box.innerHTML = '<p class="txc__empty">請先修正標了紅字的欄位，再看試算結果。</p>';
      return;
    }
    if (!(input.price > 0)) {
      box.innerHTML = '<p class="txc__empty">填成交總價後，就會在這裡算出買賣雙方常見的稅和費用。</p>';
      return;
    }
    var r = computeAll(input);
    var role = ($("#tax-calc") && $("#tax-calc").getAttribute("data-role")) || "seller";
    var items = role === "buyer" ? r.buyerItems : r.sellerItems;
    var total = role === "buyer" ? r.buyerTotal : r.sellerTotal;
    var who = role === "buyer" ? "買方" : "賣方";
    var html = "";

    if (r.warnings.length) {
      html += '<ul class="txc__warn">' + r.warnings.map(function (w) { return "<li>" + escapeHtml(w) + "</li>"; }).join("") + "</ul>";
    }

    if (role === "seller" && !input.isNew) {
      html += '<p class="txc__callout">這筆若是民國 105 年 1 月 1 日以前取得，不適用房地合一稅。土地的交易所得原則上免再繳所得稅；房屋部分要併入綜合所得稅的財產交易所得，算法因人而異，本表不算這筆，細節歡迎用 LINE 問我。</p>';
    } else if (role === "seller" && r.missingCost) {
      html += '<p class="txc__callout">還沒填購入成本，房地合一稅先不算。土地增值稅、仲介費和代書費仍可先看。</p>';
    }
    if (role === "seller" && r.missingLand) {
      html += '<p class="txc__callout">土地增值稅要有「本次公告土地現值」和「前次移轉現值」才能算。這兩筆在土地謄本或稅單上，也可以之後用 LINE 把謄本資料傳給我幫你看。</p>';
    }
    if (role === "seller" && input.isNew && r.cgt.ready && !r.missingCost && r.missingLand) {
      html += '<p class="txc__callout">土地漲價總數額還沒填，房地合一的課稅所得還沒減這筆，算出來的稅可能偏高。</p>';
    }
    if (role === "buyer" && !r.buyer.deed.ready) {
      html += '<p class="txc__callout">契稅要有房屋評定現值（房屋稅單上有）才能算。仲介費、代書費仍可先看。</p>';
    }

    if (role === "seller" && input.isNew && r.cgt.ready && !r.missingCost) {
      html += '<p class="txc__meta">房地合一課稅所得：成交價 ' + formatMoney(input.price) +
        " − 成本 " + formatMoney(input.cost) +
        " − 費用 " + formatMoney(r.cgt.fees) +
        " − 土地漲價總數額 " + formatMoney(r.cgt.landGain) +
        " ＝ " + formatMoney(r.cgt.income) +
        "。" + escapeHtml(r.cgt.feeNote) + "。</p>";
    }
    if (role === "seller" && r.land.ready) {
      html += '<p class="txc__meta">土地漲價總數額：' + formatMoney(r.land.gain) +
        (r.land.ratio > 0 && isFinite(r.land.ratio) ? "（約 " + (Math.round(r.land.ratio * 100) / 100) + " 倍）" : "") +
        "。" + escapeHtml(r.land.label) + "。</p>";
    }

    if (!items.length) {
      html += '<p class="txc__empty">目前還沒有能計算的項目。請再補上相關欄位。</p>';
    } else {
      html += '<p class="txc__total-label">' + who + "預估要準備</p>";
      html += '<p class="txc__total">' + formatMoney(total || 0) + "</p>";
      html += '<ul class="txc__list">' + items.map(itemRow).join("") + "</ul>";
    }

    html += '<p class="txc__disclaimer">試算結果僅供參考，實際以稅捐機關核定為準，細節歡迎 LINE 詢問</p>';
    html += '<div class="txc__cta"><a class="btn btn--primary" href="' + LINE_URL + encodeURIComponent("想請教買賣稅費試算的細節") +
      '" target="_blank" rel="noopener">用 LINE 詢問 @652ddpuz</a></div>';
    html += '<p class="txc__legal">本試算適用常見的成屋買賣、境內居住個人。繼承或受贈取得、非境內居住者、預售屋，算法不同，沒有算進去。' +
      "仲介報酬的法定上限是買賣雙方合計不得超過成交價 6%，賣方約 4%、買方約 2% 只是業界常見分法，可以議價。" +
      "印花稅、登記規費由誰負擔，也以契約為準。</p>";

    box.innerHTML = html;
  }

  function fillSample() {
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v; };
    var check = function (id, on) { var el = document.getElementById(id); if (el) el.checked = !!on; };
    var regime = document.getElementById("txc-regime-new");
    if (regime) regime.checked = true;
    set("txc-price", "1200");
    set("txc-cost", "800");
    set("txc-cgt-fee", "");
    set("txc-hold", "10");
    check("txc-self", false);
    check("txc-involuntary", false);
    set("txc-land-now", "200");
    set("txc-land-prev", "80");
    set("txc-cpi", "100");
    set("txc-improve", "");
    set("txc-land-hold", "20");
    check("txc-land-self", false);
    set("txc-house-value", "80");
    set("txc-land-declare", "100");
    set("txc-titles", "2");
    set("txc-sell-agent", "4");
    set("txc-buy-agent", "2");
    set("txc-sell-notary", "12000");
    set("txc-buy-notary", "12000");
    var landDet = document.getElementById("txc-land-details");
    if (landDet) landDet.open = true;
    var more = document.getElementById("txc-more-details");
    if (more) more.open = true;
    render();
    var box = $("#txc-result");
    if (box) box.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function bind() {
    var rootEl = $("#tax-calc");
    if (!rootEl) return;
    rootEl.addEventListener("input", render);
    rootEl.addEventListener("change", render);
    rootEl.querySelectorAll("[data-txc-role]").forEach(function (t) {
      t.addEventListener("click", function () { setRole(t.getAttribute("data-txc-role")); });
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        setRole(t.getAttribute("data-txc-role") === "seller" ? "buyer" : "seller");
        var next = rootEl.querySelector('[data-txc-role][aria-selected="true"]');
        if (next) next.focus();
      });
    });
    var sample = document.getElementById("txc-sample");
    if (sample) sample.addEventListener("click", function (e) { e.preventDefault(); fillSample(); });
    setRole(rootEl.getAttribute("data-role") || "seller");
  }

  var TaxCalc = {
    landValueTax: landValueTax,
    houseLandTax: houseLandTax,
    buyerTaxes: buyerTaxes,
    agentFee: agentFee,
    prorateAnnual: prorateAnnual,
    formatMoney: formatMoney,
    computeAll: computeAll,
    WAN: WAN,
    render: render,
    fillSample: fillSample
  };
  if (typeof module !== "undefined" && module.exports) module.exports = TaxCalc;
  root.TaxCalc = TaxCalc;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
    else bind();
  }
})(typeof window !== "undefined" ? window : globalThis);
