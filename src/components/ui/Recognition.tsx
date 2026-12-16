import { Fragment } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { clients, recognitions } from "@/lib/data";
import Reveal from "./Reveal";

/**
 * Who the studio has built for and how its work has been recognised, on the
 * dark film register. The client names are set as one continuous run of
 * display type rather than tags: the list itself is the statement.
 */
export default function Recognition() {
  return (
    <section
      aria-labelledby="recognition-title"
      className="relative z-10 bg-night text-on-accent"
    >
      <div className="mx-auto max-w-[1400px] px-6 py-24 lg:px-10 lg:py-32">
        <Reveal>
          <h2
            id="recognition-title"
            className="max-w-[22ch] font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
          >
            Built for private owners, developers and public figures.
          </h2>
        </Reveal>

        <Reveal delay={0.06}>
          <p className="mt-12 max-w-[68rem] text-pretty font-display text-2xl font-light leading-[1.45] text-on-accent/90 sm:text-3xl lg:text-[2.6rem] lg:leading-[1.35]">
            {/* Names never break inside themselves (from sm up); the line
                wraps at the space after each separator. */}
            {clients.map((client, i) => (
              <Fragment key={client}>
                <span className="sm:whitespace-nowrap">{client}</span>
                {i < clients.length - 1 && (
                  <>
                    <span aria-hidden className="mx-3 text-brass/70 lg:mx-4">
                      /
                    </span>{" "}
                  </>
                )}
              </Fragment>
            ))}
          </p>
          <p className="mt-6 text-sm text-on-accent/60">
            Clients as published by the studio. Built work spans Pekanbaru,
            Jakarta, Bali, Surabaya, Medan, Pontianak and Batam.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="mt-20 grid border-t border-on-accent/15 md:grid-cols-3">
            {recognitions.map((r) => {
              const body = (
                <>
                  <p className="text-sm text-brass">
                    {r.source}
                    {r.year ? `, ${r.year}` : ""}
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold leading-snug tracking-tight">
                    {r.title}
                    {r.href && (
                      <ArrowUpRight
                        size={16}
                        weight="bold"
                        aria-hidden
                        className="ml-1.5 inline -translate-y-0.5 text-on-accent/60 transition-colors group-hover:text-brass"
                      />
                    )}
                  </p>
                </>
              );
              return (
                <li
                  key={r.title}
                  className="border-b border-on-accent/15 py-7 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
                >
                  {r.href ? (
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block"
                    >
                      {body}
                    </a>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
