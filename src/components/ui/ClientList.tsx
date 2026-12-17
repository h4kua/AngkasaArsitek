"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "@phosphor-icons/react/dist/ssr";
import ProjectImage from "./ProjectImage";

export interface ClientProject {
  slug: string;
  name: string;
  location: string;
  year?: number;
  summary: string;
  image?: string;
}

interface ClientListProps {
  clients: string[];
  /** Client name to their published project, where there is one. */
  projects: Record<string, ClientProject>;
  tone?: "dark" | "light";
  /** Type size of the names. */
  size?: "lg" | "md";
}

/**
 * The client list as one run of display type, where each name can be
 * selected: a card under the list shows that client's project if the studio
 * has published it, and says so plainly if it has not.
 */
export default function ClientList({
  clients,
  projects,
  tone = "dark",
  size = "lg",
}: ClientListProps) {
  const [active, setActive] = useState<string | null>(null);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const dark = tone === "dark";
  const project = active ? projects[active] : undefined;

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  // The card opens under a long list: bring it into view when it would
  // otherwise land below the screen, so the click visibly does something.
  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => {
      const el = panelRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > window.innerHeight) {
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        el.scrollIntoView({
          block: "nearest",
          behavior: reduce ? "auto" : "smooth",
        });
      }
    }, 280);
    return () => window.clearTimeout(id);
  }, [active]);

  // The "/" is drawn after the name inside the button, so it always
  // follows the name's last word, even when a long name wraps on a phone.
  // inline-block keeps the name's underline off it.
  const sep = `after:mx-3 after:inline-block after:content-['/'] lg:after:mx-4 ${
    dark ? "after:text-brass/70" : "after:text-accent/70"
  }`;
  const activeColor = dark ? "text-brass" : "text-accent";

  return (
    <div>
      <p
        className={`text-pretty font-display font-light ${
          size === "lg"
            ? "text-2xl leading-[1.45] sm:text-3xl lg:text-[2.6rem] lg:leading-[1.35]"
            : "text-xl leading-[1.6] sm:text-2xl"
        } ${dark ? "text-on-accent/90" : "text-paper"}`}
      >
        {clients.map((client, i) => {
          const isActive = active === client;
          const hasProject = Boolean(projects[client]);
          return (
            <Fragment key={client}>
              <button
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={panelId}
                  onClick={() => setActive(isActive ? null : client)}
                  className={`cursor-pointer text-left underline-offset-[0.18em] transition-colors duration-200 sm:whitespace-nowrap ${
                    i < clients.length - 1 ? sep : ""
                  } ${
                    hasProject
                      ? "underline decoration-1 decoration-current/40"
                      : "decoration-current/40 hover:underline"
                  } ${isActive ? `${activeColor} underline decoration-current` : dark ? "hover:text-on-accent" : "hover:text-accent"}`}
                >
                  {client}
                </button>
              {i < clients.length - 1 && " "}
            </Fragment>
          );
        })}
      </p>

      <p
        className={`mt-6 text-sm ${dark ? "text-on-accent/60" : "text-muted"}`}
      >
        Select a name to see who they are and their project. Underlined names
        have a project published on this site.
      </p>

      <div
        id={panelId}
        ref={panelRef}
        aria-live="polite"
        className="scroll-mb-6"
      >
        <AnimatePresence initial={false} mode="wait">
          {active && (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`relative mt-8 grid max-w-3xl gap-6 border p-6 sm:p-8 ${
                project?.image ? "sm:grid-cols-[220px_1fr]" : ""
              } ${dark ? "border-on-accent/20 bg-on-accent/[0.04]" : "border-line bg-surface-raised"}`}
            >
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close"
                className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center transition-colors ${
                  dark
                    ? "text-on-accent/60 hover:text-on-accent"
                    : "text-muted hover:text-paper"
                }`}
              >
                <X size={18} weight="bold" />
              </button>

              {project?.image && (
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <ProjectImage
                    src={project.image}
                    alt={`${project.name}, ${project.location}`}
                    width={440}
                    height={330}
                    sizes="220px"
                    className="h-full w-full"
                  />
                </div>
              )}

              <div className="pr-8">
                <p className={`text-sm ${dark ? "text-brass" : "text-accent"}`}>
                  {active}
                </p>
                {project ? (
                  <>
                    <p className="mt-2 font-display text-2xl font-semibold tracking-tight">
                      {project.name}
                    </p>
                    <p
                      className={`mt-1 text-sm ${dark ? "text-on-accent/60" : "text-muted"}`}
                    >
                      {project.location}
                      {project.year ? `, ${project.year}` : ""}
                    </p>
                    <p
                      className={`mt-3 text-base leading-relaxed ${dark ? "text-on-accent/80" : "text-paper/85"}`}
                    >
                      {project.summary}
                    </p>
                    <Link
                      href={`/karya/${project.slug}`}
                      className={`group mt-5 flex w-fit items-center gap-1.5 text-sm font-medium ${
                        dark
                          ? "text-on-accent hover:text-brass"
                          : "text-paper hover:text-accent"
                      }`}
                    >
                      View the project
                      <ArrowUpRight
                        size={15}
                        weight="bold"
                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="mt-2 font-display text-2xl font-semibold tracking-tight">
                      Private commission
                    </p>
                    <p
                      className={`mt-3 text-base leading-relaxed ${dark ? "text-on-accent/80" : "text-paper/85"}`}
                    >
                      The studio lists {active} as a client but has not
                      published this project, so its details stay private.
                    </p>
                    <Link
                      href="/karya"
                      className={`group mt-5 flex w-fit items-center gap-1.5 text-sm font-medium ${
                        dark
                          ? "text-on-accent hover:text-brass"
                          : "text-paper hover:text-accent"
                      }`}
                    >
                      See published projects
                      <ArrowUpRight
                        size={15}
                        weight="bold"
                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </>
                )}
                {/* Not everyone knows every name: a web search always finds
                    the right person, where a guessed profile link could
                    point at the wrong account. */}
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(active)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group mt-3 flex w-fit items-center gap-1.5 text-sm ${
                    dark
                      ? "text-on-accent/70 hover:text-brass"
                      : "text-muted hover:text-accent"
                  }`}
                >
                  Who is {active}? Search on Google
                  <ArrowUpRight
                    size={14}
                    weight="bold"
                    aria-hidden
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
