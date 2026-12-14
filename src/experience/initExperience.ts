import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import Lenis from "lenis";
import Flickity from "flickity";
import "flickity/dist/flickity.min.css";
import {
  decode,
  easeInOutQuart,
  hideChars,
  hoverScramble,
  prefersReducedMotion,
  setVh,
  showFull,
  smoothstep,
  splitText,
} from "../lib/text";
import { createPcScene, type PcSceneApi } from "./pcScene";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

type HeroState = "idle" | "diving" | "gone" | "returning";

export async function initExperience() {
  const reduced = prefersReducedMotion();
  setVh();
  history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  const lenis = new Lenis({ duration: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  // Split transition / decode / menu / about texts
  document
    .querySelectorAll<HTMLElement>(
      "[data-transition-scramble], [data-decode], [data-about], [data-menu-scramble], [data-hover-scramble]",
    )
    .forEach((el) => splitText(el));

  document.querySelectorAll<HTMLElement>("[data-hover-scramble]").forEach((el) => {
    el.addEventListener("mouseenter", () => hoverScramble(el));
  });

  // ---------- Cursor bubble ----------
  const bubble = document.getElementById("cursor-bubble")!;
  const bubbleText = document.getElementById("cursor-bubble-text")!;
  const mouse = { x: 0, y: 0 };
  const pos = { x: 0, y: 0 };
  let bubbleSpeed = 0.15;
  let bubbleVisible = false;
  const touchish =
    "ontouchstart" in window || window.matchMedia("(pointer: coarse)").matches;

  const updateBubbleVisibility = (show: boolean, text?: string) => {
    if (touchish || window.innerWidth < 991) {
      bubble.classList.remove("visible");
      bubbleVisible = false;
      return;
    }
    if (show && text) {
      bubbleText.textContent = text.toUpperCase();
      if (!reduced) {
        gsap.fromTo(
          bubbleText,
          { scrambleText: { text: text.toUpperCase(), chars: "01", speed: 0.8 } },
          {
            duration: 0.8,
            delay: 0.4,
            scrambleText: { text: text.toUpperCase(), chars: "01", speed: 0.8 },
          },
        );
      }
      bubble.classList.add("visible");
      bubbleVisible = true;
    } else {
      bubble.classList.remove("visible");
      bubbleVisible = false;
    }
  };

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    const hit = (e.target as Element | null)?.closest?.("[data-cursor-bubble-text]");
    if (hit) {
      const t = hit.getAttribute("data-cursor-bubble-text") || "";
      if (!bubbleVisible || bubbleText.textContent !== t.toUpperCase()) {
        updateBubbleVisibility(true, t);
      }
    } else if (bubbleVisible) {
      updateBubbleVisibility(false);
    }
  });

  gsap.ticker.add((_, deltaRatio) => {
    const dt = 1 - Math.pow(1 - bubbleSpeed, deltaRatio);
    pos.x += (mouse.x - pos.x) * dt;
    pos.y += (mouse.y - pos.y) * dt;
    bubble.style.left = `${pos.x}px`;
    bubble.style.top = `${pos.y}px`;
  });

  // ---------- Menu ----------
  const menuTab = document.getElementById("menu-tab")!;
  const menuDrop = document.getElementById("menu-drop")!;
  const menuRoot = document.getElementById("menu-root")!;
  let menuOpen = false;

  const openMenu = () => {
    menuOpen = true;
    menuDrop.classList.add("open");
    menuTab.setAttribute("aria-expanded", "true");
    menuDrop.querySelectorAll<HTMLElement>("[data-menu-scramble]").forEach((el) => {
      hideChars(el);
    });
    window.setTimeout(() => {
      let i = 0;
      menuDrop.querySelectorAll<HTMLElement>("span.c").forEach((c) => {
        window.setTimeout(() => {
          gsap.set(c, { opacity: 1 });
          if (!reduced) {
            gsap.to(c, {
              duration: 0.3,
              scrambleText: {
                text: c.dataset.o ?? "",
                speed: 0,
                chars: "01",
                tweenLength: false,
                revealDelay: 0.2,
              },
            });
          }
        }, 20 * i);
        i++;
      });
    }, 400);
  };
  const closeMenu = () => {
    menuOpen = false;
    menuDrop.classList.remove("open");
    menuTab.setAttribute("aria-expanded", "false");
  };
  menuTab.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
  menuRoot.addEventListener("mouseleave", () => closeMenu());
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  // ---------- CRT boot text ----------
  const bootEl = document.getElementById("crt-boot")!;
  let bootGen = 0;
  const placeBoot = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = Math.max(vw / 1920, vh / 1080);
    const ox = (vw - 1920 * s) / 2;
    const oy = (vh - 1080 * s) / 2;
    bootEl.style.left = `${ox + (790 + 30) * s}px`;
    bootEl.style.top = `${oy + (368 + 40) * s}px`;
    bootEl.style.fontSize = `${Math.max(7, 19 * s)}px`;
  };
  placeBoot();

  const typeBoot = async () => {
    const gen = ++bootGen;
    const lines = [
      "> booting creative tools...",
      "> loading community...",
      "> ready.",
    ];
    bootEl.innerHTML = "";
    bootEl.style.opacity = "1";
    for (const line of lines) {
      if (gen !== bootGen) return;
      const row = document.createElement("div");
      bootEl.appendChild(row);
      for (let i = 0; i < line.length; i++) {
        if (gen !== bootGen) return;
        const ch = line[i];
        if (i === 0) {
          row.innerHTML += `<span class="prompt">${ch}</span>`;
        } else {
          row.appendChild(document.createTextNode(ch));
        }
        row.querySelector(".caret")?.remove();
        const caret = document.createElement("span");
        caret.className = "caret";
        caret.textContent = "_";
        row.appendChild(caret);
        await sleep(34);
      }
      await sleep(260);
    }
  };

  // ---------- Loader ----------
  const loader = document.getElementById("loader")!;
  const loaderInner = document.getElementById("loader-inner")!;
  const loaderPct = document.getElementById("loader-pct")!;
  const loaderLine = document.getElementById("loader-line")!;
  const segs = Array.from(document.querySelectorAll(".loader-seg"));

  const runLoader = () =>
    new Promise<void>((resolve) => {
      if (reduced) {
        gsap.to(loader, {
          autoAlpha: 0,
          duration: 0.2,
          onComplete: () => {
            loader.remove();
            resolve();
          },
        });
        return;
      }
      const obj = { n: 0 };
      gsap.to(loaderInner, { opacity: 1, duration: 0.5 });
      gsap.to(obj, {
        n: 100,
        delay: 0.3,
        duration: 2.2,
        ease: "none",
        onUpdate: () => {
          loaderPct.textContent = `${Math.round(obj.n)}%`;
        },
      });
      gsap.set(segs, { opacity: 1, delay: 0.6, stagger: 0.075 });
      gsap.to(loaderLine, {
        delay: 1.6,
        duration: 0.8,
        scrambleText: { text: "Booting creative web ...", speed: 0.8 },
      });
      gsap.to(loaderInner, { scale: 0.5, duration: 1.4, delay: 2.6, ease: "power4.in" });
      gsap.to(loader, {
        autoAlpha: 0,
        duration: 0.8,
        delay: 3.0,
        ease: "power2.inOut",
        onComplete: () => {
          loader.remove();
          resolve();
        },
      });
    });

  // ---------- Hero / dive ----------
  const homeHeader = document.getElementById("home-header")!;
  const heroLoop = document.getElementById("hero-loop")!;
  const loopVideo = document.getElementById("hero-loop-video") as HTMLVideoElement;
  const diveWrap = document.getElementById("dive-wrap")!;
  const diveVideo = document.getElementById("dive-video") as HTMLVideoElement;
  const returnVideo = document.getElementById("return-video") as HTMLVideoElement;
  const diveShade = document.getElementById("dive-shade")!;
  const heroClick = document.getElementById("hero-click")!;
  const heroCorner = document.getElementById("hero-corner")!;
  const heroSkip = document.getElementById("hero-skip")!;
  const heroHairline = document.getElementById("hero-hairline")!;
  const line1 = document.querySelector<HTMLElement>('[data-headline-line="1"]')!;
  const line2 = document.querySelector<HTMLElement>('[data-headline-line="2"]')!;
  const aboutRoot = document.getElementById("about-statement")!;

  let heroState: HeroState = "idle";
  let canReturn = false;
  let autoDiveTimer = 0;
  let scrollUnlocked = false;

  const unlockScroll = () => {
    if (scrollUnlocked) return;
    scrollUnlocked = true;
    lenis.start();
  };

  const lockScroll = () => {
    scrollUnlocked = false;
    lenis.stop();
    lenis.scrollTo(0, { immediate: true });
  };

  const pageEnter = () => {
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true });
    void loopVideo.play().catch(() => undefined);
    window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>("[data-transition-scramble]").forEach((el) => {
        const s = parseFloat(el.dataset.stagger || "0.04");
        decode(el, { stagger: s });
      });
      window.setTimeout(() => {
        void typeBoot();
      }, 700);
      if (!reduced) {
        autoDiveTimer = window.setTimeout(() => {
          if (heroState === "idle") startDive();
        }, 4300);
      } else {
        window.setTimeout(() => {
          if (heroState === "idle") startDive(true);
        }, 600);
      }
    }, 500);
  };

  const startDive = (skipVideo = false) => {
    if (heroState !== "idle") return;
    heroState = "diving";
    window.clearTimeout(autoDiveTimer);
    heroClick.remove();
    updateBubbleVisibility(false);
    aboutRoot.querySelectorAll<HTMLElement>("[data-about]").forEach(hideChars);

    if (reduced || skipVideo) {
      showFullAbout();
      gsap.to(homeHeader, {
        autoAlpha: 0,
        duration: 0.6,
        onComplete: () => {
          homeHeader.style.display = "none";
          heroState = "gone";
          window.setTimeout(() => {
            unlockScroll();
            canReturn = true;
          }, 700);
        },
      });
      return;
    }

    diveVideo.style.display = "";
    returnVideo.style.display = "none";
    diveShade.style.opacity = "1";
    diveVideo.currentTime = 0;
    void diveVideo.play();

    gsap.to(diveWrap, { opacity: 1, duration: 0.45, ease: "sine.inOut" });
    gsap.to(diveShade, {
      opacity: 0,
      duration: 1.8,
      delay: 0.35,
      ease: "sine.inOut",
    });
    gsap.to(bootEl, { opacity: 0, duration: 0.35 });
    gsap.to(line1, { xPercent: -100, duration: 1.5, ease: "power4.in" });
    gsap.to(line2, { xPercent: 100, duration: 1.5, ease: "power4.in" });
    gsap.to([heroCorner, heroHairline, heroSkip], {
      autoAlpha: 0,
      duration: 1.5,
      ease: "power4.in",
    });
    gsap.to(bubble, { scale: 0.8, autoAlpha: 0, duration: 0.5, ease: "power4.inOut" });

    window.setTimeout(() => {
      heroLoop.style.display = "none";
      loopVideo.pause();
    }, 450 + 600);

    const dur = diveVideo.duration || 6.16;
    const aboutAt = (dur - 1.0) * 1000;

    const finishDive = (fast = false) => {
      if (heroState !== "diving") return;
      aboutRoot.querySelectorAll<HTMLElement>("[data-about]").forEach((el) => {
        if (fast) showFull(el);
        else
          decode(el, {
            duration: 0.15,
            stagger: 0.015,
            revealDelay: 0.15,
          });
      });
      gsap.to(homeHeader, {
        opacity: 0,
        duration: fast ? 0.8 : 2,
        delay: fast ? 0 : 0.5,
        ease: fast ? "power2.inOut" : "none",
        onComplete: () => {
          homeHeader.style.display = "none";
          homeHeader.style.opacity = "1";
          heroState = "gone";
          window.setTimeout(() => {
            unlockScroll();
            window.setTimeout(() => {
              canReturn = true;
            }, 700);
          }, fast ? 0 : 1500);
        },
      });
    };

    window.setTimeout(() => finishDive(false), aboutAt);

    const onTime = () => {
      if (diveVideo.currentTime > 3.2 && heroState === "diving") {
        // allow fast-forward via scroll listener
      }
    };
    diveVideo.addEventListener("timeupdate", onTime);
  };

  const showFullAbout = () => {
    aboutRoot.querySelectorAll<HTMLElement>("[data-about]").forEach(showFull);
    gsap.to(aboutRoot, { autoAlpha: 1, duration: 1, ease: "power4.inOut" });
  };

  const skipIntro = () => {
    if (heroState !== "idle" && heroState !== "diving") return;
    window.clearTimeout(autoDiveTimer);
    heroState = "gone";
    unlockScroll();
    canReturn = true;
    showFullAbout();
    gsap.to([heroLoop, line1, line2, heroCorner, heroSkip, bubble, homeHeader], {
      autoAlpha: 0,
      duration: 1,
      ease: "power4.inOut",
      onComplete: () => {
        homeHeader.style.display = "none";
      },
    });
  };

  const returnToHero = () => {
    if (!canReturn || heroState !== "gone") return;
    if (lenis.scroll > 2) return;
    heroState = "returning";
    canReturn = false;
    lockScroll();

    homeHeader.style.display = "";
    gsap.set(homeHeader, { autoAlpha: 1, opacity: 1 });
    heroLoop.style.display = "";
    loopVideo.pause();
    loopVideo.currentTime = 0;
    gsap.set(line1, { xPercent: -100, autoAlpha: 1 });
    gsap.set(line2, { xPercent: 100, autoAlpha: 1 });
    gsap.set([heroCorner, heroSkip, bootEl], { autoAlpha: 0 });

    if (reduced) {
      gsap.set([line1, line2], { xPercent: 0 });
      gsap.set([heroCorner, heroSkip], { autoAlpha: 1 });
      restoreClick();
      heroState = "idle";
      return;
    }

    diveWrap.style.opacity = "1";
    diveVideo.style.display = "none";
    returnVideo.style.display = "";
    diveShade.style.opacity = "0";
    returnVideo.currentTime = 1.0;
    returnVideo.playbackRate = 1.4;
    void returnVideo.play();

    const duration = returnVideo.duration || 6.16;
    const rd = (duration - 1.0) / 1.4;

    window.setTimeout(() => {
      gsap.to(diveShade, { opacity: 1, duration: 1.6, ease: "sine.inOut" });
    }, Math.max(0, (rd - 1.7) * 1000));

    window.setTimeout(() => {
      void loopVideo.play();
      gsap.to([line1, line2], { xPercent: 0, duration: 1.5, ease: "power4.out" });
      gsap.to([heroCorner, heroSkip], { autoAlpha: 1, duration: 0.8 });
      decode(heroCorner, { stagger: 0.0125 });
      gsap.to(bootEl, { opacity: 1, duration: 0.4 });
      void typeBoot();
      restoreClick();
      heroState = "idle";
      autoDiveTimer = window.setTimeout(() => {
        if (heroState === "idle") startDive();
      }, 4300);
    }, Math.max(0, (rd - 0.55) * 1000));

    window.setTimeout(() => {
      gsap.to(diveWrap, {
        opacity: 0,
        duration: 0.45,
        ease: "sine.inOut",
      });
    }, Math.max(0, (rd - 0.45) * 1000));
  };

  const restoreClick = () => {
    if (document.getElementById("hero-click")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hero-click";
    btn.id = "hero-click";
    btn.setAttribute("data-cursor-bubble-text", "Click to enter");
    btn.setAttribute("aria-label", "Enter");
    homeHeader.insertBefore(btn, diveWrap);
    btn.addEventListener("click", () => startDive());
  };

  heroClick.addEventListener("click", () => startDive());
  heroSkip.addEventListener("click", (e) => {
    e.stopPropagation();
    skipIntro();
  });

  window.addEventListener("keydown", (e) => {
    if (heroState === "idle" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      startDive();
    }
    if (
      canReturn &&
      heroState === "gone" &&
      (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home")
    ) {
      if (lenis.scroll <= 2) returnToHero();
    }
  });

  window.addEventListener(
    "wheel",
    (e) => {
      if (heroState === "idle" && e.deltaY !== 0) {
        startDive();
        return;
      }
      if (heroState === "diving" && diveVideo.currentTime > 3.2) {
        // fast forward finish
        aboutRoot.querySelectorAll<HTMLElement>("[data-about]").forEach(showFull);
        gsap.killTweensOf(homeHeader);
        gsap.to(homeHeader, {
          opacity: 0,
          duration: 0.8,
          ease: "power2.inOut",
          onComplete: () => {
            homeHeader.style.display = "none";
            heroState = "gone";
            unlockScroll();
            window.setTimeout(() => {
              canReturn = true;
            }, 700);
          },
        });
      }
      if (canReturn && heroState === "gone" && e.deltaY < 0 && lenis.scroll <= 2) {
        returnToHero();
      }
    },
    { passive: true },
  );

  let touchY = 0;
  window.addEventListener(
    "touchstart",
    (e) => {
      touchY = e.touches[0]?.clientY ?? 0;
    },
    { passive: true },
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      const y = e.touches[0]?.clientY ?? 0;
      const dy = touchY - y;
      if (heroState === "idle" && Math.abs(dy) > 8) startDive();
      if (canReturn && heroState === "gone" && dy < -8 && lenis.scroll <= 2) returnToHero();
    },
    { passive: true },
  );

  // ---------- Navigation scroll ----------
  const scrollToTarget = (target: string | number) => {
    closeMenu();
    const go = () => {
      unlockScroll();
      if (typeof target === "number") {
        lenis.scrollTo(target, { duration: 1, easing: easeInOutQuart, force: true });
      } else if (target === "top") {
        lenis.scrollTo(0, {
          duration: 1,
          easing: easeInOutQuart,
          force: true,
          onComplete: () => returnToHero(),
        });
      } else {
        const el = document.getElementById(target);
        if (!el) return;
        if (target === "offer") {
          const howTop = el.getBoundingClientRect().top + window.scrollY;
          lenis.scrollTo(howTop + window.innerHeight, {
            duration: 1,
            easing: easeInOutQuart,
            force: true,
          });
        } else {
          lenis.scrollTo(el, { duration: 1, easing: easeInOutQuart, force: true });
        }
      }
    };
    if (heroState === "idle" || heroState === "diving") {
      startDive();
      window.setTimeout(go, 1200);
    } else go();
  };

  document.getElementById("nav-logo")!.addEventListener("click", (e) => {
    e.preventDefault();
    scrollToTarget("top");
  });
  document.getElementById("nav-explore")!.addEventListener("click", (e) => {
    e.preventDefault();
    scrollToTarget("offer");
  });
  document.querySelectorAll<HTMLElement>("[data-nav-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      scrollToTarget(btn.dataset.navTarget || "top");
    });
  });

  document.querySelectorAll<HTMLElement>("[data-scroll-next]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.scrollNext || "0", 10);
      const steps = document.querySelectorAll(".how-step");
      if (idx >= 3) {
        scrollToTarget("credits");
        return;
      }
      const next = steps[idx + 1] as HTMLElement;
      if (next) {
        lenis.scrollTo(next, { duration: 1, easing: easeInOutQuart, force: true });
      }
    });
  });

  // ---------- Panel decode ----------
  document.querySelectorAll<HTMLElement>(".how-panel").forEach((panel) => {
    ScrollTrigger.create({
      trigger: panel,
      start: "0% 90%",
      once: true,
      onEnter: () => {
        panel.querySelectorAll<HTMLElement>("[data-decode]").forEach((el) => {
          decode(el, { stagger: parseFloat(el.dataset.stagger || "0.0125") });
        });
      },
    });
  });

  ScrollTrigger.create({
    trigger: "#credits .credits-heading",
    start: "top 85%",
    once: true,
    onEnter: () => {
      const h = document.querySelector<HTMLElement>("#credits .credits-heading")!;
      decode(h, { stagger: 0.06 });
    },
  });

  // ---------- Desktop / mobile stage ----------
  const howWrap = document.getElementById("offer")!;
  const scene3d = document.getElementById("scene-3d")!;
  const mobileTrack = document.getElementById("mobile-track")!;
  const mobileInner = document.getElementById("mobile-track-inner")!;
  const panels = Array.from(document.querySelectorAll<HTMLElement>(".how-panel"));
  const desktopHomes = panels.map((p) => p.parentElement!);

  let pc: PcSceneApi | null = null;
  const canvas = document.getElementById("pc-canvas") as HTMLCanvasElement;
  const stage = document.getElementById("stage")!;
  try {
    pc = await createPcScene(canvas, stage, reduced);
  } catch (err) {
    console.warn("PC scene failed", err);
  }

  let mobileP = 0;
  let mobileCur = 0;

  const mm = gsap.matchMedia();

  mm.add("(min-width: 991px)", () => {
    // restore panels to desktop
    panels.forEach((p, i) => desktopHomes[i].appendChild(p));
    mobileTrack.style.display = "none";
    gsap.set(scene3d, { xPercent: -100 });
    gsap.set(panels[0], { xPercent: 110 });
    gsap.set(aboutRoot, { autoAlpha: 1, filter: "blur(0px)", scale: 1 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: howWrap,
        start: "0% 0%",
        end: "0% -100%",
        scrub: 0,
      },
    });
    tl.fromTo(
      panels[0],
      { xPercent: 110 },
      { xPercent: 0, ease: "power1.out", duration: 1 },
      0,
    );
    tl.to(
      aboutRoot,
      { autoAlpha: 0, filter: "blur(0.5em)", scale: 0.8, ease: "none", duration: 0.75 },
      0,
    );
    tl.fromTo(
      scene3d,
      { xPercent: -100 },
      { xPercent: 0, ease: "power1.out", duration: 1 },
      0,
    );

    const st = ScrollTrigger.create({
      trigger: howWrap,
      start: "top top",
      end: "bottom bottom",
      onUpdate: () => {
        const top = howWrap.getBoundingClientRect().top;
        const P = -top / window.innerHeight;
        pc?.setProgress(P);
      },
    });
    return () => {
      tl.kill();
      st.kill();
    };
  });

  mm.add("(max-width: 990px)", () => {
    mobileTrack.style.display = "block";
    panels.forEach((p) => mobileInner.appendChild(p));
    // expand how steps to 4 viewports after spacer for mobile track paging
    howWrap.querySelectorAll(".how-step").forEach((s, i) => {
      (s as HTMLElement).style.height = "100vh";
      if (i === 0) (s as HTMLElement).classList.remove("step-1");
    });
    // add extra scroll room: 4 panels
    const extra = document.createElement("div");
    extra.style.height = "300vh";
    extra.id = "mobile-extra-scroll";
    howWrap.appendChild(extra);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: howWrap,
        start: "0% 0%",
        end: "0% -100%",
        scrub: 0,
      },
    });
    tl.fromTo(
      mobileTrack,
      { yPercent: 100 },
      { yPercent: 0, ease: "power1.out", duration: 1 },
      0,
    );
    tl.to(
      aboutRoot,
      { autoAlpha: 0, filter: "blur(0.5em)", scale: 0.8, ease: "none", duration: 0.75 },
      0,
    );
    tl.fromTo(
      scene3d,
      { xPercent: -100 },
      { xPercent: 0, ease: "power1.out", duration: 1 },
      0,
    );

    let lastActive = -1;
    const st = ScrollTrigger.create({
      trigger: howWrap,
      start: "top top",
      end: "bottom bottom",
      onUpdate: () => {
        const top = howWrap.getBoundingClientRect().top;
        const P = -top / window.innerHeight;
        pc?.setProgress(P);
        const seg = Math.floor(P - 1);
        const f = P - 1 - seg;
        const target =
          Math.min(3, Math.max(0, seg + smoothstep(Math.min(1, Math.max(0, (f - 0.18) / 0.64)))));
        mobileP = target;
        if (Math.round(mobileCur) !== lastActive) {
          lastActive = Math.round(mobileCur);
          const panel = panels[lastActive];
          panel?.querySelectorAll<HTMLElement>("[data-decode]").forEach((el) => {
            if (el.getAttribute("data-decoded-m") === "1") return;
            el.setAttribute("data-decoded-m", "1");
            decode(el, { stagger: parseFloat(el.dataset.stagger || "0.0125") });
          });
        }
      },
    });

    const tickMobile = gsap.ticker.add((_, deltaRatio) => {
      const dt = 16.7 * deltaRatio;
      const k = 1 - Math.pow(0.88, dt / 16.7);
      mobileCur += (mobileP - mobileCur) * k;
      mobileInner.style.transform = `translate3d(${-mobileCur * 25}%,0,0)`;
    });

    return () => {
      tl.kill();
      st.kill();
      gsap.ticker.remove(tickMobile);
      document.getElementById("mobile-extra-scroll")?.remove();
      howWrap.querySelectorAll(".how-step").forEach((s, i) => {
        (s as HTMLElement).style.height = "";
        if (i === 0) (s as HTMLElement).classList.add("step-1");
      });
    };
  });

  // ---------- Marquee ----------
  const marquee = document.getElementById("marquee")!;
  const track = document.getElementById("marquee-track")!;
  const copy = document.getElementById("marquee-copy")!;
  const clone = copy.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  track.appendChild(clone);

  const setupMarquee = () => {
    const contentW = copy.offsetWidth;
    const ww = window.innerWidth;
    let dur = 22 * (contentW / Math.max(1, ww));
    if (ww <= 540) dur *= 0.25;
    else if (ww <= 1024) dur *= 0.5;
    gsap.killTweensOf(track);
    gsap.set(track, { xPercent: 50 });
    const loop = gsap.to(track, {
      xPercent: -100,
      duration: dur,
      ease: "none",
      repeat: -1,
    });
    loop.totalProgress(0.5);
    loop.pause();
    return loop;
  };
  let marqueeTween = setupMarquee();

  ScrollTrigger.create({
    trigger: marquee,
    start: "top bottom",
    end: "bottom top",
    onEnter: () => marqueeTween.play(),
    onEnterBack: () => marqueeTween.play(),
    onLeave: () => marqueeTween.pause(),
    onLeaveBack: () => marqueeTween.pause(),
    onUpdate: (self) => {
      marqueeTween.timeScale(self.direction);
    },
  });

  gsap.fromTo(
    marquee,
    { x: "10vw" },
    {
      x: "-10vw",
      ease: "none",
      scrollTrigger: {
        trigger: marquee,
        start: "top bottom",
        end: "bottom top",
        scrub: 0,
      },
    },
  );

  // ---------- Flickity carousel ----------
  const carouselEl = document.getElementById("poster-carousel")!;
  const flkty = new Flickity(carouselEl, {
    watchCSS: true,
    contain: false,
    wrapAround: false,
    dragThreshold: 10,
    prevNextButtons: false,
    pageDots: false,
    cellAlign: "center",
    selectedAttraction: 0.015,
    friction: 0.25,
    percentPosition: true,
    initialIndex: 1,
  });

  const transformCells = () => {
    const W = window.innerWidth;
    flkty.slides.forEach((slide, i) => {
      const cell = flkty.cells[i].element as HTMLElement;
      const x =
        flkty.x < 0 ? slide.target - Math.abs(flkty.x) : slide.target + flkty.x;
      const scale = piecewise(x, [-W, 0, W], [0.5, 1, 0.5]);
      const rot = piecewise(x, [-W, 0, W], [-45, 0, 45]);
      cell.style.transform = `scale(${scale}) perspective(${W}px) rotateY(${rot}deg)`;
    });
  };
  flkty.on("scroll", transformCells);
  flkty.on("dragStart", () => {
    bubbleSpeed = 0.75;
  });
  flkty.on("dragEnd", () => {
    bubbleSpeed = 0.15;
  });
  transformCells();

  let wheelLock = false;
  let wheelQueued: 1 | -1 | 0 = 0;
  carouselEl.addEventListener(
    "wheel",
    (e) => {
      const dir = e.deltaY > 0 ? 1 : -1;
      const atStart = flkty.selectedIndex === 0 && dir < 0;
      const atEnd = flkty.selectedIndex === flkty.cells.length - 1 && dir > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      if (wheelLock) {
        wheelQueued = dir;
        return;
      }
      wheelLock = true;
      flkty.select(flkty.selectedIndex + dir);
      window.setTimeout(() => {
        wheelLock = false;
        if (wheelQueued) {
          const q = wheelQueued;
          wheelQueued = 0;
          const next = flkty.selectedIndex + q;
          if (next >= 0 && next < flkty.cells.length) flkty.select(next);
        }
      }, 500);
    },
    { passive: false },
  );

  // ---------- Resize ----------
  window.addEventListener("resize", () => {
    setVh();
    placeBoot();
    pc?.resize();
    marqueeTween = setupMarquee();
    transformCells();
    updateBubbleVisibility(false);
  });

  // Start
  await runLoader();
  pageEnter();

  return () => {
    pc?.dispose();
    flkty.destroy();
    lenis.destroy();
    mm.revert();
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function piecewise(x: number, xs: number[], ys: number[]) {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
      return ys[i] + (ys[i + 1] - ys[i]) * t;
    }
  }
  return ys[ys.length - 1];
}
