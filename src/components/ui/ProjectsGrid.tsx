"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { Project, ProjectCategory } from "@/lib/types";
import ProjectCard from "./ProjectCard";
import Reveal from "./Reveal";

interface ProjectsGridProps {
  projects: Project[];
}

export default function ProjectsGrid({ projects }: ProjectsGridProps) {
  const categories = useMemo(() => {
    const set = new Set<ProjectCategory>(projects.map((p) => p.category));
    return Array.from(set);
  }, [projects]);

  const [active, setActive] = useState<ProjectCategory | "All">("All");

  const filtered =
    active === "All" ? projects : projects.filter((p) => p.category === active);
  // Projects known only from the studio's Instagram have no photography
  // here. As tiles they rendered a row of identical "coming soon" boxes, so
  // they are listed as text under the gallery instead.
  const photographed = filtered.filter((p) => p.images.length > 0);
  const pending = filtered.filter((p) => p.images.length === 0);

  return (
    <div>
      <div className="flex gap-3 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
        {(["All", ...categories] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={active === cat}
            onClick={() => setActive(cat)}
            className={`relative shrink-0 overflow-hidden border px-4 py-2 text-sm font-medium transition-colors duration-200 active:scale-[0.97] ${
              active === cat
                ? "border-accent text-paper"
                : "border-line text-muted hover:border-paper hover:text-paper"
            }`}
          >
            {active === cat && (
              <motion.span
                layoutId="filter-pill"
                className="absolute inset-0 bg-accent"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative z-10">{cat}</span>
          </button>
        ))}
      </div>

      {photographed.length > 0 && (
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {photographed.map((project, i) => (
            <Reveal key={project.slug} direction="up" delay={(i % 3) * 0.05}>
              <ProjectCard project={project} priority={i === 0} />
            </Reveal>
          ))}
        </div>
      )}

      {pending.length > 0 && (
        <div className={photographed.length > 0 ? "mt-24" : "mt-10"}>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Recent work, photography to follow
          </h2>
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-muted">
            Projects the studio has shared on Instagram. Each page has the
            design story; photographs will be added once they are published.
          </p>
          <ul className="mt-10 border-t border-line">
            {pending.map((project) => (
              <li key={project.slug} className="border-b border-line">
                <Link
                  href={`/karya/${project.slug}`}
                  className="group grid gap-x-8 gap-y-2 py-7 sm:grid-cols-[minmax(0,14rem)_1fr_auto] sm:items-baseline"
                >
                  <span className="font-display text-xl font-semibold tracking-tight transition-colors duration-300 group-hover:text-accent sm:text-2xl">
                    {project.name}
                  </span>
                  <span className="max-w-[62ch] text-sm leading-relaxed text-muted sm:text-base">
                    {project.summary}
                    <span className="mt-1 block text-sm text-paper/70">
                      {project.category}, {project.location}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-sm tabular-nums text-muted">
                    {project.year}
                    <ArrowUpRight
                      size={18}
                      weight="bold"
                      aria-hidden
                      className="transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
