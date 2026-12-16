// Every page of the site, with the labels the header, nav and command palette use.

export interface SitePage {
  href: string;
  title: string;
  jp: string;
  blurb: string;
}

export const pages: SitePage[] = [
  { href: "/", title: "Home", jp: "ホーム", blurb: "start here" },
  { href: "/projects", title: "Projects", jp: "作品", blurb: "Things I've built and actually care about." },
  { href: "/work", title: "Work", jp: "経歴", blurb: "What I've built, explored, and learned along the way." },
  { href: "/sketch", title: "Sketch", jp: "スケッチ", blurb: "Random ideas, rough thoughts, unfinished things." },
  { href: "/play", title: "Play", jp: "ゲーム", blurb: "Big fan of story-driven games and JRPGs." },
  { href: "/gear", title: "Gear", jp: "道具", blurb: "The things on (and under) my desk." },
  { href: "/listen", title: "Listen", jp: "音楽", blurb: "Usually looping the same few tracks." },
];

export function pageFor(href: string): SitePage {
  return pages.find((p) => p.href === href) ?? pages[0];
}

/** "02" for the second page after home, and so on. */
export function pageNumber(href: string): string {
  const i = pages.findIndex((p) => p.href === href);
  return String(Math.max(i, 0)).padStart(2, "0");
}

export const links = {
  email: "pushkarjha880@gmail.com",
  github: "https://github.com/entr0py-y",
  linkedin: "https://linkedin.com/in/pushk4rjha",
  instagram: "https://www.instagram.com/sinofenvy0",
  whatsapp: "https://wa.me/917982499778",
  discord: "https://discord.com/users/870170395448320040",
  resume: "/PushkarJhaResume.pdf",
};
