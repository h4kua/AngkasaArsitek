import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import ClosingCta from "@/components/ui/ClosingCta";
import ProjectCard from "@/components/ui/ProjectCard";
import ProjectImage from "@/components/ui/ProjectImage";
import Reveal from "@/components/ui/Reveal";
import SectionIntro from "@/components/ui/SectionIntro";
import StackSection from "@/components/ui/StackSection";
import StatStrip from "@/components/ui/StatStrip";
import Button from "@/components/ui/Button";
import Hero from "@/components/ui/Hero";
import Recognition from "@/components/ui/Recognition";
import { company, founders, projects, services, stats } from "@/lib/data";

const featuredSlugs = [
  "ci-house",
  "jenny-art-center",
  "cassaville",
  "marco-revy-house",
  "sariputta-buddhist-school",
  "ad-house",
];
const featuredProjects = featuredSlugs
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p): p is NonNullable<typeof p> => Boolean(p));

const [heroProject, ...gridProjects] = featuredProjects;
// Two wide frames, then three: five projects never leave an empty slot.
const wideProjects = gridProjects.slice(0, 2);
const rowProjects = gridProjects.slice(2);

export default function Home() {
  return (
    <>
      <Hero />

      {/* Stats */}
      <section id="site-content" className="mx-auto max-w-[1400px] px-6 pb-28 pt-20 lg:px-10">
        <Reveal direction="up">
          <StatStrip stats={stats} />
        </Reveal>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-[1400px] px-6 pb-28 lg:px-10">
        <Reveal direction="left">
          <SectionIntro
            align="left"
            label="Services"
            title="Six disciplines we work across."
            body="From private homes to public facilities. The starting point is always the same: how the space will actually be used day to day."
          />
        </Reveal>

        <div className="mt-12 border-t border-line">
          {services.map((service, i) => (
            <Reveal key={service.slug} direction="up" delay={i * 0.04}>
              <Link
                href="/layanan"
                className="group flex items-center gap-6 border-b border-line py-6 transition-colors duration-300 hover:bg-surface/30 lg:py-7 lg:gap-10"
              >
                <span className="w-8 shrink-0 font-mono text-xs text-accent lg:w-10">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-display text-xl font-bold tracking-tight group-hover:text-accent transition-colors duration-300 lg:text-2xl">
                    {service.name}
                  </span>
                  <span className="mt-1 hidden text-sm leading-relaxed text-muted sm:block lg:max-w-[55ch]">
                    {service.description}
                  </span>
                </span>
                <ArrowUpRight
                  size={20}
                  weight="bold"
                  className="shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured projects */}
      <section className="mx-auto max-w-[1400px] px-6 pb-28 lg:px-10">
        <Reveal direction="left">
          <SectionIntro
            align="left"
            label="Projects"
            title="Selected work."
            action={
              <Link
                href="/karya"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors duration-200 hover:text-accent"
              >
                View all projects
                <ArrowUpRight size={16} weight="bold" />
              </Link>
            }
          />
        </Reveal>

        {/* Hero project */}
        {heroProject && (
          <Reveal direction="up" className="mt-12">
            <Link
              href={`/karya/${heroProject.slug}`}
              className="group relative block overflow-hidden"
            >
              <div className="relative aspect-[16/7] w-full overflow-hidden bg-surface">
                <ProjectImage
                  src={heroProject.images[0]}
                  alt={`${heroProject.name}, ${heroProject.category} in ${heroProject.location}`}
                  width={1600}
                  height={700}
                  sizes="(min-width: 1440px) 1360px, (min-width: 1024px) calc(100vw - 80px), calc(100vw - 48px)"
                  priority
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* Dark grade from the bottom: a cream wash here flattened
                    the photograph and left dark text on a muddy midtone. */}
                <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 lg:p-10">
                  <div>
                    <p className="text-sm text-brass">
                      {heroProject.category}, {heroProject.location}, {heroProject.year}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight text-on-accent sm:text-3xl lg:text-5xl">
                      {heroProject.name}
                    </h3>
                    <p className="mt-2 hidden max-w-[50ch] text-sm leading-relaxed text-on-accent/80 sm:block">
                      {heroProject.summary}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={28}
                    weight="bold"
                    className="mb-1 shrink-0 text-on-accent/70 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brass"
                  />
                </div>
              </div>
            </Link>
          </Reveal>
        )}

        {/* Grid projects: a wide two-up row, then three */}
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2">
          {wideProjects.map((project) => (
            <Reveal key={project.slug} direction="up">
              <ProjectCard
                project={project}
                aspect="3/2"
                sizes="(min-width: 1440px) 676px, (min-width: 640px) calc(50vw - 56px), 100vw"
              />
            </Reveal>
          ))}
        </div>
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {rowProjects.map((project, i) => (
            <Reveal key={project.slug} direction="up" delay={i * 0.06}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </section>

      <Recognition />

      {/* Manifesto / About teaser */}
      <StackSection className="z-10 border-t border-b border-line bg-surface">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-[1400px] px-6 py-20 lg:px-10 lg:py-28">
          <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-2 lg:gap-24">
            {/* The two founders. This used to repeat four project photos
                already shown in Selected work directly above. */}
            <Reveal direction="left" className="relative">
              <div className="grid grid-cols-2 gap-3">
                {founders.map((f, i) => (
                  <figure key={f.name} className={i === 1 ? "mt-12" : ""}>
                    <div className="relative aspect-[4/5] overflow-hidden bg-surface">
                      <ProjectImage
                        src={f.image}
                        alt={`Portrait of ${f.name.split(",")[0]}`}
                        width={800}
                        height={1000}
                        sizes="(min-width: 1024px) 320px, 45vw"
                        className="h-full w-full"
                      />
                    </div>
                    <figcaption className="mt-3 text-sm">
                      <span className="block font-semibold text-paper">
                        {f.name.split(",")[0]}
                      </span>
                      <span className="text-muted">{f.role}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>

            {/* Text column */}
            <Reveal direction="right" className="flex flex-col justify-center">
              <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Two architects, one studio.
              </h2>
              <blockquote className="mt-6 border-l-2 border-accent pl-5">
                <p className="font-display text-lg italic leading-relaxed text-paper/80">
                  &ldquo;{company.motto}&rdquo;
                </p>
              </blockquote>
              <p className="mt-6 max-w-[55ch] text-base leading-relaxed text-muted">
                Jeffri brought years of experience from a Singapore-based
                architecture firm; Indri came from heading development at a
                Pekanbaru property company. They hold distinct views on design
                aesthetics but, like yin and yang, they complement each other —
                a pairing the studio credits for the unique, bold and
                unexpected outcomes in its work since {company.founded}.
              </p>
              <div className="mt-8">
                <Button href="/tentang" variant="ghost">
                  About Us
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </StackSection>

      <ClosingCta
        eyebrow="Have a project in mind?"
        title="Let us shape your space together."
      />
    </>
  );
}
