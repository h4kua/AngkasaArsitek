import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { Project } from "@/lib/types";
import ProjectImage from "./ProjectImage";

interface ProjectCardProps {
  project: Project;
  priority?: boolean;
  /** Frame ratio. 3/2 for the wider two-up row on Home. */
  aspect?: "4/3" | "3/2";
  sizes?: string;
}

/**
 * Editorial project entry: the photograph carries the card, with no box,
 * radius or drop shadow around it, and the caption sits underneath on a
 * hairline like a plate in a monograph.
 */
export default function ProjectCard({
  project,
  priority = false,
  aspect = "4/3",
  sizes = "(min-width: 1024px) 440px, (min-width: 640px) 45vw, 100vw",
}: ProjectCardProps) {
  return (
    <Link href={`/karya/${project.slug}`} className="group block">
      <div
        className={`relative w-full overflow-hidden bg-surface ${
          aspect === "3/2" ? "aspect-[3/2]" : "aspect-[4/3]"
        }`}
      >
        <ProjectImage
          src={project.images[0]}
          alt={`${project.name}, ${project.category} in ${project.location}`}
          width={1200}
          height={aspect === "3/2" ? 800 : 900}
          sizes={sizes}
          priority={priority}
          className="h-full w-full transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
        />
      </div>

      <div className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold tracking-tight transition-colors duration-300 group-hover:text-accent">
            {project.name}
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {project.category}, {project.location}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 pt-1">
          {project.year && (
            <span className="text-sm tabular-nums text-muted">{project.year}</span>
          )}
          <ArrowUpRight
            size={18}
            weight="bold"
            aria-hidden
            className="text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
          />
        </div>
      </div>
    </Link>
  );
}
