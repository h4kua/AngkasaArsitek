import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import ClosingCta from "@/components/ui/ClosingCta";
import ProjectImage from "@/components/ui/ProjectImage";
import Reveal from "@/components/ui/Reveal";
import { company, faqs, processSteps, projects, services } from "@/lib/data";

export const metadata: Metadata = {
  title: "Services — Angkasa Architects",
  description:
    "Private housing, residential areas, villas and resorts, commercial complexes, master planning and architectural interiors — the six disciplines of Angkasa Architects, with process and deliverables.",
  alternates: { canonical: "/layanan" },
};

const whatsapp = `https://wa.me/${company.phones[0].replace(/[^0-9]/g, "")}`;

export default function LayananPage() {
  return (
    <>
      {/* Opens with the six disciplines as a jump index: the page is long,
          and most visitors come for one of them. */}
      <section className="mx-auto max-w-[1400px] px-6 pt-14 pb-20 lg:px-10 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end lg:gap-20">
          <Reveal>
            <h1 className="font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Six disciplines.
            </h1>
            <p className="mt-6 max-w-[50ch] text-base leading-relaxed text-muted sm:text-lg">
              Whether it is a private house or a large public facility, the
              process is the same: from initial consultation through to
              supervision on site. Below is each discipline, a project that
              shows it, and exactly what you receive.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <nav aria-label="Disciplines on this page">
              <ul className="grid gap-x-8 border-t border-line sm:grid-cols-2">
                {services.map((service) => (
                  <li key={service.slug} className="border-b border-line">
                    <a
                      href={`#${service.slug}`}
                      className="group flex items-center justify-between gap-4 py-4 text-base font-medium transition-colors duration-200 hover:text-accent"
                    >
                      {service.name}
                      <ArrowDown
                        size={16}
                        weight="bold"
                        aria-hidden
                        className="shrink-0 text-muted transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-accent"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>
        </div>
      </section>

      {/* Disciplines: each one a chapter, shown through one of the studio's
          own projects rather than described in a table. */}
      <div className="mx-auto max-w-[1400px] space-y-24 px-6 pb-28 lg:space-y-32 lg:px-10">
        {services.map((service, i) => {
          const example = projects.find((p) => p.slug === service.example);
          const photo = example?.images[0];
          const flipped = i % 2 === 1;
          return (
            <section
              key={service.slug}
              id={service.slug}
              aria-labelledby={`${service.slug}-title`}
              className="grid scroll-mt-28 grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16"
            >
              <Reveal
                className={`lg:col-span-7 ${flipped ? "lg:order-2" : ""}`}
              >
                {example && (
                  <Link href={`/karya/${example.slug}`} className="group block">
                    {photo ? (
                      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                        <ProjectImage
                          src={photo}
                          alt={`${example.name}, ${example.location}`}
                          width={1200}
                          height={900}
                          sizes="(min-width: 1440px) 760px, (min-width: 1024px) 55vw, 100vw"
                          className="h-full w-full transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : (
                      // No published photography yet: the example is set as
                      // a typographic plate instead of a placeholder box.
                      <div className="flex aspect-[4/3] flex-col justify-end bg-night p-8 text-on-accent sm:p-12">
                        <p className="text-sm text-brass">
                          Photography to follow
                        </p>
                        <p className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                          {example.name}
                        </p>
                        <p className="mt-3 max-w-[40ch] text-base leading-relaxed text-on-accent/75">
                          {example.summary}
                        </p>
                      </div>
                    )}
                    <p className="mt-3 flex items-center justify-between gap-4 text-sm text-muted">
                      <span>
                        Shown:{" "}
                        <span className="font-medium text-paper transition-colors group-hover:text-accent">
                          {example.name}
                        </span>
                        , {example.location}
                      </span>
                      <ArrowUpRight
                        size={16}
                        weight="bold"
                        aria-hidden
                        className="shrink-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                      />
                    </p>
                  </Link>
                )}
              </Reveal>

              <Reveal
                delay={0.08}
                className={`lg:col-span-5 ${flipped ? "lg:order-1" : ""}`}
              >
                <h2
                  id={`${service.slug}-title`}
                  className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl"
                >
                  {service.name}
                </h2>
                <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-paper/85 sm:text-lg">
                  {service.detail}
                </p>
                <h3 className="mt-10 text-sm font-medium text-accent">
                  What you receive
                </h3>
                <ul className="mt-3 border-t border-line">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="border-b border-line py-2.5 text-sm text-paper/85"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>
          );
        })}
      </div>

      {/* Process: a real sequence, so it reads left to right as one line
          of stages, on the dark register to set it apart from the
          disciplines above. */}
      <section
        id="process"
        aria-labelledby="process-title"
        className="bg-night text-on-accent"
      >
        <div className="mx-auto max-w-[1400px] px-6 py-24 lg:px-10 lg:py-32">
          <Reveal>
            <h2
              id="process-title"
              className="max-w-[20ch] font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl"
            >
              Five stages, from first conversation to handover.
            </h2>
            <p className="mt-6 max-w-[56ch] text-base leading-relaxed text-on-accent/70 sm:text-lg">
              Every stage has an output you can hold, and only proceeds once
              you have approved it.
            </p>
          </Reveal>

          <ol className="mt-16 grid gap-y-12 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-5 lg:gap-x-8">
            {processSteps.map((step, i) => (
              <li key={step.name} className="relative border-t border-on-accent/20 pt-6">
                {/* Marker on the line, so the five read as one track. Kept
                    outside Reveal: its transform would re-anchor it. */}
                <span
                  aria-hidden
                  className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full bg-brass"
                />
                <Reveal delay={i * 0.06}>
                  <p className="font-display text-sm tabular-nums text-brass">
                    Stage {i + 1}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight">
                    {step.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-on-accent/70">
                    {step.description}
                  </p>
                  <p className="mt-5 text-sm leading-relaxed">
                    <span className="block text-on-accent/50">You receive</span>
                    {step.output}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ — native disclosure, works without JS and is keyboard-accessible */}
      <section className="mx-auto max-w-[1400px] px-6 py-24 lg:px-10 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="max-w-[14ch] font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              The questions we get most.
            </h2>
            <p className="mt-6 max-w-[36ch] text-base leading-relaxed text-muted">
              Something else on your mind?{" "}
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-paper underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                Ask us on WhatsApp
              </a>
              .
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="border-t border-line">
              {faqs.map((faq) => (
                <details key={faq.question} className="group border-b border-line">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
                    <h3 className="font-display text-xl font-semibold leading-snug tracking-tight transition-colors duration-200 group-hover:text-accent">
                      {faq.question}
                    </h3>
                    <span
                      aria-hidden
                      className="relative h-3 w-3 shrink-0 text-accent"
                    >
                      <span className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2 bg-current" />
                      <span className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-open:rotate-90" />
                    </span>
                  </summary>
                  <p className="-mt-1 max-w-[62ch] pb-6 pr-10 text-base leading-relaxed text-muted">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <ClosingCta
        eyebrow="Ready when you are"
        title="Tell us what you need to build."
        image="/hero/03-cassaville-aerial-1920.webp"
      />
    </>
  );
}
