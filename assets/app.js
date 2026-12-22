// PlanBiz — анимации сайта. Без зависимостей.
(() => {
  // Ссылка на App Store: вставьте после публикации, например
  // "https://apps.apple.com/app/id0000000000"
  const APP_STORE_URL = "";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------- Почта: собираем адрес только в момент клика, на странице он не показывается ----------
  const mailParts = ["ffamess666", "gmail.com"];
  $$("[data-mail]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const subject = encodeURIComponent("PlanBiz: вопрос");
      location.href = `mailto:${mailParts.join("@")}?subject=${subject}`;
    });
  });

  // ---------- App Store ----------
  if (APP_STORE_URL) {
    $$("[data-appstore]").forEach((a) => { a.href = APP_STORE_URL; a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-appstore-caption]").forEach((el) => { el.textContent = "Загрузите в"; });
  }

  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  // ---------- Рулетка-прогресс и навигация ----------
  const tape = $(".tape");
  const fill = $(".tape__fill");
  const hook = $(".tape__hook");
  const label = $(".tape__label");
  const nav = $("#nav");
  const TOTAL_METERS = 12; // вся страница = 12 метров рулетки
  let moveTimer;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    const x = p * innerWidth;
    if (fill) fill.style.width = `${x}px`;
    if (hook) hook.style.left = `${x}px`;
    if (label) {
      label.style.left = `${Math.max(36, Math.min(innerWidth - 36, x))}px`;
      label.textContent = `${(p * TOTAL_METERS).toFixed(2).replace(".", ",")} м`;
    }
    if (tape) {
      tape.classList.add("is-moving");
      clearTimeout(moveTimer);
      moveTimer = setTimeout(() => tape.classList.remove("is-moving"), 900);
    }
    nav?.classList.toggle("is-scrolled", scrollY > 20);
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // ---------- Чертёж: подготовка длин линий и запуск ----------
  const blueprint = $("#blueprint");
  if (blueprint) {
    $$(".wall", blueprint).forEach((path) => path.style.setProperty("--len", Math.ceil(path.getTotalLength())));
    const labels = $$(".label, .area, .dim, .dimtext, .opening", blueprint);
    labels.forEach((el, i) => { el.style.animationDelay = `${1.4 + i * 0.03}s`; });
    $$(".room", blueprint).forEach((el, i) => { el.style.transitionDelay = `${1 + i * 0.12}s`; });
    requestAnimationFrame(() => setTimeout(() => blueprint.classList.add("is-drawn"), 250));
  }

  // ---------- Курсор-«рулетка» в hero (координаты в метрах) ----------
  const hero = $("#hero");
  const readout = $("#readout");
  const cross = $("#cross");
  const finePointer = matchMedia("(pointer: fine)").matches;
  if (hero && readout && cross && finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / 100).toFixed(2).replace(".", ",");
      const my = ((e.clientY - r.top) / 100).toFixed(2).replace(".", ",");
      readout.textContent = `x ${mx} м · y ${my} м`;
      readout.style.left = `${e.clientX + 16}px`;
      readout.style.top = `${e.clientY + 18}px`;
      cross.style.setProperty("--x", `${e.clientX}px`);
      cross.style.setProperty("--y", `${e.clientY}px`);
      readout.style.opacity = 1;
      cross.style.opacity = 1;
    });
    hero.addEventListener("pointerleave", () => { readout.style.opacity = 0; cross.style.opacity = 0; });
  }

  // ---------- Телефон в hero реагирует на мышь ----------
  const heroPhone = $("#heroPhone");
  if (heroPhone && finePointer && !reduceMotion && innerWidth > 980) {
    hero.addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      heroPhone.style.setProperty("--ry", `${-12 + nx * 14}deg`);
      heroPhone.style.setProperty("--rx", `${4 - ny * 10}deg`);
    });
  }

  // ---------- Появление при прокрутке + счётчики ----------
  const countUp = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion || target === 0) { el.textContent = target + suffix; return; }
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      $$("[data-count]", entry.target).forEach(countUp);
      if (entry.target.matches("[data-count]")) countUp(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
  // счётчики в стикерах hero
  setTimeout(() => $$(".sticker [data-count]").forEach(countUp), 2600);

  // ---------- «Как это работает»: шаги переключают экран телефона ----------
  const steps = $$(".step");
  const shots = $$("#howPhone img");
  if (steps.length && shots.length) {
    const setStep = (i) => {
      steps.forEach((s) => s.classList.toggle("is-active", s.dataset.step === String(i)));
      shots.forEach((img) => img.classList.toggle("is-active", img.dataset.step === String(i)));
    };
    const stepIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setStep(e.target.dataset.step); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => stepIO.observe(s));
    setStep(0);
  }

  // ---------- Карточки: наклон и подсветка за курсором ----------
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        card.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 6}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  // ---------- Галерея: перетаскивание мышью + инерция ----------
  const gallery = $("#galleryScroller");
  if (gallery) {
    let down = false, startX = 0, startScroll = 0, lastX = 0, velocity = 0, raf;
    gallery.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; startX = lastX = e.clientX; startScroll = gallery.scrollLeft; velocity = 0;
      cancelAnimationFrame(raf);
      gallery.classList.add("is-dragging");
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      velocity = e.clientX - lastX; lastX = e.clientX;
      gallery.scrollLeft = startScroll - (e.clientX - startX);
    });
    addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      gallery.classList.remove("is-dragging");
      const glide = () => {
        if (Math.abs(velocity) < 0.5) return;
        gallery.scrollLeft -= velocity; velocity *= 0.94;
        raf = requestAnimationFrame(glide);
      };
      if (!reduceMotion) glide();
    });
  }
})();
