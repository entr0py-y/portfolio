// Projects shown on the Projects page and the featured cards on the home page.

export type Project = {
  name: string;
  kind: string;
  period: string;
  summary: string;
  tags: string[];
  details: string[];
  links: { label: string; href: string }[];
  image?: string; // screenshot shown on the home page
};

export const projects: Project[] = [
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
    image: "/projects/copify.jpg",
    links: [
      { label: "Live", href: "https://copify.sylk.monster" },
      { label: "GitHub", href: "https://github.com/entr0py-y/copify" },
    ],
  },
];

/** The project featured on the home page. */
export const featuredProjects: Project[] = ["Copify"]
  .map((name) => projects.find((p) => p.name === name))
  .filter((p): p is Project => Boolean(p));
