"use client";

import { Mail, Phone } from "lucide-react";
import { useData } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { GithubIcon, LinkedinIcon } from "./icons/Brands";
import { SectionHeader } from "./SectionHeader";

export function ContactSection() {
  const { profile } = useData();
  const t = useT();
  return (
    <section id="contact" className="page-width portfolio-section">
      <SectionHeader title={t.section.contactTitle} />
      <div>
        <p className="text-foreground-dim">{t.hero.openToOpportunities} · {profile.location}</p>
        <a className="text-link mt-2 break-all font-medium" href={`mailto:${profile.email}`}>
          <Mail className="size-4 shrink-0" aria-hidden /> {profile.email}
        </a>
        <div className="flex flex-wrap gap-x-6 text-sm">
          <a className="text-link" href={`tel:${profile.phone.replace(/\s/g, "")}`}>
            <Phone className="size-4" aria-hidden /> {profile.phone}
          </a>
          <a className="text-link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            <LinkedinIcon className="size-4" /> LinkedIn
          </a>
          <a className="text-link" href={profile.github} target="_blank" rel="noopener noreferrer">
            <GithubIcon className="size-4" /> GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
