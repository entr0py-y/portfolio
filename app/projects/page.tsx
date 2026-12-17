import PageShell from "@/components/PageShell";

type Project = {
  name: string;
  kind: string;
  period: string;
  summary: string;
  tags: string[];
  details: string[];
  links: { label: string; href: string }[];
};

const projects: Project[] = [
  {
    name: "Vision-Aid",
    kind: "Assistive System for Visually Impaired",
    period: "Feb – Jul 2026",
    summary:
      "An assistive IoT solution combining wearable ESP32 microcontrollers with real-time computer vision to empower visually impaired individuals.",
    tags: ["Android", "ESP32", "YOLO", "IoT"],
    details: [
      "Developed an Android assistive app integrating ESP32-based hardware and real-time sensor data",
      "Integrated YOLO-based detection and SOS emergency alert system",
      "Built Wi-Fi communication pipeline connecting embedded hardware with backend APIs",
      "Implemented voice feedback and emergency assistance features for accessibility",
    ],
    links: [{ label: "GitHub", href: "https://github.com/entr0py-y/VisionAI" }],
  },
  {
    name: "Encrypt-Plus",
    kind: "Cryptographic Security & Quantum Readiness Analyzer",
    period: "Feb – Apr 2026",
    summary:
      "A developer security analysis tool designed to audit repositories and evaluate cryptographic algorithms for post-quantum vulnerability.",
    tags: ["Security", "Cryptography", "Post-quantum"],
    details: [
      "Developed a cryptographic security analyzer for repositories and codebases",
      "Implemented quantum-readiness assessment for cryptographic algorithms",
      "Generated reports to track cryptographic security findings",
      "Automated vulnerability detection and security risk analysis",
    ],
    links: [{ label: "GitHub", href: "https://github.com/entr0py-y/EncryptPlus" }],
  },
  {
    name: "Copify",
    kind: "Cross-Device File & Text Transfer",
    period: "Feb – Jul 2026",
    summary:
      "Move text, photos, videos and files between any two devices with a short code. No accounts, no app to install.",
    tags: ["Next.js", "Supabase", "WebRTC", "E2E encryption"],
    details: [
      "Send text or up to 10 photos, videos or files (200 MB) with a one-time code, QR code or link that expires in 1 minute to 1 hour",
      "Optional end-to-end encryption in the browser; the key travels only in the link, so the server can never read it",
      "Wi-Fi Bridge: a direct WebRTC connection between devices on the same network, so files never pass through a server",
      "Large files upload in parallel parts; codes grow longer under load, and it installs as an app that shows up in Android's share menu",
    ],
    links: [
      { label: "Live", href: "https://copify.sylk.monster" },
      { label: "GitHub", href: "https://github.com/entr0py-y/copify" },
    ],
  },
];

export default function ProjectsPage() {
  return (
    <PageShell
      page="/projects"
      aside={
        <div className="text-right max-[768px]:text-left">
          <div className="display text-[64px] leading-none">
            {String(projects.length).padStart(2, "0")}
          </div>
          <div className="eyebrow mt-1">built &amp; shipped</div>
        </div>
      }
    >
      <div>
        {projects.map((p, i) => (
          <article key={p.name} className="project">
            <span className="p-num">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                <h2 className="p-title m-0 font-normal">{p.name}</h2>
                <div className="flex items-center gap-2 pt-2">
                  {p.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={l.label === "Live" ? "btn-ink h-[32px] px-3.5 text-[12px]" : "btn-line h-[32px] px-3.5 text-[12px]"}
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap mb-3 text-[12.5px] font-semibold text-[var(--color-outline)]">
                <span>{p.kind}</span>
                <span className="opacity-40">/</span>
                <span className="mono text-[11px]">{p.period}</span>
              </div>

              <p className="text-[15px] leading-[1.65] text-[var(--color-on-background)] m-0 mb-4 max-w-[560px]">{p.summary}</p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {p.tags.map((t) => (
                  <span key={t} className="chip h-[24px] text-[11px] px-2.5">
                    {t}
                  </span>
                ))}
              </div>

              <details>
                <summary className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[var(--color-highlight)]">
                  <span className="plus mono text-[14px] leading-none">+</span> what I did
                </summary>
                <ul className="flex flex-col gap-2 list-none p-0 m-0 mt-3">
                  {p.details.map((d) => (
                    <li key={d} className="text-[13.5px] text-[var(--color-outline)] flex gap-3 items-start leading-relaxed">
                      <span className="mono text-[var(--color-highlight)] text-[11px] mt-[3px]">→</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </article>
        ))}
      </div>

      <p className="display italic text-[28px] text-[var(--color-outline)] mt-12 mb-0">
        more in the works<span className="text-[var(--color-highlight)]">…</span>
      </p>
    </PageShell>
  );
}
