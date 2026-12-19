import type { Metadata } from "next";
import Image from "next/image";
import TransitionLink from "@/components/TransitionLink";
import CopyEmailButton from "@/components/CopyEmailButton";
import SiteFooter from "@/components/SiteFooter";
import SteamTile from "@/components/SteamTile";
import { CellFoot, CellGo } from "@/components/BentoParts";
import { links } from "@/lib/pages";
import { featuredProjects } from "@/lib/projects";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const ALBUM_ART =
  "https://is1-ssl.mzstatic.com/image/thumb/SG-MQ-US-001-Image000001/v4/b2/e1/7b/b2e17b53-344a-8e14-d0bc-5d8835c2c00c/image/400x400cc.jpg";

const socials = [
  {
    label: "Instagram",
    href: links.instagram,
    icon: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </>
    ),
  },
  {
    label: "GitHub",
    href: links.github,
    icon: (
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    ),
  },
  {
    label: "LinkedIn",
    href: links.linkedin,
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: "Email",
    href: `mailto:${links.email}`,
    icon: (
      <>
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </>
    ),
  },
  {
    label: "WhatsApp",
    href: links.whatsapp,
    icon: (
      <>
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        <g transform="translate(3.5, 2.8) scale(0.75)">
          <path
            d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"
            fill="currentColor"
            stroke="none"
          />
        </g>
      </>
    ),
  },
];

// Decorative contribution-style grid for the GitHub tile (deterministic pattern)
const GH_LEVELS = [0, 0.18, 0.36, 0.6, 0.95];
const ghCells = Array.from({ length: 16 * 7 }, (_, i) => (i * 7 + ((i * i) % 11) * 3 + (i % 9) + (i % 16 < 3 ? 2 : 0)) % 5);

function SectionHead({ num, title, jp }: { num: string; title: string; jp: string }) {
  return (
    <div className="section-head">
      <span className="num">{num}</span>
      <h2 className="title m-0 font-normal">{title}</h2>
      <span className="jp">/ {jp}</span>
      <span className="line" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="w-full max-w-[780px] px-10 pt-32 pb-8 relative flex flex-col min-h-screen box-border z-[1] max-[768px]:px-5 max-[768px]:pt-20 max-[768px]:pb-5">
      {/* Hero */}
      <header className="relative mb-20 max-[768px]:mb-7">
        <h1 className="m-0 text-[var(--color-on-background)]">
          <span className="block text-[26px] font-semibold tracking-[-0.01em] mb-1 pt-2 max-[768px]:text-[20px] max-[768px]:pt-0">Hi! I&apos;m</span>{" "}
          <span className="display block italic text-[clamp(56px,15vw,150px)] text-[var(--color-highlight)] -ml-[0.04em] min-[769px]:-mt-[0.05em] min-[769px]:leading-[0.88]">
            Pushkar
          </span>
        </h1>
        {/* Phone only: signature beside the name */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/signature.png"
          alt=""
          aria-hidden="true"
          className="signature-img hidden max-[768px]:block absolute right-[6px] top-[-6px] w-[150px] object-contain opacity-85 rotate-[25deg] pointer-events-none"
        />
        <p className="text-[22px] font-medium mt-1 mb-6 text-[var(--color-on-background)] max-[768px]:text-[16px] max-[768px]:mt-3 max-[768px]:mb-5">
          i build{" "}
          <TransitionLink href="/projects" className="interactive-word">
            stuff
          </TransitionLink>
          .
        </p>

        <div className="flex flex-wrap gap-2">
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="social">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-[16px] h-[16px] shrink-0">
                {s.icon}
              </svg>
              <span className="label">{s.label}</span>
            </a>
          ))}
        </div>
      </header>

      {/* 01 About */}
      <section className="mb-20 max-[768px]:mb-7">
        <SectionHead num="01" title="about" jp="自己紹介" />
        <p className="text-[16px] max-[640px]:text-[14px] leading-[1.7] max-[640px]:leading-[1.6] font-medium m-0 mb-4 max-w-[620px]">
          I&apos;m a second-year computer science student and software developer focused on building clean, scalable
          applications and exploring new technologies.
        </p>
        <p className="text-[16px] max-[640px]:text-[14px] leading-[1.7] max-[640px]:leading-[1.6] font-medium m-0 mb-6 max-w-[620px] text-[var(--color-outline)]">
          When I&apos;m not coding, I&apos;m usually{" "}
          <TransitionLink href="/sketch" className="interactive-word">sketching</TransitionLink>{" "}
          random ideas that don&apos;t always make sense at first, playing <TransitionLink href="/play" className="interactive-word">games</TransitionLink> to
          slow things down, tweaking my <TransitionLink href="/gear" className="interactive-word">gear</TransitionLink> just
          because I can, or just <TransitionLink href="/listen" className="interactive-word">listening</TransitionLink> to{" "}
          <a href="https://en.wikipedia.org/wiki/OK_Computer" target="_blank" rel="noopener noreferrer" className="interactive-word">
            something
          </a>{" "}
          on repeat while figuring things out in my head.
        </p>

        <p className="eyebrow mb-2">featured project</p>
        {featuredProjects.map((p) => {
          const main = p.links[0];
          return (
            <a key={p.name} href={main.href} target="_blank" rel="noopener noreferrer" className="featured">
              {p.image && (
                <span className="featured-thumb">
                  <Image src={p.image} alt={`${p.name} home screen`} width={1440} height={900} sizes="(max-width: 768px) 100vw, 300px" />
                </span>
              )}
              <span className="featured-body">
                <span className="featured-name display pencil">{p.name}</span>
                <span className="featured-kind">{p.kind}</span>
                <span className="featured-summary">{p.summary}</span>
                <span className="featured-link mono">{new URL(main.href).host} ↗</span>
              </span>
            </a>
          );
        })}
        <TransitionLink href="/projects" className="featured-all">
          all projects →
        </TransitionLink>

        <p className="eyebrow mb-2">the rest of me</p>
        <div className="bento">
          {/* 1. GitHub */}
          <a href={links.github} target="_blank" rel="noopener noreferrer" className="tile tile-flat tile-gh">
            <div className="gh-top">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-[30px] h-[30px]" aria-hidden="true">
                <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
              </svg>
              <span className="mono text-[11px] opacity-60">@entr0py-y</span>
            </div>
            <svg className="gh-line" viewBox="0 0 240 120" aria-hidden="true" preserveAspectRatio="none">
              <path d="M0 96 C 40 80, 60 100, 96 64 S 150 20, 186 44 S 226 30, 240 12" />
            </svg>
            <div className="gh-graph" aria-hidden="true">
              {ghCells.map((l, i) => (
                <i key={i} style={{ opacity: GH_LEVELS[l] }} />
              ))}
            </div>
            <div className="tile-body">
              <div>
                <div className="tile-title pencil">GitHub</div>
                <div className="tile-jp">コード</div>
              </div>
            </div>
          </a>

          {/* 2. Steam: the latest game as a poster */}
          <SteamTile />

          {/* 3. Gears: the setup through a viewfinder */}
          <TransitionLink href="/gear" className="cell cell-ge">
            <div className="cell-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/gear/setup.jpg" alt="" loading="eager" />
              <span className="ge-focus" aria-hidden="true" />
              <CellFoot title="Gears" jp="道具" />
            </div>
            <CellGo />
          </TransitionLink>

          {/* 4. Sketches: two pages, one on top of the other */}
          <TransitionLink href="/sketch" className="cell cell-sk">
            <div className="cell-face">
              <span className="sk-sheet sk-back" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/sketch/sketch5.jpeg" alt="" loading="eager" />
              </span>
              <span className="sk-sheet sk-front" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/sketch/sketch3.jpeg" alt="" loading="eager" />
              </span>
              <CellFoot title="Sketches" jp="スケッチ" />
            </div>
            <CellGo />
          </TransitionLink>
        </div>
      </section>

      {/* 02 Playlist */}
      <section className="mb-20 max-[768px]:mb-7">
        <SectionHead num="02" title="what i'm listening to" jp="プレイリスト" />
        <div className="record-wrap relative flex items-center gap-8 max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-5">
          <TransitionLink href="/listen" className="record no-underline" aria-label="Open the player">
            <span className="disc" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ALBUM_ART} alt="Plastic Airbag" className="sleeve album-art" />
          </TransitionLink>
          <div className="pl-[84px] max-[768px]:pl-0 relative z-[3]">
            <div className="eyebrow mb-2">now on repeat</div>
            <div className="display text-[40px] leading-none mb-4">Plastic Airbag</div>
            <TransitionLink href="/listen" className="btn-line text-[12px] h-[34px]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-[11px] h-[11px]">
                <path d="M6 4l14 8-14 8z" />
              </svg>
              open the player
            </TransitionLink>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/signature.png"
            alt="Signature"
            className="signature-img max-[768px]:hidden absolute right-[-60px] top-[-62px] w-[320px] object-contain opacity-85 rotate-[30deg] pointer-events-none max-[768px]:right-[-40px] max-[768px]:top-[-50px] max-[768px]:w-[210px]"
          />
        </div>
      </section>

      {/* 03 Contact */}
      <section className="mb-6 max-[768px]:mb-0">
        <SectionHead num="03" title="contact" jp="連絡先" />
        <p className="display text-[clamp(26px,5.4vw,52px)] max-[768px]:leading-[1.22] m-0 mb-4 max-w-[620px]">
          Got a project, a collab, or just a random idea? <span className="italic text-[var(--color-highlight)]">I&apos;m down.</span>
        </p>
        <p className="text-[14px] leading-[1.7] font-medium m-0 mb-6 max-w-[560px] text-[var(--color-outline)]">
          Hit me up on{" "}
          <a href={links.whatsapp} className="inline-link" target="_blank" rel="noopener noreferrer">WhatsApp</a> or{" "}
          <a href={links.discord} className="inline-link" target="_blank" rel="noopener noreferrer">Discord</a>. If you prefer
          keeping things simple, <a href={`mailto:${links.email}`} className="inline-link">email</a> works just as well.
        </p>
        <div className="flex flex-wrap gap-2">
          <CopyEmailButton />
          <a href={links.resume} download className="btn-line">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Resume
          </a>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
