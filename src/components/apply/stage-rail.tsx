import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { stageIconSrc } from "@/lib/field/phenology";
import { RAIL_CHIP, railCountsAsTap, railFrame, railTap } from "@/lib/field/stage-rail";

function Stack(props: { side: "left" | "right"; count: number; gold: boolean; onTap: () => void }) {
  if (props.count <= 0) return null;
  const depth = Math.min(3, props.count);
  return (
    <button
      type="button"
      className={`fb-stack is-${props.side}${props.gold ? " is-now" : ""}`}
      aria-label={props.side === "left" ? "Earlier stages" : "Later stages"}
      onClick={props.onTap}
    >
      {Array.from({ length: depth }, (_, index) => (
        <i key={index} style={props.side === "left" ? { left: index * 3 } : { right: index * 3 }} />
      ))}
    </button>
  );
}

/** Stage chips. Flat when every chip fits, otherwise five centered on the preview. A drag is not a tap. */
export function StageRail(props: {
  stages: readonly string[];
  now: string;
  viewed: string;
  onView: (stage: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const drag = useRef<{ x: number; y: number; lastX: number; lastY: number; held: boolean } | null>(null);
  const suppress = useRef(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const frame = railFrame(props.stages, props.now, props.viewed, width > 0 ? width : undefined);
  const scrollAll = frame.left.length > 0 || frame.right.length > 0;
  const shown = scrollAll ? props.stages : frame.visible;
  const flat = frame.left.length === 0 && frame.right.length === 0 && props.stages.length > 5;
  const go = (stage: string) => {
    if (stage !== props.viewed) props.onView(stage);
  };
  const endDrag = (x: number, _y: number) => {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    if (Math.abs(x - start.x) > 8) suppress.current = true;
  };
  const viewedRef = useRef(props.viewed);
  const onViewRef = useRef(props.onView);
  const stagesRef = useRef(props.stages);
  viewedRef.current = props.viewed;
  onViewRef.current = props.onView;
  stagesRef.current = props.stages;
  const shift = useRef(0);
  const nudge = (node: HTMLElement, dx: number) => {
    if (!dx) return false;
    if (node.scrollWidth > node.clientWidth + 4) {
      const before = node.scrollLeft;
      node.scrollLeft += dx;
      if (node.scrollLeft !== before) return true;
    }
    const row = node.querySelector<HTMLElement>(".fb-rail-row");
    if (!row) return false;
    const max = Math.max(0, row.scrollWidth - node.clientWidth);
    if (max <= 0) return false;
    const next = Math.min(max, Math.max(0, shift.current + dx));
    if (next === shift.current) return false;
    shift.current = next;
    row.style.transform = `translateX(${-next}px)`;
    return true;
  };
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      if (!(Math.abs(event.deltaX) > Math.abs(event.deltaY))) return;
      event.preventDefault();
      nudge(node, event.deltaX);
    };
    node.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => node.removeEventListener("wheel", onWheel, { capture: true });
  }, []);
  return (
    <div
      ref={ref}
      className={["fb-rail", "stage-rail", props.stages.length <= 4 ? "is-baby" : "", flat ? "is-flat" : ""].filter(Boolean).join(" ")}
      style={{ overflowX: "auto", overflowY: "hidden", whiteSpace: "nowrap", minWidth: 0, width: "100%", maxWidth: "100%" }}
      role="group"
      aria-label="Stage preview"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        suppress.current = false;
        drag.current = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, held: false };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start) return;
        const dx = event.clientX - start.lastX;
        start.lastX = event.clientX;
        start.lastY = event.clientY;
        const node = event.currentTarget;
        if (Math.abs(event.clientX - start.x) > 8 && nudge(node, -dx)) {
          start.held = true;
          try { node.setPointerCapture(event.pointerId); } catch { /* pointer already left */ }
        }
      }}
      onPointerUp={(event) => endDrag(event.clientX, event.clientY)}
      onPointerCancel={() => {
        const start = drag.current;
        endDrag(start ? start.lastX : 0, start ? start.lastY : 0);
      }}
      onDragStart={(event) => event.preventDefault()}
      onClickCapture={(event) => {
        if (railCountsAsTap(suppress.current)) return;
        event.preventDefault();
        event.stopPropagation();
        suppress.current = false;
      }}
    >
      <Stack side="left" count={scrollAll ? 0 : frame.left.length} gold={frame.nowSide === "left"} onTap={() => go(railTap(props.stages, props.now, props.viewed, "left"))} />
      <div className="fb-rail-row" style={scrollAll ? { flex: "0 0 auto", minWidth: "max-content" } : undefined}>
        {shown.map((name) => {
          const isNow = name === props.now;
          const preview = name === props.viewed && name !== props.now;
          const cls = ["fb-stage", isNow ? "is-now" : "", preview ? "is-preview" : ""].filter(Boolean).join(" ");
          return (
            <button
              key={name}
              type="button"
              className={cls}
              style={scrollAll ? { flex: "0 0 72px", width: 72, maxWidth: RAIL_CHIP, minWidth: 64 } : undefined}
              aria-pressed={name === props.viewed}
              aria-current={isNow ? "true" : undefined}
              onClick={() => go(railTap(props.stages, props.now, props.viewed, name))}
            >
              {isNow ? <em className="fb-now">Now</em> : null}
              {preview ? <em className="fb-preview">Preview</em> : null}
              <img src={stageIconSrc(name)} alt="" draggable={false} />
              <small>{name}</small>
            </button>
          );
        })}
      </div>
      <Stack side="right" count={scrollAll ? 0 : frame.right.length} gold={frame.nowSide === "right"} onTap={() => go(railTap(props.stages, props.now, props.viewed, "right"))} />
    </div>
  );
}
