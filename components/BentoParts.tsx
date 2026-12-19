import type { ReactNode } from "react";

/* Title row at the bottom of a bento cell */
export function CellFoot({ title, jp, aside }: { title: string; jp: string; aside?: ReactNode }) {
  return (
    <div className="cell-foot">
      <div>
        <div className="cell-title pencil">{title}</div>
        <div className="cell-jp">{jp}</div>
      </div>
      {aside && <div className="cell-aside mono">{aside}</div>}
    </div>
  );
}

/* The round arrow that sits in the cell's corner notch */
export function CellGo() {
  return (
    <span className="cell-go" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </span>
  );
}
