"use client";

import Image from "next/image";
import { useId, useRef, useState, type ReactNode } from "react";

const REVEAL_CLICK_COUNT = 11;

export function KanekiEasterEgg({ children }: { children: ReactNode }) {
  const artworkId = useId();
  const clicks = useRef(0);
  const title = useRef<HTMLButtonElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const artworkMotion = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [closing, setClosing] = useState(false);

  function activateTitle() {
    if (imageReady) {
      void closeArtwork();
      return;
    }

    clicks.current += 1;
    if (clicks.current === REVEAL_CLICK_COUNT) setRevealed(true);
  }

  function showArtwork() {
    setImageReady(true);
    if (window.matchMedia("(width < 64rem)").matches) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      artwork.current?.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "instant" : "smooth" });
    }
  }

  function reset() {
    clicks.current = 0;
    setClosing(false);
    setRevealed(false);
    setImageReady(false);
    const activeElement = document.activeElement;
    if (activeElement === document.body || artwork.current?.contains(activeElement)) {
      title.current?.focus();
    }
  }

  async function closeArtwork() {
    if (closing) return;
    setClosing(true);

    // Reverse the running reveal so dismissal also works mid-animation.
    const animations = [
      ...(artworkMotion.current?.getAnimations() ?? []),
      ...(intro.current?.getAnimations() ?? []),
    ];
    for (const animation of animations) animation.reverse();
    if (animations.length) {
      await Promise.allSettled(animations.map((animation) => animation.finished));
    }

    reset();
  }

  return (
    <div
      className="home-hero-scale home-hero-layout relative z-[1] mx-auto w-full max-w-[43em] px-4 pt-6 pb-[4.5em] sm:px-6 lg:max-w-[81em]"
      data-kaneki-visible={imageReady}
      onKeyDown={(event) => {
        if (imageReady && event.key === "Escape" && !event.defaultPrevented) void closeArtwork();
      }}
    >
      <div ref={intro} className="home-hero-panel min-w-0 rounded-[1.75em] p-5 sm:p-[1.5em]">
        <p className="mb-[1em] text-[0.92em] font-medium text-body sm:mb-[1.43em] sm:font-mono sm:text-[0.875em] sm:font-semibold sm:uppercase sm:tracking-[0.14em] sm:text-ink">
          Researcher, engineer, angel investor
        </p>
        <h1 className="text-[clamp(2.35rem,13vw,4rem)] font-semibold leading-[0.92] tracking-[-0.065em] text-ink sm:text-[clamp(2.8rem,6vw,5.4em)]">
          <button
            ref={title}
            type="button"
            aria-controls={artworkId}
            aria-expanded={imageReady}
            className="cursor-pointer select-none rounded-sm text-left [touch-action:manipulation]"
            onClick={activateTitle}
          >
            dcbuilder.eth
          </button>
        </h1>
        {children}
      </div>
      <div id={artworkId} ref={artwork} className="kaneki-artwork" hidden={!revealed}>
        {revealed && (
          <div ref={artworkMotion} className="kaneki-artwork-motion" data-ready={imageReady}>
            <div className="kaneki-artwork-area relative mx-auto max-w-[36rem] lg:max-w-[min(36em,72dvh)]">
              <Image
                src="/kaneki-hero.png"
                alt="Ken Kaneki"
                width={1254}
                height={1254}
                sizes="(min-width: 64rem) min(47vw, 72vh), (min-width: 40rem) 36rem, calc(100vw - 2rem)"
                loading="eager"
                draggable={false}
                className="h-auto w-full"
                onLoad={showArtwork}
                onError={reset}
              />
              {imageReady && !closing && (
                <button
                  type="button"
                  aria-label="Close Kaneki Easter egg"
                  className="kaneki-close pointer-events-auto absolute top-0 right-0 grid min-h-11 cursor-pointer place-items-center rounded-full bg-neutral-950/85 px-3 text-white ring-1 ring-white/30 hover:bg-neutral-800"
                  onClick={closeArtwork}
                >
                  <span className="kaneki-close-label text-sm font-medium">Hide Kaneki</span>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="kaneki-close-icon size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
