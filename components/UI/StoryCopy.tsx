"use client";

import { TEXT_BEATS, TextBeat } from "@/lib/story";

interface StoryCopyProps {
  registerRef: (id: string) => (el: HTMLDivElement | null) => void;
}

const ALIGN_CLASSES: Record<TextBeat["align"], string> = {
  left: "items-center justify-start text-left pl-[7vw] pr-[7vw]",
  right: "items-center justify-end text-right pl-[7vw] pr-[7vw]",
  center: "items-center justify-center text-center px-[7vw]",
};

export default function StoryCopy({ registerRef }: StoryCopyProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {TEXT_BEATS.map((beat) => (
        <div
          key={beat.id}
          ref={registerRef(beat.id)}
          className={`invisible fixed inset-0 flex flex-col ${ALIGN_CLASSES[beat.align]}`}
        >
          <div className="flex max-w-[880px] flex-col gap-6">
            {beat.kicker && (
              <span
                data-kicker
                className="text-[11px] font-sans font-medium uppercase text-bronze md:text-xs"
                style={{ letterSpacing: "0.6em" }}
              >
                {beat.kicker}
              </span>
            )}

            <h2 className="font-display font-normal uppercase text-ink">
              {beat.lines.map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <span
                    data-line
                    className="block text-[13vw] leading-[0.88] tracking-tightest2 md:text-[6.4vw]"
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>

            {beat.sub && (
              <p data-sub className="max-w-md font-sans text-base text-ink/70 md:text-lg">
                {beat.sub}
              </p>
            )}

            {beat.cta && (
              <a
                data-cta
                href={beat.cta.href}
                className="pointer-events-auto mt-2 inline-flex w-fit items-center gap-3 self-center border border-ink/30 px-7 py-3 font-sans text-xs uppercase text-ink transition-colors duration-500 ease-cinematic hover:border-bronze hover:text-bronze"
                style={{ letterSpacing: "0.3em" }}
              >
                {beat.cta.label}
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
