/**
 * RosterBadge.jsx — Floating, persistent, collapsible roster badge
 * 
 * Sits in the bottom-right corner of the screen at all times.
 * Collapsed: shows a pokéball icon + count.
 * Expanded: shows a scrollable mini-list of saved Pokémon with quick remove,
 *           type badges, BST, plus a link to jump to the full Roster tab.
 * 
 * Props:
 *   roster    — the roster hook object (from useRoster)
 *   allPokemon — the full EX array so we can look up Pokémon by ID
 *   onViewFull — callback to navigate to the Roster tab
 *   onClickPokemon — callback when a Pokémon in the list is clicked (opens detail modal)
 */
import { useState, useMemo } from "react";

const TC = {
  Normal:"#9DA0AA",Fire:"#FF9741",Water:"#3692DC",Electric:"#FBD100",Grass:"#38BF4B",
  Ice:"#4CD1C0",Fighting:"#E12C6A",Poison:"#B567CE",Ground:"#DA7842",Flying:"#8FA8DD",
  Psychic:"#FF6568",Bug:"#83C300",Rock:"#C8B686",Ghost:"#4C6AB2",Dragon:"#006FC9",
  Dark:"#5B5466",Steel:"#5A8EA2",Fairy:"#FB89EB"
};
const TB = ({type}) => type ? <span style={{padding:"1px 4px",borderRadius:3,fontSize:7,fontWeight:700,background:TC[type]||"#555",color:"#fff",display:"inline-block",marginRight:2}}>{type}</span> : null;

export default function RosterBadge({ roster, allPokemon, onViewFull, onClickPokemon }) {
  const [open, setOpen] = useState(false);

  /* Resolve roster IDs to full Pokémon objects */
  const rosterPokemon = useMemo(() => {
    if (!roster.ids.length) return [];
    const lookup = new Map(allPokemon.map(p => [p.id, p]));
    return roster.ids.map(id => lookup.get(id)).filter(Boolean);
  }, [roster.ids, allPokemon]);

  /* Type distribution for the mini-summary */
  const typeSummary = useMemo(() => {
    const counts = {};
    rosterPokemon.forEach(p => {
      counts[p.t1] = (counts[p.t1] || 0) + 1;
      if (p.t2) counts[p.t2] = (counts[p.t2] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [rosterPokemon]);

  const avgBst = rosterPokemon.length > 0
    ? Math.round(rosterPokemon.reduce((s, p) => s + p.bst, 0) / rosterPokemon.length)
    : 0;

  return (
    <div style={{
      position: "fixed", bottom: 16, right: 16, zIndex: 9990,
      fontFamily: "'Outfit', sans-serif"
    }}>
      {/* ── Expanded panel ── */}
      {open && (
        <div style={{
          width: 300, maxHeight: 420, marginBottom: 8,
          background: "linear-gradient(135deg, #161625 0%, #12121F 100%)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 14, overflow: "hidden",
          boxShadow: "0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)",
          animation: "fadeIn 0.15s ease-out"
        }}>
          {/* Header */}
          <div style={{
            padding: "12px 14px 10px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#F5C542" }}>
                {roster.name}
              </div>
              <div style={{ fontSize: 9, opacity: 0.3 }}>
                {roster.count} Pokémon{avgBst > 0 ? ` · Avg BST: ${avgBst}` : ""}
              </div>
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              {roster.count > 0 && (
                <button onClick={() => { if (window.confirm(`Clear all ${roster.count} Pokémon from your roster?`)) roster.clear(); }}
                  style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: 5, padding: "3px 8px", fontSize: 8, fontWeight: 600,
                    color: "#EF4444", cursor: "pointer" }}>
                  Clear
                </button>
              )}
              <button onClick={() => { setOpen(false); onViewFull?.(); }}
                style={{ background: "rgba(245,197,66,0.1)", border: "1px solid rgba(245,197,66,0.2)",
                  borderRadius: 5, padding: "3px 8px", fontSize: 8, fontWeight: 600,
                  color: "#F5C542", cursor: "pointer" }}>
                Full View →
              </button>
            </div>
          </div>

          {/* Type summary strip */}
          {typeSummary.length > 0 && (
            <div style={{
              padding: "6px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)",
              display: "flex", gap: 6, flexWrap: "wrap"
            }}>
              {typeSummary.map(([type, count]) => (
                <span key={type} style={{
                  display: "flex", alignItems: "center", gap: 3,
                  fontSize: 8, color: TC[type] || "#888"
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: TC[type] || "#555" }} />
                  {type} ×{count}
                </span>
              ))}
            </div>
          )}

          {/* Pokémon list */}
          <div style={{ maxHeight: 280, overflow: "auto", padding: "4px 0" }}>
            {rosterPokemon.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", opacity: 0.25, fontSize: 10 }}>
                No Pokémon saved yet. Click the + button on any Pokémon row to add it to your roster.
              </div>
            ) : (
              rosterPokemon.map(p => (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "5px 14px", borderBottom: "1px solid rgba(255,255,255,0.02)",
                  cursor: "pointer"
                }}
                  onClick={() => onClickPokemon?.(p)}
                >
                  {/* Remove button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); roster.remove(p.id); }}
                    style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "rgba(239,68,68,0.5)", fontSize: 10, padding: 0,
                      flexShrink: 0, width: 14, textAlign: "center"
                    }}
                    onMouseOver={e => e.currentTarget.style.color = "#EF4444"}
                    onMouseOut={e => e.currentTarget.style.color = "rgba(239,68,68,0.5)"}
                  >×</button>

                  {/* Name + types */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {p.nm}
                    </div>
                    <div style={{ marginTop: 1 }}>
                      <TB type={p.t1} />{p.t2 && <TB type={p.t2} />}
                    </div>
                  </div>

                  {/* BST */}
                  <div style={{
                    fontSize: 10, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace",
                    color: p.bst >= 600 ? "#F5C542" : p.bst >= 500 ? "#4ECDC4" : "rgba(255,255,255,0.4)",
                    flexShrink: 0
                  }}>
                    {p.bst}
                  </div>

                  {/* Gen */}
                  <div style={{ fontSize: 8, opacity: 0.25, flexShrink: 0 }}>
                    G{p.g}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── Collapsed badge button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: roster.count > 0 ? "8px 14px" : "8px 12px",
          borderRadius: 24, cursor: "pointer",
          background: open
            ? "linear-gradient(135deg, #F5C542, #EC4899)"
            : roster.count > 0
              ? "linear-gradient(135deg, #F5C54288, #EC489988)"
              : "rgba(255,255,255,0.06)",
          border: open
            ? "2px solid #F5C542"
            : roster.count > 0
              ? "2px solid rgba(245,197,66,0.3)"
              : "2px solid rgba(255,255,255,0.08)",
          boxShadow: roster.count > 0
            ? "0 4px 20px rgba(245,197,66,0.2)"
            : "0 4px 12px rgba(0,0,0,0.3)",
          transition: "all 0.2s",
          color: "#fff",
          fontFamily: "'Outfit', sans-serif"
        }}
      >
        {/* Pokéball icon */}
        <span style={{ fontSize: 14, lineHeight: 1 }}>◓</span>

        {/* Count + label */}
        <span style={{
          fontSize: 11, fontWeight: 700,
          fontFamily: "'JetBrains Mono', monospace"
        }}>
          {roster.count}
        </span>

        {roster.count > 0 && !open && (
          <span style={{ fontSize: 9, opacity: 0.7, fontWeight: 500 }}>
            saved
          </span>
        )}

        {open && (
          <span style={{ fontSize: 9, opacity: 0.7 }}>▼</span>
        )}
      </button>
    </div>
  );
}
