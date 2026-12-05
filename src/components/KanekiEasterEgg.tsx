"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const REVEAL_CLICK_COUNT = 11;

export function KanekiEasterEgg() {
  const clicks = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [imageReady, setImageReady] = useState(false);

  function revealOnEleventhClick() {
    clicks.current += 1;
    if (clicks.current !== REVEAL_CLICK_COUNT) return;

    dialog.current?.showModal();
    setRevealed(true);
  }

  function reset() {
    clicks.current = 0;
    setRevealed(false);
    setImageReady(false);
  }

  return (
    <>
      <h1 className="text-[clamp(2.35rem,10vw,2.8rem)] font-semibold leading-[0.92] tracking-[-0.065em] text-ink sm:text-[clamp(2.8rem,6vw,5.4em)]">
        <button
          type="button"
          className="cursor-pointer select-none rounded-sm text-left [touch-action:manipulation]"
          onClick={revealOnEleventhClick}
        >
          dcbuilder.eth
        </button>
      </h1>
      <dialog
        ref={dialog}
        aria-label="Kaneki Easter egg"
        className="kaneki-reveal fixed inset-0 m-auto max-h-none max-w-none overflow-visible bg-transparent p-0"
        onClose={reset}
      >
        <button
          type="button"
          aria-label="Close Kaneki Easter egg"
          className="absolute top-0 right-0 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-neutral-950/85 text-white ring-1 ring-white/30 hover:bg-neutral-800"
          onClick={() => dialog.current?.close()}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
        {revealed && (
          <Image
            src="/kaneki-hero.png"
            alt="Ken Kaneki"
            width={1254}
            height={1254}
            sizes="min(calc(100vw - 2rem), 82vh, 48rem)"
            loading="eager"
            draggable={false}
            className="kaneki-reveal-image h-auto w-full"
            data-ready={imageReady}
            onLoad={() => setImageReady(true)}
          />
        )}
      </dialog>
    </>
  );
}
