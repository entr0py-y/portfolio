import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import TransitionLink from "@/components/TransitionLink";
import { links } from "@/lib/pages";

const achievements = [
  { place: "Winner", event: "GenCodeX Hackathon", where: "", teams: "200+", date: "Mar 2026" },
  { place: "Finalist", event: "Brainwave 2.0 Hackathon", where: "Delhi Technological University", teams: "800+", date: "Jan 2026" },
  { place: "Finalist", event: "Zinnovatio Ideathon", where: "Chandigarh University", teams: "890+", date: "Oct 2026" },
];

const stack = [
  { group: "Languages", items: ["C/C++ (Arduino)", "Python", "Java"] },
  { group: "Embedded Systems", items: ["ESP32", "ESP8266", "Arduino IDE", "Firmware Development", "WiFi UART"] },
  { group: "Android Development", items: ["Android Studio", "Java", "Android UI Development", "API Integration"] },
  { group: "Web & Backend", items: ["HTML", "CSS", "JavaScript", "REST APIs", "API integration", "HTTP"] },
  { group: "Tools", items: ["Git", "GitHub", "Android Studio", "Arduino IDE"] },
  { group: "Core Concepts", items: ["Data Structures & Algorithms", "OOP"] },
];

function Label({ children, jp }: { children: React.ReactNode; jp: string }) {
  return (
    <div className="flex items-baseline gap-3 mb-6">
      <h2 className="eyebrow m-0 text-[var(--color-on-background)]">{children}</h2>
      <span className="jp text-[11px] text-[var(--color-highlight)]">{jp}</span>
      <span className="flex-1 h-px bg-[var(--color-rule)] translate-y-[-3px]" />
    </div>
  );
}

export const metadata: Metadata = { title: "Work" };

export default function WorkPage() {
  return (
    <PageShell
      page="/work"
      aside={
        <div className="flex flex-wrap gap-2">
          <a href={links.resume} download className="btn-ink">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download Resume
          </a>
          <TransitionLink href="/projects" className="btn-line">
            Projects →
          </TransitionLink>
        </div>
      }
    >
      {/* Experience */}
      <section className="mb-14">
        <Label jp="職歴">Experience</Label>
        <div className="timeline">
          <div className="t-item now">
            <div className="flex justify-between items-baseline flex-wrap gap-2">
              <h3 className="display text-[30px] leading-[1.05] m-0 font-normal">
                Embedded Systems &amp; Android Development Intern
              </h3>
              <span className="chip h-[24px] text-[11px]">
                Sep 2026 – now
              </span>
            </div>
            <div className="text-[13.5px] text-[var(--color-highlight)] font-bold mt-2 mb-3">Exponent Solutions / Skyjumper</div>
            <ul className="flex flex-col gap-2 list-none p-0 m-0">
              {[
                "Developing Android applications with backend API integration.",
                "Working on embedded systems, firmware, and hardware-software integration.",
                "Implementing communication between microcontrollers and application backends.",
              ].map((d) => (
                <li key={d} className="text-[14px] text-[var(--color-outline)] flex gap-3 items-start leading-relaxed">
                  <span className="mono text-[var(--color-highlight)] text-[11px] mt-[3px]">→</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="mb-14">
        <Label jp="実績">Achievements</Label>
        <div className="grid grid-cols-3 gap-3 max-[700px]:grid-cols-1">
          {achievements.map((a) => (
            <div key={a.event} className={`stat ${a.place === "Winner" ? "border-[var(--color-highlight)]" : ""}`}>
              <div className="flex items-center justify-between">
                <span className={`eyebrow ${a.place === "Winner" ? "text-[var(--color-highlight)]" : ""}`}>
                  {a.place === "Winner" ? "★ " : ""}
                  {a.place}
                </span>
                <span className="mono text-[10.5px] text-[var(--color-outline)]">{a.date}</span>
              </div>
              <div className="big mt-3">{a.teams}</div>
              <div className="text-[11px] text-[var(--color-outline)] font-semibold -mt-0.5">teams</div>
              <div className="text-[13.5px] font-bold mt-3 leading-snug">{a.event}</div>
              {a.where && <div className="text-[12px] text-[var(--color-outline)]">{a.where}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Stack */}
      <section className="mb-14">
        <Label jp="技術">Tech Stack</Label>
        <div className="flex flex-col">
          {stack.map((s) => (
            <div
              key={s.group}
              className="grid grid-cols-[190px_1fr] gap-4 py-3.5 border-b border-[var(--color-rule)] first:border-t max-[640px]:grid-cols-1 max-[640px]:gap-2"
            >
              <div className="text-[13px] font-bold pt-1">{s.group}</div>
              <div className="flex flex-wrap gap-1.5">
                {s.items.map((it) => (
                  <span key={it} className="chip h-[26px] text-[11.5px] font-semibold">
                    {it}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="mb-4">
        <Label jp="学歴">Education</Label>
        <div className="timeline flex flex-col gap-6">
          <div className="t-item">
            <div className="flex justify-between items-baseline flex-wrap gap-2">
              <h3 className="text-[16px] font-bold m-0">B.Tech in Computer Science (Data Science)</h3>
              <span className="mono text-[11px] text-[var(--color-outline)]">2025 – 2029</span>
            </div>
            <div className="text-[13px] text-[var(--color-outline)] mt-1">Guru Gobind Singh Indraprastha University (GGSIPU)</div>
          </div>
          <div className="t-item">
            <div className="flex justify-between items-baseline flex-wrap gap-2">
              <h3 className="text-[16px] font-bold m-0">CBSE Class XII</h3>
              <span className="mono text-[11px] text-[var(--color-outline)]">2025</span>
            </div>
            <div className="text-[13px] text-[var(--color-outline)] mt-1">JNV Delhi-II</div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
