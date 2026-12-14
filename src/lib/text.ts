import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrambleTextPlugin);

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function splitText(el: Element) {
  if (el.getAttribute("data-split") === "1") return;
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (!text) return;
      const frag = document.createDocumentFragment();
      const words = text.split(/(\s+)/);
      for (const word of words) {
        if (!word) continue;
        if (/^\s+$/.test(word)) {
          frag.appendChild(document.createTextNode(word));
          continue;
        }
        const w = document.createElement("span");
        w.className = "w";
        for (const ch of word) {
          const c = document.createElement("span");
          c.className = "c";
          c.dataset.o = ch;
          c.textContent = ch;
          c.style.opacity = "0";
          w.appendChild(c);
        }
        frag.appendChild(w);
      }
      node.parentNode?.replaceChild(frag, node);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const eln = node as HTMLElement;
    if (eln.tagName === "BR" || eln.tagName === "SVG" || eln.closest("svg")) return;
    Array.from(eln.childNodes).forEach(walk);
  };
  Array.from(el.childNodes).forEach(walk);
  el.setAttribute("data-split", "1");
}

export function charsOf(el: Element): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>("span.c"));
}

export type DecodeOpts = {
  stagger?: number;
  duration?: number;
  revealDelay?: number;
  speed?: number;
  chars?: string;
};

export function decode(el: Element | Element[], opts: DecodeOpts = {}) {
  const els = Array.isArray(el) ? el : [el];
  const reduced = prefersReducedMotion();
  const S = opts.stagger ?? 0.04;
  const duration = opts.duration ?? 0.3;
  const revealDelay = opts.revealDelay ?? 0.2;
  const speed = opts.speed ?? 0;
  const chars = opts.chars ?? "01";

  for (const root of els) {
    splitText(root);
    const cs = charsOf(root);
    if (!cs.length) continue;
    if (reduced) {
      gsap.set(cs, { opacity: 1 });
      cs.forEach((c) => {
        c.textContent = c.dataset.o ?? c.textContent;
      });
      continue;
    }
    gsap.set(cs, { opacity: 1, stagger: S });
    cs.forEach((c, i) => {
      const original = c.dataset.o ?? c.textContent ?? "";
      c.textContent = original;
      gsap.to(c, {
        duration,
        delay: i * S,
        scrambleText: {
          text: original,
          speed,
          chars,
          tweenLength: false,
          revealDelay,
        },
      });
    });
  }
}

export function hoverScramble(el: Element) {
  splitText(el);
  const cs = charsOf(el);
  cs.forEach((c, i) => {
    window.setTimeout(() => {
      gsap.to(c, {
        duration: 0.3,
        scrambleText: {
          text: c.dataset.o ?? c.textContent ?? "",
          speed: 0,
          chars: "01",
          tweenLength: false,
          revealDelay: 0.2,
        },
      });
    }, 20 * i);
  });
}

export function showFull(el: Element) {
  splitText(el);
  const cs = charsOf(el);
  gsap.set(cs, { opacity: 1 });
  cs.forEach((c) => {
    c.textContent = c.dataset.o ?? c.textContent;
  });
}

export function hideChars(el: Element) {
  splitText(el);
  gsap.set(charsOf(el), { opacity: 0 });
}

export function easeInOutQuart(x: number) {
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

export function smoothstep(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

export function setVh() {
  document.documentElement.style.setProperty("--vh", `${window.innerHeight * 0.01}px`);
}
