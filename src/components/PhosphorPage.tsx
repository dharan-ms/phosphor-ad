import { MEDIA, GRAIN_SVG } from "../lib/media";
import {
  ArrowDown,
  ArrowRight,
  IconChat,
  IconPlay,
  IconX,
  PixelFace,
} from "./Icons";

const OFFER = [
  {
    num: "01",
    word: "64K",
    copy: "BUILDERS ALREADY SHIPPING / WORLDS ON OPEN CREATIVE RAILS.",
  },
  {
    num: "02",
    word: "OPEN",
    copy: "EVERY TOOL IS FORKABLE. / TAKE IT APART, MAKE IT YOURS.",
  },
  {
    num: "03",
    word: "1UP",
    copy: "DROP A COIN, RUN ANY WORLD / THE COMMUNITY HAS BUILT.",
  },
  {
    num: "04",
    word: "CREW",
    copy: "900+ MAKERS SWAPPING CODE, / SPRITES AND SOUND EVERY WEEK.",
  },
] as const;

const POSTERS = [
  { title: "RAM RIDERS", crew: "Crew of 12", crop: "ram-riders" },
  { title: "BIT FOREST", crew: "Crew of 8", crop: "bit-forest" },
  { title: "SIGNAL LOST", crew: "Crew of 5", crop: "signal-lost" },
  { title: "NULL ISLAND", crew: "Crew of 9", crop: "null-island" },
  { title: "RAM RIDERS II", crew: "Crew of 15", crop: "ram-riders" },
  { title: "BIT FOREST: ROOTS", crew: "Crew of 6", crop: "bit-forest" },
] as const;

const MARQUEE =
  "BIT FOREST / KERNEL KIDS / NULL ISLAND / RAM RIDERS / SIGNAL LOST / BYTE HARBOR / SPRITE CLUB /";

function OfferPanel({
  num,
  word,
  copy,
  index,
}: {
  num: string;
  word: string;
  copy: string;
  index: number;
}) {
  return (
    <div className="how-panel" data-panel={index}>
      <div className="panel-label" data-decode data-stagger="0.0125">
        / WHAT WE OFFER
      </div>
      <div className="panel-rule">
        <div className="slash-indicator" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`slash${i <= index ? " on" : ""}`} />
          ))}
        </div>
      </div>
      <button type="button" className="panel-scroll" data-scroll-next={index}>
        <span data-decode data-stagger="0.0125">
          SCROLL DOWN <ArrowDown />
        </span>
      </button>
      <div className="panel-rule-2" />
      <div className="panel-grid">
        <div className="panel-num" data-decode data-stagger="0.0125">
          {num}
        </div>
        <div>
          <div className="panel-word" data-decode data-stagger="0.1">
            {word}
          </div>
          <div className="panel-copy" data-decode data-stagger="0.0125">
            {copy.split(" / ").map((line, i, arr) => (
              <span key={line}>
                {line}
                {i < arr.length - 1 ? (
                  <>
                    {" "}
                    / <br />
                  </>
                ) : null}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhosphorPage() {
  return (
    <>
      <div className="loader" id="loader">
        <div className="loader-inner" id="loader-inner">
          <div className="loader-row">
            <span className="loader-brand">PHOSPHOR</span>
            <span className="loader-pct" id="loader-pct">
              0%
            </span>
          </div>
          <div className="loader-bar" id="loader-bar">
            {Array.from({ length: 25 }, (_, i) => (
              <span className="loader-seg" key={i} />
            ))}
          </div>
          <div className="loader-line" id="loader-line">
            BOOTING ...
          </div>
        </div>
      </div>

      <nav className="nav" id="nav">
        <div className="nav-left">
          <a
            href="#top"
            className="nav-logo"
            id="nav-logo"
            data-transition-scramble
            data-stagger="0.04"
            data-hover-scramble
          >
            PHOSPHOR
          </a>
          <div
            className="nav-powered"
            data-transition-scramble
            data-stagger="0.0125"
          >
            POWERED BY
            <br />
            THE OPEN CREATIVE WEB
          </div>
        </div>

        <div className="nav-center" id="menu-root">
          <button type="button" className="menu-tab" id="menu-tab" aria-expanded="false">
            <span className="menu-burger" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span data-transition-scramble data-stagger="0.04" data-hover-scramble>
              MENU
            </span>
          </button>
          <div className="menu-drop" id="menu-drop">
            <button type="button" className="menu-row" data-nav-target="top">
              <span data-menu-scramble>/ HOME</span>
              <span data-menu-scramble>00</span>
            </button>
            <button type="button" className="menu-row" data-nav-target="offer">
              <span data-menu-scramble>/ WHAT WE OFFER</span>
              <span data-menu-scramble>01</span>
            </button>
            <button type="button" className="menu-row" data-nav-target="credits">
              <span data-menu-scramble>/ SOURCE CREDITS</span>
              <span data-menu-scramble>02</span>
            </button>
          </div>
        </div>

        <a
          href="#offer"
          className="nav-explore"
          id="nav-explore"
          data-transition-scramble
          data-stagger="0.03"
          data-hover-scramble
        >
          <span className="nav-explore-label">EXPLORE </span>
          <ArrowRight />
        </a>
      </nav>

      <div className="community-pill" id="community-pill">
        <span
          className="community-pill-label"
          data-transition-scramble
          data-stagger="0.0125"
        >
          JOIN OUR COMMUNITY:
        </span>
        <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">
          <IconX />
        </a>
        <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="Video">
          <IconPlay />
        </a>
        <a href="https://discord.com" target="_blank" rel="noreferrer" aria-label="Chat">
          <IconChat />
        </a>
      </div>

      <div className="cursor-bubble" id="cursor-bubble" aria-hidden="true">
        <div className="cursor-bubble-inner">
          <span className="cursor-dot" />
          <span id="cursor-bubble-text">CLICK TO ENTER</span>
        </div>
      </div>

      <header className="home-header" id="home-header">
        <div className="hero-loop" id="hero-loop">
          <video
            id="hero-loop-video"
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            poster={MEDIA.heroPoster}
            src={MEDIA.heroLoop}
          />
        </div>
        <div
          className="hero-grain"
          style={{ ["--grain" as string]: `url("${GRAIN_SVG}")` }}
        />
        <div className="crt-boot" id="crt-boot" />
        <button
          type="button"
          className="hero-click"
          id="hero-click"
          data-cursor-bubble-text="Click to enter"
          aria-label="Enter"
        />
        <div className="dive-wrap" id="dive-wrap">
          <video id="dive-video" muted playsInline preload="auto" src={MEDIA.dive} />
          <video
            id="return-video"
            muted
            playsInline
            preload="auto"
            src={MEDIA.returnVid}
            style={{ display: "none" }}
          />
          <div className="dive-shade" id="dive-shade" />
        </div>
        <div className="hero-ui">
          <h1 className="hero-headline" id="hero-headline">
            <span
              className="line"
              data-transition-scramble
              data-stagger="0.075"
              data-headline-line="1"
            >
              COMPILING
            </span>
            <span
              className="line"
              data-transition-scramble
              data-stagger="0.075"
              data-headline-line="2"
            >
              CULTURE
            </span>
          </h1>
          <p
            className="hero-corner"
            id="hero-corner"
            data-transition-scramble
            data-stagger="0.0125"
          >
            A CREATIVE COMMUNITY BUILDING
            <br />
            TOMORROW&apos;S WORLDS WITH
            <br />
            OPEN TOOLS AND SHARED KNOWLEDGE.
          </p>
          <button type="button" className="hero-skip" id="hero-skip">
            <span data-transition-scramble data-stagger="0.03" data-hover-scramble>
              SKIP INTRO <ArrowRight />
            </span>
          </button>
          <div className="hero-hairline" id="hero-hairline" />
        </div>
      </header>

      <main id="top">
        <div className="stage-wrap" id="stage-wrap">
          <div className="stage" id="stage">
            <div className="crt-bg" />
            <div className="crt-flicker" />
            <p className="about-statement" id="about-statement">
              <span className="about-inner">
                <span className="brand" data-about data-stagger="0.015">
                  PHOSPHOR
                </span>{" "}
                <span data-about data-stagger="0.015">
                  <ArrowRight /> TURNS OPEN <PixelFace /> CREATIVE TOOLS{" "}
                  <ArrowRight /> INTO WORLDS ANYONE CAN BUILD.
                </span>
              </span>
            </p>
            <div className="scene-3d" id="scene-3d">
              <canvas id="pc-canvas" />
            </div>
            <div className="mobile-track" id="mobile-track">
              <div className="mobile-track-inner" id="mobile-track-inner" />
            </div>
          </div>

          <div className="stage-scroll" id="stage-scroll">
            <div className="stage-spacer" />
            <div className="how-wrap" id="offer">
              {OFFER.map((item, i) => (
                <div
                  key={item.num}
                  className={`how-step${i === 0 ? " step-1" : ""}`}
                  data-step={i}
                >
                  <OfferPanel {...item} index={i} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="credits" id="credits">
          <h2 className="credits-heading" data-decode data-stagger="0.06">
            SOURCE CREDITS
          </h2>
          <div className="marquee" id="marquee">
            <div className="marquee-track" id="marquee-track">
              <div className="marquee-copy" id="marquee-copy">
                {MARQUEE.split(" / ").filter(Boolean).map((item) => (
                  <span className="marquee-item" key={item}>
                    {item} <span className="slash">/</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="carousel-wrap">
            <div
              className="flickity-carousel"
              id="poster-carousel"
              data-cursor-bubble-text="Drag"
            >
              {POSTERS.map((p) => (
                <div className="poster-cell" key={p.title}>
                  <div className={`poster-card ${p.crop}`} />
                  <div className="poster-meta">
                    <span>{p.title}</span>
                    <span>{p.crew}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
