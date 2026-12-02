(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasScrollTrigger = !reduceMotion && !!window.gsap && !!window.ScrollTrigger;
  if (hasScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);
  const smoothScroll = !reduceMotion && typeof window.Lenis === "function"
    ? new window.Lenis({ lerp: 0.08, anchors: true })
    : null;
  const body = document.body;
  const root = document.documentElement;
  root.classList.add("js");
  if (/shot/.test(location.search)) root.classList.add("shot");

  // Mobile navigation: close on selection, Escape, or moving back to desktop.
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  function closeMenu() {
    body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
  }
  menuToggle?.addEventListener("click", () => {
    const open = body.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  mainNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.matchMedia("(min-width: 701px)").addEventListener?.("change", (event) => {
    if (event.matches) closeMenu();
  });

  // Scroll progress and active navigation share one low-cost animation frame.
  const progressBar = document.getElementById("progressBar");
  const sections = ["about", "work", "process", "certificates", "contact"]
    .map((id) => document.getElementById(id)).filter(Boolean);
  const navLinks = [...document.querySelectorAll(".nav a")];
  const workSection = document.getElementById("work");
  const workStage = workSection?.querySelector(".work-stage");
  const workTrack = document.getElementById("workTrack");
  const workItems = [...(workTrack?.querySelectorAll(".work-item") || [])];
  const workCurrent = document.getElementById("workCurrent");
  let workActiveIndex = -1;

  function setActiveProject(progress) {
    if (!workItems.length) return;
    const activeIndex = Math.min(workItems.length - 1, Math.floor(progress * workItems.length));
    if (activeIndex === workActiveIndex) return;
    workItems[workActiveIndex]?.classList.remove("is-active");
    workItems[activeIndex].classList.add("is-active");
    if (workCurrent) workCurrent.textContent = String(activeIndex + 1).padStart(2, "0");
    workActiveIndex = activeIndex;
  }

  function setupWorkReel() {
    if (!workSection || !workStage || !workTrack) return;
    workSection.classList.add("work-static");
    workActiveIndex = -1;
    if (workCurrent) workCurrent.textContent = "01";
    workItems.forEach((item) => item.classList.remove("is-active"));
    if (!hasScrollTrigger || !smoothScroll) return;

    const headerHeight = parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) || 76;
    const pinTop = headerHeight + 24;
    const workMedia = window.gsap.matchMedia();
    workMedia.add("(min-width: 701px)", () => {
      workSection.classList.remove("work-static");
      const horizontalDistance = () => Math.max(0, workTrack.scrollWidth - workStage.clientWidth);
      const tween = window.gsap.to(workTrack, {
        x: () => -horizontalDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: workStage,
          start: () => `top ${pinTop}px`,
          end: () => `+=${horizontalDistance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => setActiveProject(trigger.progress)
        }
      });
      setActiveProject(0);
      const trigger = tween.scrollTrigger;
      const onTrackFocus = (event) => {
        const card = event.target.closest(".work-item");
        const distance = horizontalDistance();
        if (!card || !trigger || distance <= 0) return;
        const progress = Math.max(0, Math.min(1, card.offsetLeft / distance));
        smoothScroll.scrollTo(trigger.start + progress * (trigger.end - trigger.start), {
          immediate: true,
          force: true
        });
      };
      workTrack.addEventListener("focusin", onTrackFocus);
      return () => {
        workTrack.removeEventListener("focusin", onTrackFocus);
        window.gsap.set(workTrack, { clearProps: "transform" });
        workSection.classList.add("work-static");
        workItems.forEach((item) => item.classList.remove("is-active"));
        workActiveIndex = -1;
        if (workCurrent) workCurrent.textContent = "01";
      };
    });
    window.ScrollTrigger.refresh();
  }

  let scrollQueued = false;
  let lastScrollY = Number.NaN;
  let activeSection = "";
  function updateScrollState(force) {
    if (!force && scrollY === lastScrollY) return;
    lastScrollY = scrollY;
    const maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, scrollY / maxScroll)})`;
    const marker = innerHeight * 0.36;
    let active = "";
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) active = section.id;
    }
    if (active !== activeSection) {
      navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${active}`));
      activeSection = active;
    }
  }

  function onScroll() {
    if (smoothScroll) return;
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      updateScrollState(false);
    });
  }

  setupWorkReel();
  if (smoothScroll) {
    smoothScroll.on("scroll", () => {
      if (hasScrollTrigger) window.ScrollTrigger.update();
      updateScrollState(false);
    });
    if (hasScrollTrigger) {
      window.gsap.ticker.add((time) => smoothScroll.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const frame = (time) => {
        smoothScroll.raf(time);
        updateScrollState(false);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  } else {
    addEventListener("scroll", onScroll, { passive: true });
  }
  addEventListener("resize", () => {
    updateScrollState(true);
    window.ScrollTrigger?.refresh();
  }, { passive: true });
  updateScrollState(true);
  if (hasScrollTrigger) addEventListener("load", () => window.ScrollTrigger.refresh(), { once: true });

  // Elements rise into view once, with a progressive fallback for older browsers.
  const revealElements = [...document.querySelectorAll("[data-reveal]")];
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("in-view"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.children].filter((el) => el.hasAttribute("data-reveal"));
        const index = Math.max(0, siblings.indexOf(entry.target));
        entry.target.style.transitionDelay = `${Math.min(index * 75, 300)}ms`;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -45px 0px" });
    revealElements.forEach((element) => revealObserver.observe(element));
  }

  // Small, efficient particle field forming the owner's name; the pointer gently parts it.
  const canvas = document.getElementById("heroParticles");
  if (canvas && !reduceMotion) {
    const context = canvas.getContext("2d", { alpha: true });
    if (context) {
      let width = 0, height = 0, points = [], pointerX = -1000, pointerY = -1000, frame = 0, visible = true;
      const offscreen = document.createElement("canvas");
      const offContext = offscreen.getContext("2d", { willReadFrequently: true });
      function buildPoints() {
        const bounds = canvas.getBoundingClientRect();
        width = Math.round(bounds.width); height = Math.round(bounds.height);
        if (!width || !height || !offContext) return;
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        offscreen.width = width; offscreen.height = height;
        offContext.clearRect(0, 0, width, height);
        const mobile = width < 700;
        const fontSize = Math.min(mobile ? width * .13 : width * .105, mobile ? 68 : 168);
        offContext.font = `900 ${fontSize}px 'Barlow Condensed', Impact, sans-serif`;
        offContext.textBaseline = "middle";
        offContext.fillStyle = "white";
        offContext.globalAlpha = .9;
        offContext.fillText("MAHEENDRA", mobile ? 12 : width * .045, mobile ? height * .19 : height * .24, width * .82);
        const image = offContext.getImageData(0, 0, width, height).data;
        const gap = mobile ? 7 : 9;
        points = [];
        for (let y = 0; y < height; y += gap) {
          for (let x = 0; x < width; x += gap) {
            if (image[(y * width + x) * 4 + 3] > 100) {
              points.push({ x, y, ox: x, oy: y, vx: 0, vy: 0, r: Math.random() * 1.1 + .7 });
            }
          }
        }
        paint();
      }
      function paint() {
        if (!context) return;
        context.clearRect(0, 0, width, height);
        points.forEach((point) => {
          const dx = point.x - pointerX, dy = point.y - pointerY;
          const distance = Math.hypot(dx, dy);
          if (distance < 76) {
            const push = (76 - distance) / 76 * .75;
            point.vx += (dx / (distance || 1)) * push;
            point.vy += (dy / (distance || 1)) * push;
          }
          point.vx += (point.ox - point.x) * .025;
          point.vy += (point.oy - point.y) * .025;
          point.vx *= .84; point.vy *= .84;
          point.x += point.vx; point.y += point.vy;
          context.fillStyle = Math.hypot(point.x - point.ox, point.y - point.oy) > 2 ? "#f08b6e" : "rgba(242,239,232,.24)";
          context.beginPath(); context.arc(point.x, point.y, point.r, 0, Math.PI * 2); context.fill();
        });
        frame = visible ? requestAnimationFrame(paint) : 0;
      }
      const hero = canvas.parentElement;
      hero.addEventListener("pointermove", (event) => {
        const rect = canvas.getBoundingClientRect(); pointerX = event.clientX - rect.left; pointerY = event.clientY - rect.top;
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { pointerX = pointerY = -1000; });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !frame) frame = requestAnimationFrame(paint);
          if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
        }).observe(hero);
      }
      let resizeTimer;
      addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(buildPoints, 160); }, { passive: true });
      if (document.fonts?.ready) document.fonts.ready.then(buildPoints); else buildPoints();
    }
  }

  // Certificate filters keep every scan available while making the archive easier to browse.
  const certificateCards = [...document.querySelectorAll(".certificate-card")];
  const certificateFilters = [...document.querySelectorAll(".cert-filter")];
  const certificateCount = document.getElementById("certificateCount");
  certificateFilters.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      certificateFilters.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      let visible = 0;
      certificateCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.hidden = !show;
        if (show) visible++;
      });
      if (certificateCount) {
        certificateCount.textContent = filter === "all" ? `Showing all ${visible} certificates` : `Showing ${visible} ${filter} ${visible === 1 ? "certificate" : "certificates"}`;
      }
    });
  });

  // Local time display stays correct for visitors in any time zone.
  const clock = document.getElementById("istClock");
  if (clock) {
    const formatter = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => { clock.textContent = formatter.format(new Date()); };
    tick(); setInterval(tick, 30000);
  }

  onScroll();
})();
