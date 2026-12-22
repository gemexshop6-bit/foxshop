/* =========================================================
   FOX'S SHOP — app
   ========================================================= */
(function () {
  "use strict";

  const S = window.SHOP;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const app = document.getElementById("app");

  const LS_FAV = "fx_favs_v1";
  const LS_ORDERS = "fx_orders_v1";
  const LS_IDS = "fx_ids_v1";
  const SS_DRAFT = "fx_draft_v1";

  const read = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch (e) { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const state = {
    tab: "all",
    tag: "all",
    q: "",
    favs: new Set(read(LS_FAV, [])),
    orders: read(LS_ORDERS, []),
    ids: read(LS_IDS, {}),
    draft: (function () { try { return JSON.parse(sessionStorage.getItem(SS_DRAFT)); } catch (e) { return null; } })()
  };

  /* ---------- helpers ---------- */
  const money = (n) => new Intl.NumberFormat("en-US").format(n);
  const itemById = (id) => S.items.find((x) => x.id === id);
  const minPrice = (it) => Math.min.apply(null, it.packages.map((p) => p.price));
  const wa = (text) => "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text || "");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function toast(msg, kind) {
    const wrap = document.getElementById("toasts");
    const t = document.createElement("div");
    t.className = "toast" + (kind === "err" ? " err" : "");
    t.innerHTML = '<span class="dot"></span><span>' + esc(msg) + "</span>";
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 260); }, 2400);
  }

  function copy(text, okMsg) {
    const done = () => toast(okMsg || "تم النسخ");
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback());
    } else fallback();
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("مش قادر أنسخ، انسخ يدوي", "err"); }
      ta.remove();
    }
  }

  function bindImages(root) {
    (root || document).querySelectorAll("img[data-fade]").forEach((img) => {
      if (img.complete && img.naturalWidth) img.classList.add("loaded");
      else {
        img.addEventListener("load", () => img.classList.add("loaded"), { once: true });
        img.addEventListener("error", () => { img.classList.add("loaded"); img.style.opacity = ".25"; }, { once: true });
      }
    });
  }

  /* ---------- icons ---------- */
  const ic = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-3z"/><path d="m9 12 2 2 4-4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l6 6-6 6"/><path d="M20 12H4"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l-6 6 6 6"/><path d="M4 12h16"/></svg>',
    gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l3 6-9 12L3 9l3-6z"/><path d="M3 9h18M9 3 7.5 9 12 21l4.5-12L15 3"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.3 3.2c.2.2 2.2 3.3 5.3 4.6 2.6 1.1 3.1.9 3.7.8.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.5c-1.7 0-3.3-.5-4.7-1.3L3 21.5l1.4-4.2A9.4 9.4 0 0 1 2.5 12C2.5 6.8 6.8 2.5 12 2.5S21.5 6.8 21.5 12 17.2 21.5 12 21.5z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 13l4.5 4.5L19 7"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5 12 3l9 5.5v7L12 21l-9-5.5v-7z"/><path d="M3 8.5 12 14l9-5.5M12 14v7"/></svg>'
  };

  /* ---------- catalog filters ---------- */
  const TABS = [
    { id: "all", label: "الكل" },
    { id: "game", label: "ألعاب" },
    { id: "service", label: "اشتراكات" }
  ];
  const TAGS = {
    all: ["الكل", "الأكثر مبيعًا", "موبايل", "باتل رويال", "شوتر", "رياضة", "استراتيجية"],
    game: ["الكل", "الأكثر مبيعًا", "موبايل", "باتل رويال", "شوتر", "رياضة", "استراتيجية"],
    service: ["الكل", "الأكثر مبيعًا", "أفلام ومسلسلات", "موسيقى", "ذكاء اصطناعي", "برامج", "تواصل اجتماعي"]
  };

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return S.items.filter((it) => {
      if (state.tab !== "all" && it.cat !== state.tab) return false;
      if (state.tag === "fav") { if (!state.favs.has(it.id)) return false; }
      else if (state.tag === "الأكثر مبيعًا") { if (!it.popular) return false; }
      else if (state.tag !== "all") { if (!(it.tags || []).includes(state.tag)) return false; }
      if (!q) return true;
      const hay = [it.name, it.ar, it.tagline].concat(it.tags || []).join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  /* ---------- views ---------- */
  function homeView() {
    const tags = TAGS[state.tab] || TAGS.all;
    app.innerHTML = `
      <section class="hero">
        <div class="hero-grid">
        <div>
        <span class="hero-kicker"><span class="pulse"></span> شحن فوري بعد تأكيد التحويل</span>
        <h1>اشحن ألعابك واشتراكاتك<br><em>في دقيقة واحدة</em></h1>
        <p>${S.items.length} لعبة وخدمة بأسعار نهائية بالجنيه المصري. اختار، حوّل، وابعت صورة التحويل — وإحنا بنكمّل.</p>
        <div class="hero-facts">
          <span class="fact">${ic.bolt} بدون تسجيل</span>
          <span class="fact">${ic.tag} أسعار نهائية</span>
          <span class="fact">${ic.chat} دعم واتساب</span>
        </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <span class="glow"></span>
          <span class="tile t1"><img src="assets/img/freefire.jpg" alt=""></span>
          <span class="tile t2"><img src="assets/img/pubgmobile.jpg" alt=""></span>
          <span class="tile t3"><img src="assets/img/netflix.jpg" alt=""></span>
        </div>
        </div>
      </section>

      <a class="soc-bar" href="https://www.tiktok.com/@foxs_shop" target="_blank" rel="noopener" aria-label="تابعنا على تيك توك">
        <span class="soc-ico"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg></span>
        <span class="soc-txt"><b>تابعنا على تيك توك</b><span>@foxs_shop — عروض وكوبونات وكل جديد</span></span>
        <span class="soc-go">متابعة ↗</span>
      </a>

      <div class="search-row">
        <div class="search" id="searchBox">
          ${ic.search}
          <input id="q" type="search" inputmode="search" autocomplete="off" placeholder="ابحث عن لعبة أو اشتراك…" value="${esc(state.q)}" aria-label="بحث">
          <button class="clear" id="qClear" aria-label="مسح البحث">✕</button>
        </div>
      </div>

      <div class="tabs" role="tablist" aria-label="نوع المنتج">
        ${TABS.map((t) => `<button class="tab" role="tab" data-tab="${t.id}" aria-selected="${state.tab === t.id}">${t.label}</button>`).join("")}
      </div>

      <div class="chips" id="chips">
        ${state.favs.size ? `<button class="chip" data-tag="fav" aria-pressed="${state.tag === "fav"}">❤ المفضلة</button>` : ""}
        ${tags.map((t) => `<button class="chip" data-tag="${t}" aria-pressed="${state.tag === t}">${t}</button>`).join("")}
      </div>

      <section class="section" style="margin-top:14px">
        <div class="section-head">
          <h2 id="gridTitle">${state.tab === "service" ? "اشتراكات وبرامج" : state.tab === "game" ? "الألعاب" : "كل المنتجات"}</h2>
          <span class="hint" id="gridCount"></span>
        </div>
        <div class="grid stagger" id="grid"></div>
      </section>

      <section class="section">
        <div class="section-head"><h2>ليه فوكس شوب</h2></div>
        <div class="feature-grid">
          <div class="feature"><span class="ico">${ic.bolt}</span><div><h3>تسليم سريع</h3><p>بنراجع التحويل وبنشحن على طول بعد التأكيد — من غير خطوات زيادة.</p></div></div>
          <div class="feature"><span class="ico">${ic.tag}</span><div><h3>سعر واحد واضح</h3><p>اللي مكتوب هو اللي بتدفعه. مفيش رسوم مخفية ولا مفاجآت في الآخر.</p></div></div>
          <div class="feature"><span class="ico">${ic.chat}</span><div><h3>دعم بني آدمين</h3><p>أي مشكلة في الطلب؟ كلّمنا على واتساب وهنحلها معاك خطوة بخطوة.</p></div></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>إزاي بتشتري</h2><span class="hint">٤ خطوات</span></div>
        <div class="steps">
          <div class="step"><h3>اختار اللعبة</h3><p>أو الاشتراك اللي محتاجه من القائمة.</p></div>
          <div class="step"><h3>اختار الباقة</h3><p>حدد الباقة والكمية وشوف الإجمالي قبل الدفع.</p></div>
          <div class="step"><h3>حوّل المبلغ</h3><p>فودافون كاش أو إنستا باي على رقم التحويل.</p></div>
          <div class="step"><h3>ابعت صورة التحويل</h3><p>على واتساب، وهنأكد ونشحن على طول.</p></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>أسئلة سريعة</h2><a class="hint" href="#/help">كل الأسئلة</a></div>
        <div class="faq">
          <details><summary>إزاي أعرف إن طلبي وصل؟</summary><div class="a">كل طلب بياخد رقم زي FX-XXXX. ابعت رقم الطلب مع صورة التحويل على واتساب وهنأكدلك.</div></details>
          <details><summary>الأسعار نهائية؟</summary><div class="a">أيوه. السعر اللي شايفه بالجنيه المصري هو اللي بتحوّله بالظبط.</div></details>
          <details><summary>لو كتبت الايدي غلط؟</summary><div class="a">اتأكد من الايدي قبل التحويل. لو لقيت غلط كلّمنا على واتساب قبل الشحن وهنعدّله.</div></details>
        </div>
      </section>
    `;
    renderGrid();
    bindImages(app);

    const q = $("#q");
    q.addEventListener("input", () => {
      state.q = q.value;
      $("#searchBox").classList.toggle("has-value", !!q.value);
      renderGrid();
    });
    $("#qClear").addEventListener("click", () => {
      state.q = ""; q.value = ""; $("#searchBox").classList.remove("has-value"); renderGrid(); q.focus();
    });
    app.querySelectorAll("[data-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        state.tab = b.dataset.tab;
        state.tag = "all";
        homeView();
      })
    );
    app.querySelectorAll("[data-tag]").forEach((b) =>
      b.addEventListener("click", () => { state.tag = b.dataset.tag; homeView(); })
    );
  }

  function renderGrid() {
    const grid = $("#grid");
    if (!grid) return;
    const list = filtered();
    const count = $("#gridCount");
    if (count) count.textContent = list.length ? list.length + " منتج" : "";
    if (!list.length) {
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1">
        ${ic.box}
        <p>مفيش نتيجة للبحث ده.</p>
        <p style="font-size:12px;margin-top:4px">جرّب كلمة تانية زي «فري فاير» أو «نتفليكس».</p>
      </div>`;
      return;
    }
    grid.innerHTML = list
      .map(
        (it, idx) => `
      <article class="card" data-open="${it.id}" role="link" tabindex="0" aria-label="${esc(it.name)}">
        <div class="card-art">
          ${it.popular ? '<span class="pill">الأكثر شراءً</span>' : ""}
          <button class="fav" data-fav="${it.id}" aria-pressed="${state.favs.has(it.id)}" aria-label="إضافة للمفضلة">${state.favs.has(it.id) ? ic.heartFill : ic.heart}</button>
          <img data-fade src="assets/img/${it.img}" alt="${esc(it.name)}" ${idx < 8 ? "" : 'loading="lazy"'} decoding="async">
        </div>
        <div class="card-body">
          <h3 class="card-title">${esc(it.name)}</h3>
          <p class="card-sub">${esc(it.tagline)}</p>
          <div class="card-price"><span class="from">يبدأ من</span><span class="num">${money(minPrice(it))}</span><span class="cur">ج.م</span></div>
        </div>
      </article>`
      )
      .join("");
    bindImages(grid);

    grid.querySelectorAll("[data-open]").forEach((card) => {
      const go = () => (location.hash = "#/g/" + card.dataset.open);
      card.addEventListener("click", (e) => { if (!e.target.closest("[data-fav]")) go(); });
      card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    grid.querySelectorAll("[data-fav]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.fav;
        if (state.favs.has(id)) state.favs.delete(id); else state.favs.add(id);
        write(LS_FAV, Array.from(state.favs));
        btn.setAttribute("aria-pressed", state.favs.has(id));
        btn.innerHTML = state.favs.has(id) ? ic.heartFill : ic.heart;
        toast(state.favs.has(id) ? "اتضافت للمفضلة" : "اتشالت من المفضلة");
      })
    );
  }

  /* ---------- game page ---------- */
  let pick = null;

  function gameView(id) {
    const it = itemById(id);
    if (!it) { location.hash = "#/"; return; }
    pick = { pkg: 0, qty: 1 };
    const saved = state.ids[it.id] || "";

    app.innerHTML = `
      <div class="page-head">
        <a class="back" href="#/" aria-label="رجوع">${ic.back}</a>
        <div class="crumbs"><a href="#/">الرئيسية</a> / <b>${esc(it.name)}</b></div>
      </div>

      <section class="game-hero">
        <img src="assets/img/${it.img}" alt="${esc(it.name)}">
        <div class="inner">
          <h1>${esc(it.name)}</h1>
          <p class="sub">${esc(it.ar)} — ${esc(it.tagline)}</p>
          <div class="meta">
            ${(it.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
            <span class="tag">يبدأ من ${money(minPrice(it))} ج.م</span>
          </div>
        </div>
      </section>

      <section class="section" style="margin-top:24px">
        <div class="section-head"><h2>اختار الباقة</h2><span class="hint">${it.packages.length} باقة</span></div>
        <div class="pack-grid" id="packs">
          ${it.packages.map((p, i) => `
            <button class="pack" data-pkg="${i}" aria-pressed="${i === 0}">
              <span class="pk-ico">${ic.gem}</span>
              <span class="pk-body">
                <span class="pk-label">${esc(p.label)}</span>
              </span>
              <span class="pk-price">${money(p.price)} <small>ج.م</small></span>
            </button>`).join("")}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>بيانات الحساب</h2></div>
        <div class="panel" style="margin-top:0">
          <div class="field" style="margin-top:0">
            <label for="pid">${esc(it.idLabel)}</label>
            <input class="input" id="pid" inputmode="text" autocomplete="off" placeholder="${esc(it.idHint)}" value="${esc(saved)}">
            <span class="hint">${esc(it.idHint)}</span>
          </div>
          ${it.server ? `<div class="field"><label for="psrv">السيرفر / المنطقة (اختياري)</label><input class="input" id="psrv" placeholder="Global / MENA / Asia"></div>` : ""}
          <div class="field">
            <label>الكمية</label>
            <div class="stepper">
              <button type="button" data-q="-1" aria-label="تقليل">−</button>
              <input id="qty" type="text" inputmode="numeric" value="1" aria-label="الكمية">
              <button type="button" data-q="1" aria-label="زيادة">+</button>
            </div>
            <span class="hint">لو عايز نفس الباقة أكتر من مرة.</span>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="note warn">اتأكد إن ${esc(it.idLabel)} مكتوب صح — الشحن بيتم على نفس البيانات اللي هتكتبها هنا.</div>
      </section>

      <div class="buybar show" id="buybar">
        <div class="buybar-in">
          <div class="sum">
            <div class="l" id="barL">${esc(it.packages[0].label)}</div>
            <div class="v" id="barV">${money(it.packages[0].price)} ج.م</div>
          </div>
          <button class="btn btn-primary" id="goPay">متابعة الدفع ${ic.arrow}</button>
        </div>
      </div>
    `;

    const sync = () => {
      const p = it.packages[pick.pkg];
      const total = p.price * pick.qty;
      $("#barL").textContent = p.label + (pick.qty > 1 ? " × " + pick.qty : "");
      $("#barV").textContent = money(total) + " ج.م";
      app.querySelectorAll("[data-pkg]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.pkg === pick.pkg));
    };

    app.querySelectorAll("[data-pkg]").forEach((b) =>
      b.addEventListener("click", () => { pick.pkg = +b.dataset.pkg; sync(); })
    );
    app.querySelectorAll("[data-q]").forEach((b) =>
      b.addEventListener("click", () => {
        pick.qty = Math.max(1, Math.min(99, pick.qty + +b.dataset.q));
        $("#qty").value = pick.qty; sync();
      })
    );
    $("#qty").addEventListener("input", (e) => {
      const v = parseInt(e.target.value.replace(/\D/g, ""), 10);
      pick.qty = isNaN(v) || v < 1 ? 1 : Math.min(99, v);
    });
    $("#qty").addEventListener("blur", (e) => { e.target.value = pick.qty; sync(); });

    $("#goPay").addEventListener("click", () => {
      const idv = $("#pid").value.trim();
      if (idv.length < 3) {
        $("#pid").classList.add("err");
        $("#pid").focus();
        toast("اكتب " + it.idLabel + " الأول", "err");
        return;
      }
      $("#pid").classList.remove("err");
      state.ids[it.id] = idv; write(LS_IDS, state.ids);
      const p = it.packages[pick.pkg];
      state.draft = {
        gameId: it.id, gameName: it.name, img: it.img,
        pkgIndex: pick.pkg, pkgLabel: p.label, unit: p.price,
        qty: pick.qty, total: p.price * pick.qty,
        playerId: idv,
        server: it.server ? ($("#psrv") ? $("#psrv").value.trim() : "") : ""
      };
      try { sessionStorage.setItem(SS_DRAFT, JSON.stringify(state.draft)); } catch (e) {}
      location.hash = "#/pay";
    });
  }

  /* ---------- pay page ---------- */
  function payView() {
    const d = state.draft;
    if (!d) { location.hash = "#/"; return; }
    const it = itemById(d.gameId);
    app.innerHTML = `
      <div class="page-head">
        <a class="back" href="#/g/${d.gameId}" aria-label="رجوع">${ic.back}</a>
        <div class="crumbs"><a href="#/g/${d.gameId}">${esc(d.gameName)}</a> / <b>الدفع</b></div>
      </div>

      <div class="step-head"><span class="step-pill">خطوة ٢ من ٣</span><span class="step-name">الدفع</span></div>
      <div class="progress"><span style="width:66%"></span></div>

      <section class="panel">
        <h2>ملخص الطلب</h2>
        <p class="lede">راجع التفاصيل قبل ما تحوّل.</p>
        <div class="summary-card">
          <div class="srow"><span class="k">المنتج</span><span class="v">${esc(d.gameName)}</span></div>
          <div class="srow"><span class="k">الباقة</span><span class="v">${esc(d.pkgLabel)}</span></div>
          <div class="srow"><span class="k">الكمية</span><span class="v">${d.qty}</span></div>
          <div class="srow"><span class="k">${esc(it ? it.idLabel : "الايدي")}</span><span class="v" dir="ltr">${esc(d.playerId)}</span></div>
          ${d.server ? `<div class="srow"><span class="k">السيرفر</span><span class="v">${esc(d.server)}</span></div>` : ""}
          <div class="srow total"><span class="k">الإجمالي</span><span class="v">${money(d.total)} ج.م</span></div>
        </div>
      </section>

      <section class="panel">
        <h2>حوّل المبلغ</h2>
        <p class="lede">حوّل ${money(d.total)} ج.م على الرقم ده، وبعدها أكّد الطلب.</p>
        <div class="copy-line">
          <span class="num">${S.transferNumber}<small>رقم التحويل — فودافون كاش / إنستا باي</small></span>
          <button class="copy-btn" id="cpNum">${ic.copy} نسخ</button>
        </div>
        <div class="field">
          <label>وسيلة التحويل</label>
          <div class="radio-row" id="methods">
            ${S.payMethods.map((m, i) => `<button class="radio" data-m="${m}" aria-pressed="${i === 0}">${m}</button>`).join("")}
          </div>
        </div>
        <div class="field">
          <label for="sender">الرقم اللي حوّلت منه</label>
          <input class="input" id="sender" inputmode="numeric" placeholder="01xxxxxxxxx" maxlength="14">
          <span class="hint">محتاجينه لمطابقة التحويل بطلبك.</span>
        </div>
        <div class="field">
          <label for="waphone">رقم واتساب للتواصل</label>
          <input class="input" id="waphone" inputmode="numeric" placeholder="01xxxxxxxxx" maxlength="14" value="${esc(d.playerId && /^01\d{9}$/.test(d.playerId) ? d.playerId : "")}">
          <span class="hint">هنبعت عليه تأكيد الطلب لو احتجنا نكلمك.</span>
        </div>
        <div class="field">
          <label for="receipt">صورة التحويل</label>
          <input class="input file-input" id="receipt" type="file" accept="image/*">
          <span class="hint">صوّر شاشة التحويل من المحفظة أو البنك وارفعها هنا.</span>
          <div id="receiptPreview" class="receipt-preview"></div>
        </div>
        <div class="note">الطلب مش هيتبعت غير لما ترفع صورة التحويل. راجع المبلغ قبل ما تحوّل.</div>
      </section>

      <div class="actions">
        <a class="btn btn-ghost" href="#/g/${d.gameId}">تعديل الطلب</a>
        <button class="btn btn-primary" id="confirm">تأكيد الطلب</button>
      </div>
      <div style="height:20px"></div>
    `;

    let method = S.payMethods[0];
    app.querySelectorAll("[data-m]").forEach((b) =>
      b.addEventListener("click", () => {
        method = b.dataset.m;
        app.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      })
    );
    $("#cpNum").addEventListener("click", () => copy(S.transferNumber, "تم نسخ رقم التحويل"));

    // receipt preview
    $("#receipt").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      const box = $("#receiptPreview");
      box.innerHTML = "";
      e.target.classList.remove("err");
      if (!f) return;
      if (!/^image\//.test(f.type)) { toast("الملف لازم يكون صورة", "err"); e.target.value = ""; return; }
      const img = document.createElement("img");
      img.src = URL.createObjectURL(f);
      img.alt = "صورة التحويل";
      box.appendChild(img);
      const cap = document.createElement("span");
      cap.textContent = "تم اختيار الصورة";
      box.appendChild(cap);
    });

    $("#confirm").addEventListener("click", async () => {
      const sender = $("#sender").value.replace(/\s/g, "");
      const waph = $("#waphone").value.replace(/\s/g, "");
      const file = $("#receipt").files && $("#receipt").files[0];
      let bad = false;
      if (!/^01\d{9}$/.test(sender)) { $("#sender").classList.add("err"); bad = true; }
      if (!/^01\d{9}$/.test(waph)) { $("#waphone").classList.add("err"); bad = true; }
      if (!file) { $("#receipt").classList.add("err"); bad = true; }
      if (bad) { toast(file ? "راجع الأرقام (١١ رقم)" : "ارفع صورة التحويل", "err"); return; }

      const btn = $("#confirm");
      btn.disabled = true;
      const old = btn.textContent;
      btn.innerHTML = '<span class="spinner"></span> بنحفظ الطلب…';

      try {
        const fd = new FormData();
        fd.append("gameId", d.gameId);
        fd.append("gameName", d.gameName);
        fd.append("pkgLabel", d.pkgLabel);
        fd.append("qty", String(d.qty));
        fd.append("unit", String(d.unit));
        fd.append("total", String(d.total));
        fd.append("playerId", d.playerId);
        fd.append("server", d.server || "");
        fd.append("method", method);
        fd.append("sender", sender);
        fd.append("contact", waph);
        fd.append("receipt", file);

        const res = await fetch("/api/orders", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.id) throw new Error(data.error || "مش عارفين نحفظ الطلب دلوقتي");

        const order = {
          id: data.id, ts: Date.now(), gameId: d.gameId, gameName: d.gameName, img: d.img,
          pkgLabel: d.pkgLabel, qty: d.qty, unit: d.unit, total: d.total,
          playerId: d.playerId, server: d.server, method: method, sender: sender, status: "new"
        };
        state.orders.unshift(order);
        state.orders = state.orders.slice(0, 40);
        write(LS_ORDERS, state.orders);
        try { sessionStorage.removeItem(SS_DRAFT); } catch (e) {}
        state.draft = null;
        location.hash = "#/done/" + order.id;
      } catch (err) {
        btn.disabled = false;
        btn.textContent = old;
        toast(err.message || "حصلت مشكلة، جرب تاني", "err");
      }
    });
  }

  function orderText(o) {
    return [
      "طلب جديد من فوكس شوب",
      "رقم الطلب: " + o.id,
      "المنتج: " + o.gameName,
      "الباقة: " + o.pkgLabel + (o.qty > 1 ? " × " + o.qty : ""),
      "الإجمالي: " + money(o.total) + " ج.م",
      "الايدي: " + o.playerId,
      o.server ? "السيرفر: " + o.server : "",
      "وسيلة التحويل: " + o.method,
      "الرقم اللي حوّلت منه: " + o.sender,
      "",
      "(هبعت صورة التحويل في نفس المحادثة)"
    ].filter(Boolean).join("\n");
  }

  const STATUS = {
    new: { label: "بانتظار المراجعة", cls: "" },
    confirmed: { label: "تم تأكيد التحويل", cls: "ok" },
    delivered: { label: "تم الشحن", cls: "ok" },
    cancelled: { label: "ملغي", cls: "bad" }
  };
  const statusOf = (s) => STATUS[s] || STATUS.new;

  function doneView(orderId) {
    const o = state.orders.find((x) => x.id === orderId);
    if (!o) { location.hash = "#/orders"; return; }
    const st = statusOf(o.status);
    app.innerHTML = `
      <section class="panel success fade-in">
        <div class="tick">${ic.check}</div>
        <h2>وصلنا طلبك</h2>
        <p class="lede">صورة التحويل وصلت مع الطلب. هنراجعها ونشحن على الايدي اللي كتبته.</p>
        <div style="margin-top:12px"><span class="order-no">${o.id}<button class="copy-btn" id="cpId" style="margin-inline-start:6px">${ic.copy}</button></span></div>
        <div style="margin-top:10px"><span class="status ${st.cls}">${st.label}</span></div>

        <div class="summary-card" style="text-align:start">
          <div class="srow"><span class="k">المنتج</span><span class="v">${esc(o.gameName)}</span></div>
          <div class="srow"><span class="k">الباقة</span><span class="v">${esc(o.pkgLabel)}${o.qty > 1 ? " × " + o.qty : ""}</span></div>
          <div class="srow"><span class="k">الايدي</span><span class="v" dir="ltr">${esc(o.playerId)}</span></div>
          <div class="srow"><span class="k">طريقة التحويل</span><span class="v">${esc(o.method || "")}</span></div>
          <div class="srow total"><span class="k">الإجمالي</span><span class="v">${money(o.total)} ج.م</span></div>
        </div>

        <div class="actions" style="flex-direction:column">
          <a class="btn btn-primary btn-block" href="#/orders">متابعة طلباتي</a>
          <a class="btn btn-ghost btn-block" href="#/">اشحن حاجة تانية</a>
        </div>
        <p class="lede" style="margin-top:14px">احفظ رقم الطلب ${o.id} — بيه تتابع حالة الطلب من صفحة «طلباتي».</p>
      </section>
    `;
    $("#cpId").addEventListener("click", () => copy(o.id, "تم نسخ رقم الطلب"));
  }

  function ordersView() {
    const list = state.orders;
    app.innerHTML = `
      <div class="page-head"><a class="back" href="#/" aria-label="رجوع">${ic.back}</a><div class="crumbs"><b>طلباتي</b></div></div>
      <section class="section" style="margin-top:18px">
        <div class="section-head"><h2>طلباتك</h2><span class="hint">${list.length ? list.length + " طلب" : ""}</span></div>
        ${list.length ? "" : `<div class="empty">${ic.box}<p>لسه مفيش طلبات على الجهاز ده.</p><p style="font-size:12px;margin-top:4px"><a href="#/" style="color:var(--brand-soft)">اختار لعبة وابدأ</a></p></div>`}
        <div id="ordersList">
          ${list.map((o) => {
            const st = statusOf(o.status);
            return `
            <article class="order-card" data-oid="${o.id}">
              <div class="order-top">
                <img src="assets/img/${o.img}" alt="">
                <div class="t">
                  <b>${esc(o.gameName)}</b>
                  <span>${esc(o.pkgLabel)}${o.qty > 1 ? " × " + o.qty : ""} · ${new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(o.ts))}</span>
                </div>
                <span class="status ${st.cls}" data-status="${o.id}">${st.label}</span>
              </div>
              <div class="summary-card" style="margin-top:12px;padding:12px">
                <div class="srow"><span class="k">رقم الطلب</span><span class="v" dir="ltr">${o.id}</span></div>
                <div class="srow"><span class="k">الايدي</span><span class="v" dir="ltr">${esc(o.playerId)}</span></div>
                <div class="srow total"><span class="k">الإجمالي</span><span class="v">${money(o.total)} ج.م</span></div>
              </div>
              <div class="actions" style="margin-top:12px">
                <button class="btn btn-ghost btn-sm" data-copy="${o.id}">نسخ رقم الطلب</button>
                <button class="btn btn-ghost btn-sm" data-del="${o.id}" aria-label="حذف الطلب من الجهاز">حذف</button>
              </div>
            </article>`;
          }).join("")}
        </div>
        <p class="lede" style="margin-top:14px">الحالة بتتحدث من السيرفر. لو الطلب مش ظاهر هنا، ابعت رقمه على واتساب وهنشوفه.</p>
      </section>
    `;
    app.querySelectorAll("[data-copy]").forEach((b) =>
      b.addEventListener("click", () => copy(b.dataset.copy, "تم نسخ رقم الطلب"))
    );
    app.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => {
        state.orders = state.orders.filter((x) => x.id !== b.dataset.del);
        write(LS_ORDERS, state.orders);
        toast("اتحذف من الجهاز");
        ordersView();
      })
    );

    list.forEach(async (o) => {
      try {
        const r = await fetch("/api/orders/" + encodeURIComponent(o.id));
        if (!r.ok) return;
        const d = await r.json();
        if (!d || !d.status) return;
        o.status = d.status;
        const el = app.querySelector('[data-status="' + o.id + '"]');
        if (el) {
          const st = statusOf(d.status);
          el.className = "status " + st.cls;
          el.textContent = st.label;
        }
        write(LS_ORDERS, state.orders);
      } catch (e) {}
    });
  }

  function helpView() {
    const qs = [
      ["إزاي أطلب؟", "اختار اللعبة أو الاشتراك، اختار الباقة والكمية، اكتب الايدي، حوّل المبلغ على رقم التحويل، وبعدها أكّد الطلب وابعت صورة التحويل على واتساب."],
      ["الشحن بياخد قد إيه؟", "بنراجع التحويل وبنشحن على طول بعد ما نتأكد. في أوقات الضغط ممكن ياخد وقت أطول، ولو حصل تأخير بنبلغك على واتساب."],
      ["رقم التحويل إيه؟", "الرقم هو " + S.transferNumber + " — بيقبل فودافون كاش، أورانج كاش، اتصالات كاش، وإنستا باي."],
      ["الأسعار نهائية؟", "أيوه. السعر المعروض بالجنيه المصري هو اللي بتحوّله بالظبط، ومفيش رسوم زيادة."],
      ["كتبت الايدي غلط، أعمل إيه؟", "كلّمنا على واتساب برقم الطلب قبل الشحن. بعد ما الشحن يتم على ايدي غلط مش بنقدر نرجّعه، فاتأكد قبل التحويل."],
      ["إزاي أتابع طلبي؟", "كل طلب ليه رقم زي FX-XXXX. بتلاقيه في صفحة «طلباتي» على نفس الجهاز، وابعت الرقم على واتساب لو عايز تتطمن."],
      ["الاشتراك بيتفعل على إيه؟", "على الايميل اللي بتكتبه في الطلب. اتأكد إنه مكتوب صح، لأن الاشتراك بيتربط بيه."],
      ["الدعم متاح إمتى؟", "كلّمنا على واتساب في أي وقت، وبنرد على قد ما نقدر في أسرع وقت."]
    ];
    app.innerHTML = `
      <div class="page-head"><a class="back" href="#/" aria-label="رجوع">${ic.back}</a><div class="crumbs"><b>المساعدة</b></div></div>
      <section class="section" style="margin-top:18px">
        <div class="section-head"><h2>الأسئلة الشائعة</h2></div>
        <div class="faq">${qs.map(([q, a]) => `<details><summary>${esc(q)}</summary><div class="a">${esc(a)}</div></details>`).join("")}</div>
      </section>
      <section class="section">
        <div class="panel">
          <h2>محتاج مساعدة؟</h2>
          <p class="lede">ابعتلنا على واتساب وهنرد عليك.</p>
          <div class="actions"><a class="btn btn-wa btn-block" href="${wa("مرحبًا، محتاج مساعدة في فوكس شوب")}" target="_blank" rel="noopener">${ic.wa} كلّمنا على واتساب</a></div>
        </div>
      </section>
    `;
  }

  /* ---------- router ---------- */
  function route() {
    const h = (location.hash || "#/").replace(/^#/, "");
    const parts = h.split("/").filter(Boolean);
    document.querySelectorAll(".buybar").forEach((b) => b.remove());
    window.scrollTo({ top: 0, behavior: "auto" });

    document.body.dataset.page = parts[0] === "g" ? "game" : "";
    if (parts[0] === "g" && parts[1]) gameView(parts[1]);
    else if (parts[0] === "pay") payView();
    else if (parts[0] === "done" && parts[1]) doneView(parts[1]);
    else if (parts[0] === "orders") ordersView();
    else if (parts[0] === "help") helpView();
    else homeView();

    const map = { "": "navHome", orders: "navOrders", help: "navHelp" };
    document.querySelectorAll(".bottom-nav a").forEach((a) => a.removeAttribute("aria-current"));
    const cur = document.getElementById(map[parts[0] || ""]);
    if (cur) cur.setAttribute("aria-current", "page");
  }

  window.addEventListener("hashchange", route);
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("waTop").href = wa("مرحبًا، عايز أستفسر عن الشحن");
    document.getElementById("waFoot").href = wa("مرحبًا، عايز أستفسر عن الشحن");
    document.getElementById("navWa").href = wa("مرحبًا، عايز أستفسر عن الشحن");
    route();
  });

  /* PWA */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }
})();
