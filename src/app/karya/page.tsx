import type { Metadata } from "next";
import ClosingCta from "@/components/ui/ClosingCta";
import ProjectsGrid from "@/components/ui/ProjectsGrid";
import Reveal from "@/components/ui/Reveal";
import { projects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Projects — Angkasa Architects",
  description:
    "Houses, residential areas, commercial and public buildings designed by Angkasa Architects across Indonesia.",
  alternates: { canonical: "/karya" },
};

export default function KaryaPage() {
  return (
    <>
      {/* A short header that gets out of the way: on this page the
          photographs are the content. */}
      <section className="mx-auto max-w-[1400px] px-6 pt-14 pb-10 lg:px-10 lg:pt-20">
        <Reveal>
          <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <h1 className="font-display text-5xl font-semibold leading-[0.98] tracking-tight sm:text-6xl lg:text-[5.5rem]">
              The work, as built.
            </h1>
            <p className="max-w-sm text-base leading-relaxed text-muted lg:pb-2 lg:text-right">
              {projects.length} documented projects, from private houses to
              public facilities, across Pekanbaru, Jakarta, Surabaya and
              beyond.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-24 lg:px-10">
        <ProjectsGrid projects={projects} />
      </section>

      <ClosingCta
        eyebrow="Your turn"
        title="Your project could be next."
        image="/hero/04-cassaville-gate-1920.webp"
      />
    </>
  );
}
