import type { ClientProject } from "@/components/ui/ClientList";
import { clientProjects, projects } from "./data";

/** Published project per client name, shaped for ClientList. */
export function getClientProjects(): Record<string, ClientProject> {
  const out: Record<string, ClientProject> = {};
  for (const [client, slug] of Object.entries(clientProjects)) {
    const p = projects.find((x) => x.slug === slug);
    if (!p) continue;
    out[client] = {
      slug: p.slug,
      name: p.name,
      location: p.location,
      year: p.year,
      summary: p.summary,
      image: p.images[0],
    };
  }
  return out;
}
