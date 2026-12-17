import type { Metadata } from "next";
import { Epilogue, Manrope, Caveat, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import TopNav from "@/components/TopNav";
import { RouteTransitionListener } from "@/components/TransitionLink";
import BackgroundCharacter from "@/components/BackgroundCharacter";
import Preloader from "@/components/Preloader";
import PersistentMusicEmbed from "@/components/PersistentMusicEmbed";
import CommandPalette from "@/components/CommandPalette";
import ThemeGate from "@/components/ThemeGate";
import HalftoneBg from "@/components/HalftoneBg";
import "./globals.css";

const epilogue = Epilogue({
  subsets: ["latin"],
  variable: "--font-epilogue",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quiet Space",
  description: "Quiet Space",
  openGraph: {
    title: "Quiet Space",
    description: "Quiet Space",
    siteName: "Quiet Space",
  },
  twitter: {
    title: "Quiet Space",
    description: "Quiet Space",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${epilogue.variable} ${manrope.variable} ${caveat.variable} ${instrument.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        {/* Before first paint: apply the saved theme (no light flash in dark mode), and
            on the first home page visit of a session show the moonshine / sunlight opener. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=document.documentElement;try{if(localStorage.getItem('theme')==='dark')h.classList.add('dark-mode')}catch(e){}try{if(location.pathname==='/'&&!sessionStorage.getItem('theme-picked')){h.classList.add('gate');window.addEventListener('load',function(){setTimeout(function(){if(!window.__gateLive)h.classList.remove('gate')},3000)})}}catch(e){}})()`,
          }}
        />
        <noscript>
          <style>{`#theme-gate{display:none!important}html.gate{overflow:auto!important}`}</style>
        </noscript>
      </head>
      <body>
        <ThemeGate />
        <RouteTransitionListener />
        <Preloader />
        <HalftoneBg />
        <BackgroundCharacter />
        <TopNav />
        {children}
        <PersistentMusicEmbed />
        <CommandPalette />
      </body>
    </html>
  );
}
