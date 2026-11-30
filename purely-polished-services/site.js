(function () {
  document.documentElement.classList.add("js");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || /(?:^|[?&])shot=1(?:&|$)/.test(location.search);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Hero slides: first is visible in CSS. Dots are an enhancement. No autoplay —
  // the opening photograph is the selling shot and should stay put.
  const slides = $$(".hero-slides .hero-slide");
  if (slides.length > 1) {
    let i = 0;
    const wrap = $(".hero-slides");
    const dots = document.createElement("div");
    dots.className = "hero-dots";
    dots.setAttribute("role", "tablist");
    dots.setAttribute("aria-label", "Hero photographs");
    function go(n) {
      slides[i].classList.remove("is-on");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("is-on");
      Array.from(dots.children).forEach((d, idx) => {
        d.setAttribute("aria-selected", idx === i ? "true" : "false");
        d.classList.toggle("is-on", idx === i);
      });
    }
    slides.forEach((s, n) => {
      s.classList.toggle("is-on", n === 0);
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Photograph " + (n + 1));
      b.setAttribute("aria-selected", n === 0 ? "true" : "false");
      if (n === 0) b.classList.add("is-on");
      b.addEventListener("click", () => go(n));
      dots.appendChild(b);
    });
    if (wrap) wrap.appendChild(dots);
  }

  // Expandable service cards
  $$(".card-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      const open = card.classList.toggle("is-open");
      btn.textContent = open ? "Show less" : "Learn more";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    btn.setAttribute("aria-expanded", "false");
  });

  // Gallery filters
  const grid = $(".gallery-grid");
  if (grid) {
    $$(".filters button").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".filters button").forEach((b) => {
          b.classList.remove("is-on");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-on");
        btn.setAttribute("aria-pressed", "true");
        const f = btn.dataset.filter;
        $$(".gallery-grid a").forEach((item) => {
          item.hidden = !(!f || f === "all" || item.dataset.cat === f);
        });
      });
    });
  }

  // Lightbox with focus return and Escape
  const lb = $(".lightbox");
  if (lb) {
    const lbImg = $("img", lb);
    const lbCap = $(".lb-cap", lb);
    const closeBtn = $("[data-close]", lb);
    let last = null;
    function closeLb() {
      lb.classList.remove("is-on");
      document.body.style.overflow = "";
      if (last) last.focus();
    }
    $$("[data-full]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        last = a;
        lbImg.src = a.getAttribute("data-full");
        lbImg.alt = a.getAttribute("data-alt") || "";
        if (lbCap) lbCap.textContent = a.getAttribute("data-cap") || "";
        lb.classList.add("is-on");
        document.body.style.overflow = "hidden";
        if (closeBtn) closeBtn.focus();
      });
    });
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.closest("[data-close]")) closeLb();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lb.classList.contains("is-on")) closeLb();
    });
  }

  // Before/after slider (progressive enhancement over stacked figures)
  $$(".ba").forEach((el) => {
    const after = $(".after", el);
    const handle = $(".handle", el);
    const range = $("input", el);
    if (!range || !after || !handle) return;
    function set(v) {
      after.style.clipPath = "inset(0 0 0 " + v + "%)";
      handle.style.left = v + "%";
    }
    set(Number(range.value) || 50);
    range.addEventListener("input", () => set(Number(range.value)));
  });

  // Forms: native required still works. JS adds a thank-you state after a valid submit.
  $$("form.form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$("[required]", form).forEach((field) => {
        const wrap = field.closest(".field");
        const valid = field.checkValidity();
        if (wrap) wrap.classList.toggle("has-err", !valid);
        if (!valid) ok = false;
      });
      if (!ok) {
        const first = $(".has-err input, .has-err select, .has-err textarea", form);
        if (first) first.focus();
        return;
      }
      form.classList.add("is-sent");
      const success = $(".form-success", form);
      if (success) success.focus();
    });
  });
})();
