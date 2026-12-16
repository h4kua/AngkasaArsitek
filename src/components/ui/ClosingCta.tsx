import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { company } from "@/lib/data";
import Reveal from "./Reveal";

interface ClosingCtaProps {
  title: string;
  eyebrow?: string;
}

/**
 * Closing call to action on the dark film register, so every page ends the
 * way Home begins: on one of the studio's renders. It used to be a
 * full-screen sticky panel, which left most of a screen empty around two
 * lines of text.
 */
export default function ClosingCta({ title, eyebrow }: ClosingCtaProps) {
  const phone = company.phones[0];
  const wa = `https://wa.me/${phone.replace(/[^0-9]/g, "")}`;

  return (
    <section className="relative z-20 overflow-hidden bg-night text-on-accent">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hero/04-cassaville-gate-1920.webp"
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-[60%_55%] opacity-60"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(100deg,var(--color-night)_20%,rgba(21,18,15,0.72)_55%,rgba(21,18,15,0.2)_100%)] max-lg:bg-[linear-gradient(to_top,var(--color-night)_35%,rgba(21,18,15,0.6)_100%)]"
      />

      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-6 py-24 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:px-10 lg:py-32">
        <Reveal>
          {eyebrow && <p className="mb-5 text-base text-brass">{eyebrow}</p>}
          <h2 className="max-w-[16ch] text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h2>
          <div className="mt-10 flex flex-col items-start gap-3 min-[520px]:flex-row min-[520px]:items-center min-[520px]:gap-4">
            <Link
              href="/kontak"
              className="group inline-flex items-center gap-2 whitespace-nowrap bg-brass px-6 py-3.5 text-sm font-medium tracking-wide text-night transition-colors duration-300 hover:bg-on-accent active:scale-[0.97]"
            >
              Start a project
              <ArrowUpRight
                size={16}
                weight="bold"
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 whitespace-nowrap border border-on-accent/35 px-6 py-3.5 text-sm font-medium tracking-wide transition-colors duration-300 hover:border-on-accent hover:bg-on-accent/10"
            >
              WhatsApp {phone}
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <dl className="grid gap-6 border-t border-on-accent/20 pt-6 text-sm sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <dt className="text-on-accent/60">Studio</dt>
              <dd className="mt-1 max-w-[34ch] leading-relaxed">{company.address}</dd>
            </div>
            <div>
              <dt className="text-on-accent/60">Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${company.email}`}
                  className="underline decoration-on-accent/30 underline-offset-4 transition-colors hover:text-brass hover:decoration-brass"
                >
                  {company.email}
                </a>
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
