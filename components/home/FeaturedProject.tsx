"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { projectKinds } from "@/content";
import type { ImageAsset, Locale, Project } from "@/content/types";
import type { Dictionary } from "@/lib/i18n";
import { routes } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Chip } from "@/components/ui/Chip";
import { Txt } from "@/components/ui/Txt";

/** Phone frame around one screenshot. */
function Phone({ shot, locale, className, style }: { shot: ImageAsset; locale: Locale; className?: string; style?: Record<string, MotionValue<number> | MotionValue<string>> }) {
  return (
    <motion.div
      style={style}
      className={`absolute aspect-[780/1328] overflow-hidden rounded-[2.2rem] border-[6px] border-smoke bg-ivory shadow-[0_40px_80px_-20px_rgba(0,0,0,0.75)] ${className ?? ""}`}
    >
      <Image src={shot.src} alt={shot.alt[locale]} fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover object-top" />
    </motion.div>
  );
}

/**
 * Showcase for the lead project on the home page: big title, summary, tools and links on the left;
 * three tilted phone screens on the right that drift at different speeds while scrolling.
 */
export function FeaturedProject({ project, locale, dict, index }: { project: Project; locale: Locale; dict: Dictionary; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const r = (a: number, b: number) => (reduce ? [0, 0] : [a, b]);
  const yA = useTransform(scrollYProgress, [0, 1], r(90, -50));
  const yB = useTransform(scrollYProgress, [0, 1], r(30, -110));
  const yC = useTransform(scrollYProgress, [0, 1], r(140, -10));
  const rotA = useTransform(scrollYProgress, [0, 1], reduce ? [-8, -8] : [-12, -5]);
  const rotC = useTransform(scrollYProgress, [0, 1], reduce ? [8, 8] : [12, 5]);

  // Pointer tilt of the phone group (mouse only)
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotateY = useSpring(useTransform(tx, [-1, 1], [-10, 10]), { stiffness: 120, damping: 20 });
  const rotateX = useSpring(useTransform(ty, [-1, 1], [8, -8]), { stiffness: 120, damping: 20 });
  const onTilt = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    tx.set(((e.clientX - b.left) / b.width - 0.5) * 2);
    ty.set(((e.clientY - b.top) / b.height - 0.5) * 2);
  };
  const resetTilt = () => {
    tx.set(0);
    ty.set(0);
  };

  const [name, ...subtitleParts] = project.title[locale].split(" — ");
  const subtitle = subtitleParts.join(" — ");
  const screens = project.screens ?? [];
  const live = project.links?.[0];

  return (
    <div ref={ref} className="grid items-center gap-16 wide:grid-cols-12 wide:gap-8">
      <div className="wide:col-span-6">
        <Reveal>
          <SectionLabel index={String(index).padStart(2, "0")} className="text-steel">
            {dict.home.featuredProject}
          </SectionLabel>
        </Reveal>
        <SplitReveal
          as="h3"
          by="chars"
          stagger={0.04}
          lines={[name.charAt(0) + name.slice(1).toLowerCase()]}
          className="display-tight mt-8 text-[clamp(4rem,12vw,11rem)] !leading-[0.85]"
        />
        {subtitle && (
          <Reveal delay={0.1}>
            <p className="mt-4 font-serif text-[clamp(1.6rem,3vw,2.75rem)] italic leading-tight text-steel">
              <Txt>{subtitle}</Txt>
            </p>
          </Reveal>
        )}
        <Reveal delay={0.15}>
          <p className="mt-8 max-w-lg text-lede leading-snug opacity-80">
            <Txt>{project.summary[locale]}</Txt>
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="label mt-8 opacity-60">
            {projectKinds[project.kind].label[locale]} · {project.year}
          </p>
          <ul className="mt-4 flex max-w-lg flex-wrap gap-2">
            {project.caseStudy.tools.slice(0, 6).map((t) => (
              <li key={t}>
                <Chip tone="dark">{t}</Chip>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.25} className="mt-10 flex flex-wrap gap-3">
          {live && (
            <ButtonLink href={live.url} external tone="dark" icon="up-right">
              {live.label[locale]}
            </ButtonLink>
          )}
          <ButtonLink href={routes.project(locale, project.slug)} variant="outline" tone="dark">
            {dict.actions.viewProject}
          </ButtonLink>
        </Reveal>
      </div>

      {screens.length >= 3 ? (
        <div
          className="relative mx-auto aspect-[10/9] w-full max-w-[44rem] [perspective:1400px] wide:col-span-6"
          onPointerMove={onTilt}
          onPointerLeave={resetTilt}
        >
          <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
          <Phone shot={screens[0]} locale={locale} className="left-[2%] top-[14%] w-[36%]" style={{ y: yA, rotate: rotA }} />
          <Phone shot={screens[2]} locale={locale} className="right-[2%] top-[18%] w-[36%]" style={{ y: yC, rotate: rotC }} />
          <Phone shot={screens[1]} locale={locale} className="left-1/2 top-[4%] z-10 w-[40%] -translate-x-1/2" style={{ y: yB }} />
          </motion.div>
        </div>
      ) : (
        project.cover && (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl wide:col-span-6">
            <Image src={project.cover.src} alt={project.cover.alt[locale]} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        )
      )}
    </div>
  );
}
