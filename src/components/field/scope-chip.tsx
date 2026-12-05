import type { CSSProperties, ReactNode } from "react";

function edge(color: string): string {
  return `color-mix(in srgb, ${color} 55%, #3a4034)`;
}

export function ScopeRow(props: { label: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="scope-row" role="group" aria-label={props.label} style={props.style}>
      {props.children}
    </div>
  );
}

/** Pill chip. Selected is solid gold. A dot keeps the varietal color. */
export function ScopeChip(props: {
  label: string;
  color?: string;
  pressed: boolean;
  dot?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick: () => void;
}) {
  const color = props.color || "#d7d0c0";
  return (
    <button
      type="button"
      className={props.className ? `scope-chip ${props.className}` : "scope-chip"}
      aria-pressed={props.pressed}
      onClick={props.onClick}
      style={{
        ...(props.pressed ? {} : { borderColor: edge(color) }),
        maxWidth: "100%",
        overflow: "hidden",
        minWidth: 0,
        ...props.style,
      }}
    >
      {props.dot ? <i style={{ background: props.pressed ? "#1a1408" : color }} /> : null}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block", minWidth: 0 }}>{props.label}</span>
    </button>
  );
}