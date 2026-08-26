import { useState } from "react";
import { Node } from "./primitives/Node";

type Policy = "lru" | "fifo" | "lfu";

interface Step {
  key: string;
  hit: boolean;
  cache: string[];
  evicted: string | null;
}

const SEQUENCE = ["A", "B", "C", "A", "D", "B", "E"];

// Precomputed by hand for a 3-slot cache walking through SEQUENCE, so the
// three policies visibly diverge on the same access pattern.
const STEPS: Record<Policy, Step[]> = {
  lru: [
    { key: "A", hit: false, cache: ["A"], evicted: null },
    { key: "B", hit: false, cache: ["A", "B"], evicted: null },
    { key: "C", hit: false, cache: ["A", "B", "C"], evicted: null },
    { key: "A", hit: true, cache: ["B", "C", "A"], evicted: null },
    { key: "D", hit: false, cache: ["C", "A", "D"], evicted: "B" },
    { key: "B", hit: false, cache: ["A", "D", "B"], evicted: "C" },
    { key: "E", hit: false, cache: ["D", "B", "E"], evicted: "A" },
  ],
  fifo: [
    { key: "A", hit: false, cache: ["A"], evicted: null },
    { key: "B", hit: false, cache: ["A", "B"], evicted: null },
    { key: "C", hit: false, cache: ["A", "B", "C"], evicted: null },
    { key: "A", hit: true, cache: ["A", "B", "C"], evicted: null },
    { key: "D", hit: false, cache: ["B", "C", "D"], evicted: "A" },
    { key: "B", hit: true, cache: ["B", "C", "D"], evicted: null },
    { key: "E", hit: false, cache: ["C", "D", "E"], evicted: "B" },
  ],
  lfu: [
    { key: "A", hit: false, cache: ["A"], evicted: null },
    { key: "B", hit: false, cache: ["A", "B"], evicted: null },
    { key: "C", hit: false, cache: ["A", "B", "C"], evicted: null },
    { key: "A", hit: true, cache: ["A", "C", "B"], evicted: null },
    { key: "D", hit: false, cache: ["A", "C", "D"], evicted: "B" },
    { key: "B", hit: false, cache: ["A", "D", "B"], evicted: "C" },
    { key: "E", hit: false, cache: ["A", "B", "E"], evicted: "D" },
  ],
};

const POLICY_LABEL: Record<Policy, string> = {
  lru: "LRU (Least Recently Used)",
  fifo: "FIFO (First In, First Out)",
  lfu: "LFU (Least Frequently Used)",
};

const SLOT_W = 90;
const SLOT_H = 44;
const SLOT_GAP = 14;

export default function EvictionDiagram() {
  const [policy, setPolicy] = useState<Policy>("lru");
  const [stepIndex, setStepIndex] = useState(0);

  const steps = STEPS[policy];
  const step = steps[stepIndex];
  const hits = steps.slice(0, stepIndex + 1).filter((s) => s.hit).length;

  function selectPolicy(p: Policy) {
    setPolicy(p);
    setStepIndex(0);
  }

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Eviction policy">
        {(Object.keys(STEPS) as Policy[]).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={policy === p}
            className={`diagram-toggle${policy === p ? " diagram-toggle--active" : ""}`}
            onClick={() => selectPolicy(p)}
          >
            {POLICY_LABEL[p]}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 60" width="100%" role="img" aria-label="Access sequence">
        {SEQUENCE.map((key, i) => (
          <Node
            key={i}
            x={i * 78}
            y={0}
            width={64}
            height={44}
            label={key}
            state={
              i > stepIndex ? "neutral" : steps[i].hit ? "healthy" : "warning"
            }
            onClick={() => setStepIndex(i)}
          />
        ))}
      </svg>

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 12px",
        }}
      >
        Access sequence (3-slot cache) — click a step, or use the buttons below. Green = hit,
        amber = miss.
      </p>

      <div className="diagram-toggle-group" role="group" aria-label="Step controls">
        <button
          type="button"
          className="diagram-toggle"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
        >
          ← Prev
        </button>
        <button
          type="button"
          className="diagram-toggle"
          disabled={stepIndex === steps.length - 1}
          onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
        >
          Next →
        </button>
      </div>

      <svg viewBox={`0 0 ${3 * (SLOT_W + SLOT_GAP)} 60`} width="100%" role="img" aria-label="Cache contents after this step">
        {[0, 1, 2].map((slot) => {
          const key = step.cache[slot];
          return (
            <Node
              key={slot}
              x={slot * (SLOT_W + SLOT_GAP)}
              y={0}
              width={SLOT_W}
              height={SLOT_H}
              label={key ?? "—"}
              state={key === step.key ? (step.hit ? "healthy" : "warning") : "neutral"}
            />
          );
        })}
      </svg>

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        Step {stepIndex + 1}/{steps.length}: access <strong style={{ color: "var(--diagram-text)" }}>{step.key}</strong> —{" "}
        {step.hit ? "hit" : "miss"}
        {step.evicted && (
          <>
            , evicting <strong style={{ color: "var(--diagram-text)" }}>{step.evicted}</strong>
          </>
        )}
        . {hits}/{stepIndex + 1} accesses so far have been hits under {POLICY_LABEL[policy]}.
      </p>
    </div>
  );
}
