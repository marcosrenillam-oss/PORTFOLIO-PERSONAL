import type { Locale, Project } from "@/content/types";
import type { Dictionary } from "@/lib/i18n";
import { routes } from "@/lib/site";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SurfaceShift } from "./SurfaceShift";
import { FeaturedProject } from "./FeaturedProject";

/** Other featured projects (after the lead showcase): same 16:10 cards with a gentle stagger. */
const layout = [
  { col: "md:col-span-6", aspect: "16 / 10" },
  { col: "md:col-span-6 md:mt-40", aspect: "16 / 10" },
  { col: "md:col-span-6 md:col-start-4", aspect: "16 / 10" },
];

export function SelectedWork({ locale, dict, projects }: { locale: Locale; dict: Dictionary; projects: Project[] }) {
  const [lead, ...others] = projects;
  return (
    <SurfaceShift className="relative mt-24 overflow-hidden pb-28 pt-28 md:mt-36 md:pb-40 md:pt-40">
      <div className="px-gutter">
        {/* Lead project as a full showcase */}
        <FeaturedProject project={lead} locale={locale} dict={dict} index={2} />

        {others.length > 0 && (
          <>
            <div className="mt-32 grid gap-8 md:mt-48 md:grid-cols-12 md:items-end">
              <div className="md:col-span-8">
                <SplitReveal lines={[dict.home.selectedWork]} className="display-tight text-display" />
              </div>
              <Reveal className="md:col-span-4" delay={0.1}>
                <p className="max-w-xs font-serif text-xl italic leading-snug opacity-70">{dict.home.selectedWorkNote}</p>
              </Reveal>
            </div>
            <div className="mt-20 grid gap-x-8 gap-y-20 md:mt-28 md:grid-cols-12 md:gap-y-32">
              {others.map((project, i) => {
                const slot = layout[i % layout.length];
                return (
                  <Reveal key={project.slug} className={cn(slot.col)} amount={0.1}>
                    <ProjectCard
                      project={project}
                      locale={locale}
                      index={i + 1}
                      tone="dark"
                      aspect={slot.aspect}
                      viewLabel={dict.actions.viewProject}
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </Reveal>
                );
              })}
            </div>
            <Reveal className="mt-24 flex justify-center md:mt-32">
              <ButtonLink href={routes.projects(locale)} variant="outline" tone="dark">
                {dict.actions.allProjects}
              </ButtonLink>
            </Reveal>
          </>
        )}
      </div>
    </SurfaceShift>
  );
}
