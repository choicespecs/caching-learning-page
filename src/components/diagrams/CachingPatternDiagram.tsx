import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";
import { InfoPanel } from "./primitives/InfoPanel";

type Pattern = "aside" | "read-through" | "write-through" | "write-behind";

interface StageSpec {
  id: string;
  label: string;
  note: string;
}

const STAGES: Record<Pattern, StageSpec[]> = {
  aside: [
    { id: "request", label: "App Request", note: "The application needs a value for a key." },
    {
      id: "check",
      label: "Check Cache",
      note: "The application explicitly checks the cache first. It's 'aside' the main path — the cache is a separate lookup the app code is responsible for, not something wired transparently underneath it.",
    },
    {
      id: "db",
      label: "Read DB (on miss)",
      note: "On a miss, the application itself queries the database directly.",
    },
    {
      id: "populate",
      label: "Populate Cache",
      note: "The application writes the freshly-read value into the cache so the next request for this key is a hit.",
    },
    { id: "return", label: "Return to App", note: "The value is returned to the caller." },
  ],
  "read-through": [
    { id: "request", label: "App Request", note: "The application asks the cache for a key — and only ever talks to the cache, never the database directly." },
    {
      id: "cache",
      label: "Cache",
      note: "On a miss, the cache library itself (via a configured loader function) is responsible for fetching from the database — the application code doesn't know or care whether it was a hit or miss.",
    },
    { id: "db", label: "Database", note: "The cache's loader queries the database on the cache's behalf." },
    {
      id: "return",
      label: "Return via Cache",
      note: "The cache stores the loaded value for next time and returns it, all inside the cache layer.",
    },
  ],
  "write-through": [
    { id: "write", label: "App Write", note: "The application writes a value." },
    { id: "cache", label: "Cache", note: "The write goes to the cache first." },
    {
      id: "db",
      label: "Database",
      note: "The cache synchronously writes through to the database before anything is acknowledged.",
    },
    {
      id: "ack",
      label: "Ack to App",
      note: "The app only receives its acknowledgment once both the cache and the database are updated — strongly consistent, but every write is only as fast as the database.",
    },
  ],
  "write-behind": [
    { id: "write", label: "App Write", note: "The application writes a value." },
    {
      id: "cache",
      label: "Cache (ack now)",
      note: "The cache accepts the write and acknowledges immediately — the app sees low write latency.",
    },
    {
      id: "queue",
      label: "Write-Behind Queue",
      note: "Instead of writing to the database synchronously, the cache places the write on an internal queue.",
    },
    {
      id: "db",
      label: "Database (async)",
      note: "A background process flushes queued writes to the database later, often batched. Faster writes, but a cache or process crash before the flush can lose data.",
    },
  ],
};

const PATTERN_LABEL: Record<Pattern, string> = {
  aside: "Cache-Aside",
  "read-through": "Read-Through",
  "write-through": "Write-Through",
  "write-behind": "Write-Behind",
};

const NODE_WIDTH = 150;
const NODE_HEIGHT = 56;
const NODE_GAP = 50;
const ROW_Y = 20;

export default function CachingPatternDiagram() {
  const [pattern, setPattern] = useState<Pattern>("aside");
  const [selected, setSelected] = useState<string | null>(null);

  const stages = STAGES[pattern];
  const maxStages = Math.max(...Object.values(STAGES).map((s) => s.length));
  const viewWidth = maxStages * (NODE_WIDTH + NODE_GAP) - NODE_GAP + 20;
  const viewHeight = ROW_Y + NODE_HEIGHT + 30;
  const rowWidth = stages.length * (NODE_WIDTH + NODE_GAP) - NODE_GAP;
  const offsetX = (viewWidth - 20 - rowWidth) / 2;

  const xById = Object.fromEntries(
    stages.map((s, i) => [s.id, offsetX + i * (NODE_WIDTH + NODE_GAP)]),
  );

  const selectedStage = stages.find((s) => s.id === selected) ?? null;

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Caching pattern">
        {(Object.keys(STAGES) as Pattern[]).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={pattern === p}
            className={`diagram-toggle${pattern === p ? " diagram-toggle--active" : ""}`}
            onClick={() => {
              setPattern(p);
              setSelected(null);
            }}
          >
            {PATTERN_LABEL[p]}
          </button>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        width="100%"
        role="img"
        aria-label={`${PATTERN_LABEL[pattern]} flow`}
      >
        {stages.slice(1).map((s, i) => {
          const prev = stages[i];
          return (
            <Arrow
              key={s.id}
              x1={xById[prev.id] + NODE_WIDTH}
              y1={ROW_Y + NODE_HEIGHT / 2}
              x2={xById[s.id]}
              y2={ROW_Y + NODE_HEIGHT / 2}
              dashed={pattern === "write-behind" && s.id === "db"}
              state={pattern === "write-behind" && s.id === "db" ? "warning" : "neutral"}
            />
          );
        })}
        {stages.map((s) => (
          <Node
            key={s.id}
            x={xById[s.id]}
            y={ROW_Y}
            width={NODE_WIDTH}
            height={NODE_HEIGHT}
            label={s.label}
            onClick={() => setSelected(s.id)}
          />
        ))}
      </svg>

      <InfoPanel
        label={selectedStage?.label ?? null}
        content={selectedStage?.note ?? null}
        hint="Click a stage to see what happens there."
      />
    </div>
  );
}
