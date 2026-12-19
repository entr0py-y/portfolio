"use client";

import { usePathname } from "next/navigation";

export default function BackgroundCharacter() {
  const pathname = usePathname();
  const isListenPage = pathname === "/listen";
  const isWorkPage = pathname === "/work";
  const isProjectsPage = pathname === "/projects";

  let containerClassName = "fixed bottom-[-20px] right-[-20px] w-[575px] pointer-events-none z-0 scale-x-[-1] max-[768px]:w-[130vw] max-[768px]:max-w-[550px] max-[768px]:opacity-80 max-[768px]:bottom-[-10px] bg-character";
  let imgSrc = "/character.png";
  let imgClassName = "w-full h-auto block";
  let imgOpacity = 0.12;

  if (isListenPage) {
    containerClassName = "fixed bottom-[-90px] right-[-80px] w-[575px] pointer-events-none z-0 scale-x-[-1] max-[768px]:w-[130vw] max-[768px]:max-w-[550px] max-[768px]:opacity-80 max-[768px]:bottom-[-50px] max-[768px]:right-[-50px] bg-character";
    imgSrc = "/listen.png";
    imgClassName = "w-full h-auto block bg-character-img";
    imgOpacity = 0.14;
  } else if (isWorkPage || isProjectsPage) {
    containerClassName = "fixed bottom-[-15px] right-[-20px] w-[400px] pointer-events-none z-0 scale-x-[-1] max-[768px]:w-[280px] max-[768px]:opacity-80 max-[768px]:bottom-[-10px] max-[768px]:right-[-10px] bg-character";
    imgSrc = "/work.png";
    imgClassName = "w-full h-auto block bg-character-img";
    imgOpacity = 0.14;
  }

  // Home and the other default pages: on laptops the big katakana lettering,
  // on phones the original character (unchanged).
  if (!isListenPage && !isWorkPage && !isProjectsPage) {
    return (
      <>
        <Layer
          className="absolute top-[136px] right-[260px] pointer-events-none z-0 max-[768px]:hidden bg-character"
          src="/menacing.png"
          imgClassName="h-[80vh] w-auto block"
          opacity={0.5}
          pixelated={false}
        />
        <Layer
          className="fixed bottom-[-20px] right-[-20px] w-[575px] pointer-events-none z-0 scale-x-[-1] min-[769px]:hidden max-[768px]:w-[130vw] max-[768px]:max-w-[550px] max-[768px]:opacity-80 max-[768px]:bottom-[-10px] bg-character"
          src="/character.png"
          imgClassName="w-full h-auto block"
          opacity={0.12}
          pixelated
        />
      </>
    );
  }

  return (
    <div className={containerClassName} aria-hidden="true">
      {/* Her silhouette in the page colour, so the halftone squares behind stop at her outline. */}
      <div
        className="absolute inset-0"
        style={{
          background: "var(--color-background)",
          WebkitMaskImage: `url(${imgSrc})`,
          maskImage: `url(${imgSrc})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      />
      {/* Using img tag to match original behavior exactly */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt=""
        className={`relative ${imgClassName}`}
        style={{ imageRendering: "pixelated", opacity: imgOpacity }}
      />
    </div>
  );
}

/* One background picture: its colour is the page colour inside a mask of the
   picture's own shape, so the halftone squares behind stop at its outline. */
function Layer({
  className,
  src,
  imgClassName,
  opacity,
  pixelated,
}: {
  className: string;
  src: string;
  imgClassName: string;
  opacity: number;
  pixelated: boolean;
}) {
  return (
    <div className={className} aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: "var(--color-background)",
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className={`relative ${imgClassName}`}
        style={{ imageRendering: pixelated ? "pixelated" : "auto", opacity }}
      />
    </div>
  );
}
