"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type PointerEvent } from "react";
import type { Locale, Person } from "@/content/types";
import type { Dictionary } from "@/lib/i18n";
import { ease } from "@/lib/motion";
import Image from "next/image";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Txt } from "@/components/ui/Txt";
import { Arrow } from "@/components/ui/Arrow";

interface HeroProps {
  locale: Locale;
  dict: Dictionary;
  person: Person;
  cvHref: string;
}

const nameSize =
  "display-tight uppercase !leading-[0.82] text-[clamp(3.4rem,min(17.5vw,30svh),17rem)] wide:text-[clamp(3rem,min(15.5vw,26svh),16rem)]";

/**
 * Clean editorial opening on ivory: the name set huge in depth ("MARCOS" solid behind the head,
 * "RENILLA" in outline in front of the body) and the colour cut-out standing on the bottom edge.
 * Interactive: the layers drift apart with the pointer (fine pointers only) and the two name lines
 * slide away from each other while scrolling. Everything is static under reduced motion.
 */
export function Hero({ locale, dict, person, cvHref }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // Scroll: lines part, portrait sinks slightly
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const firstX = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-18%"]);
  const lastX = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "14%"]);
  const portraitY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "8%"]);
  const fade = useTransform(scrollYProgress, [0.4, 1], [1, reduce ? 1 : 0]);

  // Pointer: soft depth parallax between layers
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 60, damping: 18, mass: 0.6 });
  const backX = useTransform(sx, (v) => v * -10);
  const backY = useTransform(sy, (v) => v * -6);
  const photoX = useTransform(sx, (v) => v * 14);
  const photoY = useTransform(sy, (v) => v * 6);
  const frontX = useTransform(sx, (v) => v * 22);
  const frontY = useTransform(sy, (v) => v * 10);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    py.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  const [first, ...rest] = person.brandName.toUpperCase().split(" ");
  const last = rest.join(" ");
  const year = new Date().getFullYear();

  const appear = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, ease: ease.expo, delay },
  });

  return (
    <section
      ref={ref}
      data-surface="light"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="px-gutter relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-ivory pb-8 pt-24 md:pb-10 md:pt-28 [@media(max-height:500px)]:pb-5 [@media(max-height:500px)]:pt-20"
    >
      <h1 className="sr-only">{person.brandName}</h1>

      {/* Meta row */}
      <motion.div {...appear(0.9)} className="relative z-10 grid grid-cols-2 gap-6 md:grid-cols-12">
        <p className="label md:col-span-3">
          {dict.home.heroEyebrow} <span className="opacity-50">© {year}</span>
        </p>
        <p className="label hidden text-steel-ink md:col-span-3 md:block">
          <Txt>{person.location[locale]}</Txt>
        </p>
        <p className="col-span-1 text-right font-serif text-lg italic leading-snug md:col-span-4 md:col-start-9 md:text-left md:text-2xl">
          <Txt>{person.positioning[locale]}</Txt>
        </p>
      </motion.div>

      {/* Baseline the cut-out stands on */}
      <div aria-hidden className="px-gutter pointer-events-none absolute inset-x-0 bottom-0 z-[2]">
        <motion.div
          className="h-px w-full origin-left bg-charcoal/25"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={reduce ? { duration: 0 } : { duration: 1.6, ease: ease.expo, delay: 0.4 }}
        />
      </div>

      {/* Portrait (colour cut-out) */}
      {person.portrait && (
        <motion.div
          className="pointer-events-none absolute bottom-0 left-1/2 z-[1] h-[58%] -translate-x-1/2 [@media(orientation:portrait)_and_(max-height:700px)]:h-[52%] sm:h-[62%] wide:left-[57vw] wide:h-[calc(100%-10rem)] wide:translate-x-0 [@media(orientation:landscape)_and_(max-height:500px)]:left-[46vw] [@media(orientation:landscape)_and_(max-height:500px)]:h-[72%]"
          style={{ aspectRatio: `${person.portrait.width} / ${person.portrait.height}`, x: photoX }}
        >
          <motion.div
            className="relative h-full w-full"
            style={{ y: portraitY }}
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={reduce ? { duration: 0 } : { duration: 1.6, ease: ease.quart, delay: 0.25 }}
          >
            <motion.div className="relative h-full w-full" style={{ y: photoY }}>
              <Image
                src={person.portrait.src}
                alt={person.portrait.alt[locale]}
                fill
                priority
                sizes="(min-width: 1024px) 30vw, 70vw"
                className={person.portrait.cutout ? "object-contain object-bottom" : "object-cover"}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* Name in depth */}
      <div aria-hidden className="relative mb-auto mt-8 wide:my-0">
        <motion.div style={{ x: backX, y: backY, opacity: fade }} className="relative z-0">
          <motion.div style={{ x: firstX }}>
            <SplitReveal as="div" by="chars" immediate delay={0.15} stagger={0.05} lines={[first]} className={nameSize} />
          </motion.div>
        </motion.div>
        <motion.div style={{ x: frontX, y: frontY, opacity: fade }} className="relative z-[2]">
          <motion.div style={{ x: lastX }}>
            <SplitReveal
              as="div"
              by="chars"
              immediate
              delay={0.45}
              stagger={0.05}
              lines={[last]}
              className={nameSize}
              lineClassNames={["text-outline pl-[6vw] wide:pl-[12vw]"]}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom row */}
      <motion.div {...appear(1.1)} className="relative z-10 mt-10 flex items-end justify-between gap-6 md:mt-12">
        <a href="#intro" className="label group flex items-center gap-4" aria-label={dict.actions.scroll}>
          <span className="relative block h-10 w-px overflow-hidden bg-charcoal/15">
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-charcoal"
              animate={reduce ? undefined : { y: ["-100%", "200%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
          <span className="transition-opacity group-hover:opacity-60">{dict.actions.scroll}</span>
        </a>
        <a href={cvHref} download className="label link-underline relative z-10 flex items-center gap-2">
          {dict.actions.downloadCv} <Arrow direction="down" className="h-3 w-3" />
        </a>
      </motion.div>
    </section>
  );
}
