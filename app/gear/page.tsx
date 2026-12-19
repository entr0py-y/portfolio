import type { Metadata } from "next";
import Image from "next/image";
import PageShell from "@/components/PageShell";
import { pcSpecs, gearCategories } from "@/lib/content";

export const metadata: Metadata = { title: "Gear" };

export default function GearPage() {
  return (
    <PageShell page="/gear">
      <div className="fade-in fade-in-delay-2" style={{ fontFamily: "var(--font-body)" }}>

        {/* Main Workstation */}
        <section className="mb-10">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-[14px] font-bold text-[var(--color-on-background)] m-0">
              Main Workstation <span className="text-[var(--color-highlight)] font-normal text-[12px]">/ ワークステーション</span>
            </h2>
            <span className="text-[11px] font-mono text-[var(--color-outline)]">
              custom rig
            </span>
          </div>

          {/* Setup Photo */}
          <div className="relative w-full aspect-[4096/1864] rounded-xl overflow-hidden border-[1.5px] border-[var(--color-on-background)] mb-3.5 shadow-md bg-[#0a0a0a]">
            <Image
              src="/gear/setup.jpg"
              alt="Pushkar's PC Setup and Battlestation"
              fill
              className="object-cover object-center"
              priority
              unoptimized
              sizes="(max-width: 768px) 100vw, 650px"
            />
          </div>

          {/* PC Specs */}
          <div className="rounded-xl p-3.5 bg-[var(--color-surface)] border border-[var(--color-outline-variant)]">
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 max-[560px]:grid-cols-1">
              {pcSpecs.map((spec) => (
                <div key={spec.label} className="flex items-baseline justify-between py-1 border-b border-[var(--color-outline-variant)]/40 last:border-b-0">
                  <span className="text-[11.5px] font-medium text-[var(--color-outline)] shrink-0">
                    {spec.label}
                  </span>
                  <span className="text-[11.5px] font-semibold text-[var(--color-on-background)] opacity-90 text-right ml-3 truncate">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Segregated Gear Sections */}
        <div className="flex flex-col gap-9 mb-4">
          {gearCategories.map((category) => (
            <section key={category.title}>
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="text-[12px] font-bold text-[var(--color-on-background)] uppercase tracking-wider m-0">
                  {category.title} <span className="text-[var(--color-highlight)] font-normal text-[11px] capitalize">/ {category.jp}</span>
                </h3>
                <span className="text-[11px] text-[var(--color-outline)] font-mono">
                  {category.items.length} {category.items.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 max-[500px]:gap-1.5">
                {category.items.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col rounded-xl max-[500px]:rounded-lg bg-[var(--color-surface)] border-[1.5px] border-[var(--color-on-background)] overflow-hidden smooth-card no-underline group"
                  >
                    {/* Product Image */}
                    <div className="w-full aspect-[4/3] bg-[#1a1a1a] flex items-center justify-center p-2.5 max-[500px]:p-1.5">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="eager"
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="font-mono text-[11px] text-[#fdfdfb]/60 text-center leading-tight transition-transform duration-300 group-hover:scale-105">
                          {item.name}
                        </span>
                      )}
                    </div>
                    {/* Info */}
                    <div className="p-2.5 max-[500px]:p-1.5 flex flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-0.5">
                        <span className="text-[11.5px] max-[500px]:text-[10px] font-semibold text-[var(--color-on-background)] truncate pencil">
                          {item.name}
                        </span>
                        <span className="text-[10px] max-[500px]:text-[8px] text-[var(--color-outline)] opacity-70 group-hover:opacity-100 group-hover:text-[var(--color-highlight)] transition-colors shrink-0">
                          ↗
                        </span>
                      </div>
                      <span className="text-[10px] max-[500px]:text-[8.5px] text-[var(--color-outline)] truncate">
                        {item.detail}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>

      </div>
    </PageShell>
  );
}
