/**
 * PokemonDetail.jsx — Full-detail modal for individual Pokémon
 * 
 * Shows stats, typing, role info, cute summary, game appearances (with DLC markers),
 * and all metadata when a user clicks a Pokémon row in the Data Table or Team Finder.
 * 
 * Usage: <PokemonDetail pokemon={pokemonObj} onClose={() => setDetailMon(null)} />
 *        Pass null/undefined pokemon to hide the modal.
 */
import { useMemo } from "react";

/* ── Shared constants (duplicated minimally to keep component self-contained) ── */
const GAMES = ["RBY","GSC","RSE","FRLG","DPPt","HGSS","BW","B2W2","XY","ORAS","SM","LGPE","SwSh","BDSP","PLA","SV","ZA"];
const GAME_LABELS = {
  RBY:"Red / Blue / Yellow", GSC:"Gold / Silver / Crystal", RSE:"Ruby / Sapphire / Emerald",
  FRLG:"FireRed / LeafGreen", DPPt:"Diamond / Pearl / Platinum", HGSS:"HeartGold / SoulSilver",
  BW:"Black / White", B2W2:"Black 2 / White 2", XY:"X / Y", ORAS:"Omega Ruby / Alpha Sapphire",
  SM:"Sun / Moon", LGPE:"Let's Go Pikachu / Eevee", SwSh:"Sword / Shield",
  BDSP:"Brilliant Diamond / Shining Pearl", PLA:"Legends: Arceus", SV:"Scarlet / Violet", ZA:"Legends: Z-A"
};
const TC = {
  Normal:"#9DA0AA",Fire:"#FF9741",Water:"#3692DC",Electric:"#FBD100",Grass:"#38BF4B",
  Ice:"#4CD1C0",Fighting:"#E12C6A",Poison:"#B567CE",Ground:"#DA7842",Flying:"#8FA8DD",
  Psychic:"#FF6568",Bug:"#83C300",Rock:"#C8B686",Ghost:"#4C6AB2",Dragon:"#006FC9",
  Dark:"#5B5466",Steel:"#5A8EA2",Fairy:"#FB89EB"
};
const STAT_COLORS = { hp:"#EF4444", atk:"#F97316", def:"#EAB308", spa:"#3B82F6", spd:"#8B5CF6", spe:"#EC4899" };

/* ── DLC identification ──
 * Games with DLC expansions. We identify "new" DLC Pokémon by dex range:
 *   SV: #1011+ (Dipplin → Pecharunt) + their alt forms = Teal Mask / Indigo Disk
 *   SwSh: #891+ (Kubfu → Enamorus) + Galarian birds = Isle of Armor / Crown Tundra
 * 
 * NOTE: This only flags Pokémon *introduced* or *debuted* via DLC.
 * Returning mons patched back into a game's DLC aren't flagged yet —
 * that would require a per-game DLC bitmap column in our normalized data.
 */
export const DLC_INFO = {
  SwSh: { hasDLC: true, label: "Isle of Armor / Crown Tundra" },
  SV:   { hasDLC: true, label: "Teal Mask / Indigo Disk" },
};

export const isDLCPokemon = (pokemon, game) => {
  if (game === "SV") {
    return pokemon.id >= 1011 || pokemon.id === 1017.1 || pokemon.id === 1017.2 || pokemon.id === 1017.3 || pokemon.id === 1024.1 || pokemon.id === 1024.2;
  }
  if (game === "SwSh") {
    // Kubfu (#891) onward are DLC-exclusive gen 8 additions, plus Galarian legendary birds
    return pokemon.id >= 891 || pokemon.id === 144.1 || pokemon.id === 145.1 || pokemon.id === 146.1;
  }
  return false;
};

/* ── Role descriptions ── */
const ROLE_DESC = {
  "Balanced": "A well-rounded Pokémon with evenly distributed stats — flexible in many team roles.",
  "Physical Sweeper": "A fast physical attacker built to KO opponents before they can react.",
  "Special Sweeper": "A fast special attacker that devastates with energy-based moves.",
  "Mixed Sweeper": "High Speed with strong Attack AND Sp.Atk — unpredictable and deadly.",
  "Physical Attacker": "Hits hard with physical moves, favoring raw power over blazing speed.",
  "Special Attacker": "Packs a punch with special moves, trading speed for sheer force.",
  "Mixed Attacker": "Strong in both Attack and Sp.Atk — adapts to whatever wall it faces.",
  "Physical Wall": "Built to absorb physical hits with sky-high Defense stats.",
  "Special Wall": "Shrugs off special attacks with massive Sp.Def.",
  "Tank": "High HP combined with solid defenses — outlasts opponents through endurance.",
  "Bulky Support": "Tough enough to take hits while supporting the team with utility moves.",
  "Speedster": "All about that Speed stat — outspeeds nearly everything on the field.",
  "Fast Frail": "Lightning fast but fragile — a high-risk, high-reward glass cannon.",
  "Unevolved": "Still growing! This Pokémon has room to evolve and reach its full potential.",
};

/* ── Cute summary generator ──
 * Dynamically writes a personality blurb based on the Pokémon's stats,
 * typing, rarity, role, and game appearances. */
const getCuteSummary = (p) => {
  const isLegend = p.fl & 1;
  const isMythical = p.fl & 2;
  const isPseudo = p.fl & 4;
  const isStarter = p.fl & 8;
  const isTiny = p.wt < 5;
  const isHuge = p.wt > 200;
  const isFast = p.spe >= 120;
  const isTank = (p.hp >= 100 && p.def >= 100) || (p.hp >= 100 && p.spd >= 100);
  const isGlass = p.hp <= 50 && (p.atk >= 120 || p.spa >= 120);
  const lines = [];

  // Opening — pick the most notable trait
  if (isLegend) lines.push(`${p.nm} is a majestic legendary Pokémon that commands respect wherever it goes!`);
  else if (isMythical) lines.push(`${p.nm} is a rare and mysterious mythical Pokémon — few trainers ever get to meet one!`);
  else if (isPseudo) lines.push(`${p.nm} is a pseudo-legendary powerhouse! This absolute unit takes effort to raise, but oh boy is it worth it.`);
  else if (isStarter) lines.push(`${p.nm} is a beloved starter Pokémon — a loyal companion from the very first step of your journey!`);
  else if (isTiny) lines.push(`${p.nm} is an adorable little one at just ${p.wt}kg, small enough to fit in your pocket! Don't let the size fool you though.`);
  else if (isHuge) lines.push(`${p.nm} is an absolute chonker at ${p.wt}kg! This big friend makes quite the impression.`);
  else lines.push(`${p.nm} is a charming ${p.t1}-type friend${p.t2 ? ` with a splash of ${p.t2}` : ""} that's always ready for adventure!`);

  // Stat-based commentary
  if (isFast) lines.push(`With a blazing ${p.spe} Speed, this speedster zooms past the competition like a cute little rocket!`);
  if (isTank) lines.push(`Built like a cuddly fortress — those defenses mean ${p.nm} can take hits and keep on smiling.`);
  if (isGlass) lines.push(`A bit of a glass cannon, but when ${p.nm} hits, it HITS. Just keep it safe, okay?`);
  if (p.atk >= 130 && p.spa >= 100) lines.push(`This versatile attacker can go physical OR special — opponents never know what's coming!`);

  // Type matchup commentary
  if (p.im >= 3) lines.push(`With ${p.im} type immunities, ${p.nm} laughs off attacks like they're little tickles.`);
  if (p.wk >= 5) lines.push(`Fair warning though: ${p.nm} has ${p.wk} weaknesses, so it needs a little extra love and protection.`);
  if (p.rs >= 7) lines.push(`A defensive typing champion with ${p.rs} resistances — super cozy against lots of attacks!`);

  // Catch rate / rarity flavor
  if (p.cr <= 3) lines.push(`Incredibly rare with a catch rate of just ${p.cr} — catching this one is a true badge of honor!`);
  else if (p.cr >= 200) lines.push(`Pretty easy to befriend with a catch rate of ${p.cr} — it practically wants to join your team!`);

  // Game appearances
  if (p.gc >= 14) lines.push(`A true veteran appearing in ${p.gc} out of 17 games — Game Freak clearly loves this one as much as we do!`);
  else if (p.gc <= 3) lines.push(`Only in ${p.gc} game(s) so far — a rare gem for collectors and fans alike.`);

  return lines.join(" ");
};

/* ── Tiny reusable pieces ── */
const TypeBadge = ({ type }) => type ? (
  <span style={{ padding:"2px 7px", borderRadius:4, fontSize:9, fontWeight:700,
    background:TC[type]||"#555", color:"#fff", display:"inline-block", marginRight:3 }}>
    {type}
  </span>
) : null;

/* ══════════════════════════════════════════════════════════════
 * MAIN COMPONENT
 * ══════════════════════════════════════════════════════════════ */
export default function PokemonDetail({ pokemon: p, onClose }) {
  if (!p) return null;

  const summary = useMemo(() => getCuteSummary(p), [p]);
  const appearsIn = useMemo(() => GAMES.filter((_, i) => p.gm[i] === "1"), [p]);
  const STAT_MAX = 255;

  return (
    /* Backdrop — click to dismiss */
    <div onClick={onClose} style={{
      position:"fixed", top:0, left:0, right:0, bottom:0, zIndex:9999,
      background:"rgba(0,0,0,0.75)", backdropFilter:"blur(8px)",
      display:"flex", alignItems:"center", justifyContent:"center", padding:20,
      animation:"fadeIn 0.2s ease-out"
    }}>
      {/* Modal card — stop propagation so clicking inside doesn't close */}
      <div onClick={e => e.stopPropagation()} style={{
        background:"linear-gradient(135deg, #12121F 0%, #0D0D18 50%, #12121F 100%)",
        border:"1px solid rgba(255,255,255,0.08)", borderRadius:20,
        maxWidth:680, width:"100%", maxHeight:"90vh", overflow:"auto",
        boxShadow:"0 32px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)",
        position:"relative"
      }}>

        {/* ── Close button ── */}
        <button onClick={onClose} style={{
          position:"absolute", top:14, right:16, background:"rgba(255,255,255,0.06)",
          border:"none", borderRadius:8, width:32, height:32, cursor:"pointer",
          color:"rgba(255,255,255,0.4)", fontSize:16, display:"flex",
          alignItems:"center", justifyContent:"center", transition:"all 0.2s", zIndex:1
        }}
          onMouseOver={e => e.currentTarget.style.background = "rgba(239,68,68,0.2)"}
          onMouseOut={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
        >×</button>

        {/* ── Header with type-tinted gradient ── */}
        <div style={{
          padding:"24px 24px 16px",
          background:`linear-gradient(135deg, ${TC[p.t1] || "#555"}18, transparent 60%)`,
          borderRadius:"20px 20px 0 0"
        }}>
          {/* Meta badges row */}
          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4, flexWrap:"wrap" }}>
            <span style={{ fontSize:11, fontFamily:"'JetBrains Mono',monospace", opacity:0.3 }}>
              #{String(p.id).replace(/\.0$/, "")}
            </span>
            <span style={{ fontSize:9, opacity:0.2 }}>·</span>
            <span style={{ fontSize:10, opacity:0.35 }}>Gen {p.g}</span>
            {p.alt === 1 && <span style={{ padding:"1px 6px", borderRadius:3, fontSize:7, fontWeight:700, background:"rgba(139,92,246,0.2)", color:"#A78BFA" }}>ALT FORM</span>}
            {(p.fl & 1) > 0 && <span style={{ padding:"1px 6px", borderRadius:3, fontSize:7, fontWeight:700, background:"rgba(245,197,66,0.2)", color:"#F5C542" }}>LEGENDARY</span>}
            {(p.fl & 2) > 0 && <span style={{ padding:"1px 6px", borderRadius:3, fontSize:7, fontWeight:700, background:"rgba(236,72,153,0.2)", color:"#EC4899" }}>MYTHICAL</span>}
            {(p.fl & 4) > 0 && <span style={{ padding:"1px 6px", borderRadius:3, fontSize:7, fontWeight:700, background:"rgba(59,130,246,0.2)", color:"#3B82F6" }}>PSEUDO</span>}
            {(p.fl & 8) > 0 && <span style={{ padding:"1px 6px", borderRadius:3, fontSize:7, fontWeight:700, background:"rgba(34,197,94,0.2)", color:"#22C55E" }}>STARTER</span>}
          </div>

          {/* Name */}
          <div style={{ fontSize:26, fontWeight:900, letterSpacing:"-0.02em", color:"#fff" }}>{p.nm}</div>

          {/* Type + Role badges */}
          <div style={{ display:"flex", gap:5, marginTop:8, alignItems:"center" }}>
            <TypeBadge type={p.t1} />
            {p.t2 && <TypeBadge type={p.t2} />}
            {p.rl && <span style={{ padding:"2px 8px", borderRadius:4, fontSize:8, fontWeight:600, background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.5)" }}>{p.rl}</span>}
          </div>
        </div>

        {/* ── Cute summary section ── */}
        <div style={{
          padding:"12px 24px",
          background:"rgba(255,255,255,0.015)",
          borderTop:"1px solid rgba(255,255,255,0.03)",
          borderBottom:"1px solid rgba(255,255,255,0.03)"
        }}>
          <div style={{ fontSize:11, lineHeight:1.7, color:"rgba(255,255,255,0.6)", fontStyle:"italic" }}>
            {summary}
          </div>
        </div>

        {/* ── Body content ── */}
        <div style={{ padding:"16px 24px 24px" }}>

          {/* BST hero + Stat bars */}
          <div style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:20, marginBottom:20 }}>
            {/* BST callout */}
            <div style={{
              textAlign:"center", padding:"12px 20px", borderRadius:12,
              background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.04)"
            }}>
              <div style={{
                fontSize:36, fontWeight:900, fontFamily:"'JetBrains Mono',monospace",
                color: p.bst >= 600 ? "#F5C542" : p.bst >= 500 ? "#4ECDC4" : "#fff"
              }}>{p.bst}</div>
              <div style={{ fontSize:9, opacity:0.35, marginTop:2 }}>Base Stat Total</div>
            </div>

            {/* Individual stat bars */}
            <div style={{ display:"flex", flexDirection:"column", justifyContent:"center", gap:5 }}>
              {[["HP",p.hp,"hp"],["Attack",p.atk,"atk"],["Defense",p.def,"def"],["Sp. Atk",p.spa,"spa"],["Sp. Def",p.spd,"spd"],["Speed",p.spe,"spe"]].map(([label, val, key]) => (
                <div key={key} style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ width:52, fontSize:9, opacity:0.45, textAlign:"right" }}>{label}</span>
                  <div style={{ flex:1, height:10, borderRadius:5, background:"rgba(255,255,255,0.04)", overflow:"hidden" }}>
                    <div style={{
                      width:`${Math.min(val / STAT_MAX * 100, 100)}%`, height:"100%", borderRadius:5,
                      background:`linear-gradient(90deg, ${STAT_COLORS[key]}88, ${STAT_COLORS[key]})`,
                      transition:"width 0.3s ease",
                      boxShadow: val >= 120 ? `0 0 8px ${STAT_COLORS[key]}44` : undefined
                    }} />
                  </div>
                  <span style={{
                    width:28, fontSize:11, fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
                    color: val >= 120 ? STAT_COLORS[key] : val === 0 ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.6)"
                  }}>{val || "—"}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Role description card */}
          {p.rl && ROLE_DESC[p.rl] && (
            <div style={{
              padding:"10px 14px", borderRadius:10,
              background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.04)",
              marginBottom:16
            }}>
              <div style={{ fontSize:10, fontWeight:700, color:"#F5C542", marginBottom:3 }}>Role: {p.rl}</div>
              <div style={{ fontSize:10, opacity:0.45, lineHeight:1.5 }}>{ROLE_DESC[p.rl]}</div>
            </div>
          )}

          {/* Metadata grid */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:16 }}>
            {[
              ["Ability", p.ab, "#4ECDC4"],
              ["Height", `${p.ht}m`, "#8FA8DD"],
              ["Weight", `${p.wt}kg`, "#DA7842"],
              ["Growth Rate", p.gr, "#38BF4B"],
              ["Catch Rate", p.cr, p.cr <= 10 ? "#EF4444" : p.cr >= 200 ? "#22C55E" : "#EAB308"],
              ["Evo Stage", p.es, "#A78BFA"],
              ["Family Size", p.fs, "#EC4899"],
              ["Weaknesses", p.wk, p.wk >= 5 ? "#EF4444" : "#fff"],
              ["Resistances", p.rs, p.rs >= 7 ? "#22C55E" : "#fff"],
              ["Immunities", p.im, p.im >= 2 ? "#F5C542" : "#fff"],
              ["Def Score", p.ds != null ? p.ds.toFixed(1) : "—", "#3B82F6"],
              ["Off Score", p.os != null ? p.os.toFixed(1) : "—", "#F97316"],
            ].map(([label, val, color]) => (
              <div key={label} style={{
                padding:"8px 10px", borderRadius:8,
                background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.03)"
              }}>
                <div style={{ fontSize:8, opacity:0.3, marginBottom:2 }}>{label}</div>
                <div style={{ fontSize:13, fontWeight:700, fontFamily:"'JetBrains Mono',monospace", color }}>
                  {val ?? "—"}
                </div>
              </div>
            ))}
          </div>

          {/* Game Appearances with DLC markers */}
          <div>
            <div style={{ fontSize:10, fontWeight:700, marginBottom:8, opacity:0.5 }}>
              Game Appearances ({appearsIn.length}/{GAMES.length})
            </div>
            <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
              {GAMES.map((g, i) => {
                const inGame = p.gm[i] === "1";
                const dlc = inGame && isDLCPokemon(p, g) && DLC_INFO[g]?.hasDLC;
                return (
                  <span key={g} title={inGame ? `${GAME_LABELS[g]}${dlc ? " (DLC)" : ""}` : `Not in ${GAME_LABELS[g]}`}
                    style={{
                      padding:"3px 8px", borderRadius:5, fontSize:8, fontWeight:600,
                      background: inGame
                        ? (dlc ? "rgba(139,92,246,0.15)" : "rgba(34,197,94,0.12)")
                        : "rgba(255,255,255,0.02)",
                      color: inGame
                        ? (dlc ? "#A78BFA" : "#22C55E")
                        : "rgba(255,255,255,0.12)",
                      border: inGame
                        ? (dlc ? "1px solid rgba(139,92,246,0.2)" : "1px solid rgba(34,197,94,0.15)")
                        : "1px solid rgba(255,255,255,0.03)",
                      cursor:"default"
                    }}>
                    {g}{dlc && " ✦"}
                  </span>
                );
              })}
            </div>
            <div style={{ fontSize:8, opacity:0.2, marginTop:4 }}>✦ = Added via DLC · Hover for full game name</div>
          </div>
        </div>
      </div>
    </div>
  );
}
