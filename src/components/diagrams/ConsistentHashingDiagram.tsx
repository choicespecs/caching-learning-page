import { useState } from "react";
import { Node } from "./primitives/Node";

type Scheme = "modulo" | "consistent";

const KEY_COUNT = 12;
const KEYS = Array.from({ length: KEY_COUNT }, (_, i) => i);

// Modulo hashing: owner = key index mod node count. Changing the node count
// changes almost every remainder, so almost every key remaps.
function moduloOwners(nodeCount: number): number[] {
  return KEYS.map((k) => k % nodeCount);
}

// Consistent hashing: 3 nodes evenly spaced at 0/120/240 degrees on a ring,
// 12 keys evenly spaced at 15/45/75... degrees, each key owned by the next
// node clockwise. A 4th node inserted at 60 degrees only claims the keys
// between it and the previous node — everyone else's owner is untouched.
const CONSISTENT_BEFORE = [1, 1, 1, 1, 2, 2, 2, 2, 0, 0, 0, 0];
const CONSISTENT_AFTER = [3, 3, 1, 1, 2, 2, 2, 2, 0, 0, 0, 0];

const NODE_NAME = ["N0", "N1", "N2", "N3"];

const SLOT_W = 40;
const SLOT_H = 40;
const SLOT_GAP = 8;

export default function ConsistentHashingDiagram() {
  const [scheme, setScheme] = useState<Scheme>("modulo");

  const before = scheme === "modulo" ? moduloOwners(3) : CONSISTENT_BEFORE;
  const after = scheme === "modulo" ? moduloOwners(4) : CONSISTENT_AFTER;
  const movedCount = before.filter((o, i) => o !== after[i]).length;

  function row(owners: number[], highlightMoved: boolean) {
    return (
      <svg
        viewBox={`0 0 ${KEY_COUNT * (SLOT_W + SLOT_GAP)} 60`}
        width="100%"
        role="img"
        aria-label="Key ownership row"
      >
        {KEYS.map((k) => {
          const moved = highlightMoved && before[k] !== after[k];
          return (
            <Node
              key={k}
              x={k * (SLOT_W + SLOT_GAP)}
              y={0}
              width={SLOT_W}
              height={SLOT_H}
              label={`K${k}`}
              sublabel={NODE_NAME[owners[k]]}
              state={moved ? "warning" : "healthy"}
            />
          );
        })}
      </svg>
    );
  }

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Hashing scheme">
        <button
          type="button"
          role="tab"
          aria-selected={scheme === "modulo"}
          className={`diagram-toggle${scheme === "modulo" ? " diagram-toggle--active" : ""}`}
          onClick={() => setScheme("modulo")}
        >
          Modulo Hashing
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scheme === "consistent"}
          className={`diagram-toggle${scheme === "consistent" ? " diagram-toggle--active" : ""}`}
          onClick={() => setScheme("consistent")}
        >
          Consistent Hashing
        </button>
      </div>

      <p style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "0 0 4px" }}>
        3 nodes
      </p>
      {row(before, false)}

      <p style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)", color: "var(--diagram-text-muted)", margin: "12px 0 4px" }}>
        4 nodes (one added) — amber = moved to a new owner
      </p>
      {row(after, true)}

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        Adding a fourth node moved{" "}
        <strong style={{ color: "var(--diagram-text)" }}>
          {movedCount} of {KEY_COUNT} keys
        </strong>{" "}
        under {scheme === "modulo" ? "modulo hashing" : "consistent hashing"} —{" "}
        {scheme === "modulo"
          ? "changing the node count shifts almost every key's remainder, so nearly the entire cache is invalidated at once."
          : "only the keys between the new node and its clockwise neighbor move; every other key's owner is untouched."}
      </p>
    </div>
  );
}
