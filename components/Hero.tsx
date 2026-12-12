"use client";

import Image from "next/image";
import { Mail, MapPin } from "lucide-react";
import { useData } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { GithubIcon, LinkedinIcon } from "./icons/Brands";
import andes from "@/public/andes.webp";

export function Hero() {
  const { profile } = useData();
  const t = useT();

  return (
    <section id="top" className="page-width grid items-center gap-y-4 py-10 sm:py-14 md:grid-cols-[46%_54%] lg:py-16">
      <div>
        <p className="flex items-center gap-2 text-sm text-foreground-dim">
          <MapPin aria-hidden className="size-4 text-accent-warm" />
          {profile.location}
        </p>
        <h1 className="mt-5 max-w-[9ch] font-serif text-[clamp(3.6rem,16vw,5rem)] leading-[1.01] tracking-[-0.045em] md:text-[clamp(4.25rem,7.4vw,5.75rem)]">
          {profile.name}<span aria-hidden className="text-sun">.</span>
        </h1>
        <p className="mt-5 text-base font-medium tracking-tight lg:text-xl">
          {profile.title} <span className="whitespace-nowrap">{t.hero.role}</span>
        </p>
        <p className="mt-3 max-w-[43ch] text-balance md:pr-5 text-base leading-relaxed text-foreground-dim lg:text-[1.075rem]">
          {profile.bio}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 text-sm font-medium">
          <a className="text-link" href={`mailto:${profile.email}`}>
            <Mail aria-hidden className="size-4" /> {t.contact.email}
          </a>
          <a className="text-link" href={profile.github} target="_blank" rel="noopener noreferrer">
            <GithubIcon className="size-4" /> GitHub
          </a>
          <a className="text-link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            <LinkedinIcon className="size-4" /> LinkedIn
          </a>
        </div>
      </div>
      <Image
        src={andes}
        alt=""
        preload
        sizes="(min-width: 1184px) 620px, (min-width: 768px) 52vw, 90vw"
        className="landscape w-full max-w-md justify-self-center md:max-w-none"
      />
    </section>
  );
}
