/**
 * FavoritesBadge.jsx — Floating, persistent, collapsible favorites indicator
 * 
 * Always visible in the bottom-right corner. Shows how many Pokémon the user
 * has starred across the Data Explorer. Expands to show a mini-list preview.
 * 
 * Props:
 *   favs          — the useFavorites() hook return value
 *   allPokemon    — the full EX array to resolve IDs to objects
 *   onViewFull    — callback to navigate to the Favorites tab
 *   onClickPokemon — callback when a Pokémon is clicked (opens detail modal)
 */
import { useState, useMemo } from "react";

const TC = {
  Normal:"#9DA0AA",Fire:"#FF9741",Water:"#3692DC",Electric:"#FBD100",Grass:"#38BF4B",
  Ice:"#4CD1C0",Fighting:"#E12C6A",Poison:"#B567CE",Ground:"#DA7842",Flying:"#8FA8DD",
  Psychic:"#FF6568",Bug:"#83C300",Rock:"#C8B686",Ghost:"#4C6AB2",Dragon:"#006FC9",
  Dark:"#5B5466",Steel:"#5A8EA2",Fairy:"#FB89EB"
};
const ALL_TYPES = Object.keys(TC);
const TB = ({ type }) => type ? (
  <span style={{ display:"inline-block", padding:"1px 4px", borderRadius:3, fontSize:7,
    fontWeight:700, background:TC[type]||"#555", color:"#fff", marginRight:2 }}>{type}</span>
) : null;

export default function FavoritesBadge({ favs, allPokemon, onViewFull, onClickPokemon }) {
  const [open, setOpen] = useState(false);

  /* Resolve IDs to objects, most recent first */
  const favMons = useMemo(() => {
    return [...favs.ids].reverse().map(id => allPokemon.find(p => p.id === id)).filter(Boolean);
  }, [favs.ids, allPokemon]);

  /* Type coverage */
  const coveredTypes = useMemo(() => {
    const types = new Set();
    favMons.forEach(p => { types.add(p.t1); if (p.t2) types.add(p.t2); });
    return types;
  }, [favMons]);

  const accent = "#F5C542";

  /* ── Collapsed badge ── */
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label={`Favorites: ${favs.count} Pokémon`}
        style={{
          position:"fixed", bottom:20, right:20, zIndex:9990,
          width:50, height:50, borderRadius:14,
          background: favs.count > 0
            ? `linear-gradient(135deg, ${accent}, #F97316)`
            : "rgba(255,255,255,0.06)",
          border: favs.count > 0
            ? "2px solid rgba(245,197,66,0.4)"
            : "2px solid rgba(255,255,255,0.08)",
          cursor:"pointer",
          display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
          boxShadow: favs.count > 0
            ? "0 4px 20px rgba(245,197,66,0.3)"
            : "0 4px 16px rgba(0,0,0,0.3)",
          transition:"all 0.2s",
        }}
        onMouseOver={e => e.currentTarget.style.transform = "scale(1.08)"}
        onMouseOut={e => e.currentTarget.style.transform = "scale(1)"}
      >
        <div style={{
          fontSize: favs.count > 0 ? 16 : 18, fontWeight:900,
          fontFamily:"'JetBrains Mono',monospace",
          color: favs.count > 0 ? "#000" : "rgba(255,255,255,0.3)",
          lineHeight:1,
        }}>
          {favs.count > 0 ? favs.count : "★"}
        </div>
        {favs.count > 0 && (
          <div style={{ fontSize:6, fontWeight:700, color:"rgba(0,0,0,0.5)", marginTop:1 }}>FAVS</div>
        )}
      </button>
    );
  }

  /* ── Expanded panel ── */
  return (
    <>
      {/* Backdrop */}
      <div onClick={() => setOpen(false)} style={{
        position:"fixed", top:0, left:0, right:0, bottom:0,
        zIndex:9989, background:"rgba(0,0,0,0.25)",
      }}/>

      <div style={{
        position:"fixed", bottom:20, right:20, zIndex:9990,
        width:320, maxHeight:"70vh",
        background:"linear-gradient(135deg, #14141F 0%, #0E0E18 100%)",
        border:`1px solid ${accent}30`, borderRadius:16,
        boxShadow:`0 12px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(245,197,66,0.1)`,
        display:"flex", flexDirection:"column", overflow:"hidden",
        animation:"fadeIn 0.15s ease-out",
      }}>
        {/* Header */}
        <div style={{
          padding:"12px 14px 10px",
          borderBottom:"1px solid rgba(255,255,255,0.05)",
          display:"flex", alignItems:"center", justifyContent:"space-between",
        }}>
          <div>
            <div style={{ fontSize:12, fontWeight:800, color:accent, fontFamily:"'JetBrains Mono',monospace" }}>
              ★ Favorites
            </div>
            <div style={{ fontSize:9, opacity:0.35, marginTop:1 }}>
              {favs.count} Pokémon · {coveredTypes.size}/18 types
            </div>
          </div>
          <div style={{ display:"flex", gap:4 }}>
            <button onClick={() => { onViewFull(); setOpen(false); }} style={{
              padding:"4px 10px", borderRadius:6, fontSize:9, fontWeight:600,
              cursor:"pointer", border:`1px solid ${accent}40`,
              background:`${accent}15`, color:accent,
            }}>Full View</button>
            <button onClick={() => setOpen(false)} style={{
              padding:"4px 8px", borderRadius:6, fontSize:12,
              cursor:"pointer", border:"1px solid rgba(255,255,255,0.06)",
              background:"rgba(255,255,255,0.03)", color:"rgba(255,255,255,0.4)",
            }}>▾</button>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex:1, overflow:"auto", padding:"8px 14px 14px" }}>
          {favs.count === 0 ? (
            <div style={{ textAlign:"center", padding:"24px 8px" }}>
              <div style={{ fontSize:24, marginBottom:8, opacity:0.15 }}>★</div>
              <div style={{ fontSize:10, opacity:0.3, lineHeight:1.5 }}>
                Star any Pokémon in the Data Table, Team Finder, or Rarity tab to add it to your favorites.
              </div>
            </div>
          ) : (
            <>
              {/* Type coverage minibar */}
              <div style={{
                display:"flex", gap:2, flexWrap:"wrap", marginBottom:10,
                padding:"6px 8px", borderRadius:8,
                background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.04)",
              }}>
                {ALL_TYPES.map(type => (
                  <span key={type} title={`${type}${coveredTypes.has(type) ? " ✓" : " ✗"}`} style={{
                    width:14, height:14, borderRadius:3,
                    background: coveredTypes.has(type) ? TC[type] : "rgba(255,255,255,0.04)",
                    opacity: coveredTypes.has(type) ? 1 : 0.2,
                    display:"inline-block",
                  }}/>
                ))}
              </div>

              {/* Favorites list */}
              <div style={{ fontSize:8, opacity:0.3, marginBottom:4, fontWeight:600 }}>
                FAVORITES ({favs.count})
              </div>
              {favMons.slice(0, 25).map(p => (
                <div key={p.id} style={{
                  display:"flex", alignItems:"center", gap:6, padding:"4px 0",
                  borderBottom:"1px solid rgba(255,255,255,0.03)",
                }}>
                  <button onClick={() => favs.remove(p.id)} title="Unfavorite" style={{
                    background:"none", border:"none", cursor:"pointer",
                    color:"#F5C542", fontSize:10, padding:0, lineHeight:1, opacity:0.6,
                    transition:"opacity 0.15s",
                  }}
                    onMouseOver={e => e.currentTarget.style.opacity = "1"}
                    onMouseOut={e => e.currentTarget.style.opacity = "0.6"}
                  >★</button>

                  <div onClick={() => onClickPokemon && onClickPokemon(p)} style={{
                    flex:1, cursor:"pointer", display:"flex", alignItems:"center", gap:4,
                  }}>
                    <span style={{ fontSize:10, fontWeight:700, color:"#fff" }}>{p.nm}</span>
                    <TB type={p.t1}/>{p.t2 && <TB type={p.t2}/>}
                  </div>

                  <span style={{
                    fontSize:9, fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
                    color: p.bst >= 600 ? "#F5C542" : p.bst >= 500 ? "#4ECDC4" : "rgba(255,255,255,0.4)",
                  }}>{p.bst}</span>
                </div>
              ))}
              {favMons.length > 25 && (
                <div style={{ textAlign:"center", padding:"6px 0", fontSize:9, opacity:0.25 }}>
                  +{favMons.length - 25} more — open Full View
                </div>
              )}

              {/* Actions */}
              <div style={{ display:"flex", gap:6, marginTop:10, justifyContent:"space-between", alignItems:"center" }}>
                <button onClick={() => {
                  if (window.confirm(`Clear all ${favs.count} favorites?`)) favs.clear();
                }} style={{
                  padding:"4px 10px", borderRadius:5, fontSize:8, fontWeight:600,
                  cursor:"pointer", border:"1px solid rgba(239,68,68,0.25)",
                  background:"rgba(239,68,68,0.06)", color:"#EF4444",
                }}>Clear All</button>
                <span style={{ fontSize:8, opacity:0.2 }}>Saved in browser</span>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
