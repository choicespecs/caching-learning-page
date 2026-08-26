import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "hit" | "miss";

const NODE_W = 130;
const NODE_H = 48;
const NODE_Y = 60;

export default function CacheHierarchyDiagram() {
  const [mode, setMode] = useState<Mode>("hit");

  const clientX = 0;
  const cacheX = 245;
  const dbX = 490;

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Request outcome">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "hit"}
          className={`diagram-toggle${mode === "hit" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("hit")}
        >
          Cache Hit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "miss"}
          className={`diagram-toggle${mode === "miss" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("miss")}
        >
          Cache Miss
        </button>
      </div>

      <svg
        viewBox="0 0 620 190"
        width="100%"
        role="img"
        aria-label={mode === "hit" ? "Cache hit request path" : "Cache miss request path"}
      >
        <Node x={clientX} y={NODE_Y} width={NODE_W} height={NODE_H} label="Client" />
        <Node
          x={cacheX}
          y={NODE_Y}
          width={NODE_W}
          height={NODE_H}
          label="Cache"
          state="healthy"
        />
        <Node
          x={dbX}
          y={NODE_Y}
          width={NODE_W}
          height={NODE_H}
          label="Database"
          state={mode === "miss" ? "warning" : "neutral"}
        />

        {/* Request lane, above the nodes */}
        <Arrow x1={clientX + NODE_W} y1={40} x2={cacheX} y2={40} label="GET key" />
        {mode === "miss" && (
          <Arrow
            x1={cacheX + NODE_W}
            y1={40}
            x2={dbX}
            y2={40}
            label="miss →"
            state="warning"
          />
        )}

        {/* Response lanes, below the nodes */}
        {mode === "hit" ? (
          <Arrow
            x1={cacheX}
            y1={150}
            x2={clientX + NODE_W}
            y2={150}
            label="~1ms"
            state="healthy"
          />
        ) : (
          <>
            <Arrow
              x1={dbX}
              y1={128}
              x2={cacheX + NODE_W}
              y2={128}
              label="row(s), populate cache"
              state="warning"
              dashed
            />
            <Arrow
              x1={cacheX}
              y1={152}
              x2={clientX + NODE_W}
              y2={152}
              label="~50ms"
              state="warning"
            />
          </>
        )}
      </svg>

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        {mode === "hit" ? (
          <>
            The cache already holds the value, so the request never reaches the database — the
            client gets an answer in roughly the time it takes to hit memory, not disk.
          </>
        ) : (
          <>
            The cache doesn't have the value, so the request falls through to the database, the
            result is written back into the cache for next time, and only then does it return to
            the client — an order of magnitude slower than a hit.
          </>
        )}
      </p>
    </div>
  );
}
