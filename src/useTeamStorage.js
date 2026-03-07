/**
 * useTeamStorage.js — Per-game team persistence for the Team Analyzer
 * 
 * Each game gets its own saved state: team (6 slots), teamMeta (levels/natures),
 * opponent team, and a "backlog" (the pool of Pokémon the user has available).
 * 
 * Storage format in localStorage:
 *   { [gameCode]: { team: [id|null x6], teamMeta: [{level,nature} x6],
 *                   opp: [id|null x6], oppMeta: [{} x6],
 *                   backlog: [{id,level,nature}...], updated: ISO } }
 * 
 * Usage:
 *   const storage = useTeamStorage();
 *   storage.saveGame("SV", { team, teamMeta, opp, oppMeta, backlog });
 *   const saved = storage.loadGame("SV");  // returns saved state or null
 *   storage.listGames();                   // ["SV","SwSh",...] — games with saved data
 *   storage.deleteGame("SV");              // remove a game's data
 *   storage.hasGame("SV");                 // true if saved data exists
 */
import { useState, useCallback } from "react";

const STORAGE_KEY = "pokeproject_teams";

/* Read all saved team data from localStorage */
const loadAll = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
};

/* Write all team data to localStorage */
const saveAll = (data) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch (e) { console.warn("Failed to save team data:", e); }
};

export default function useTeamStorage() {
  /* We keep a version counter to trigger re-renders when data changes */
  const [version, setVersion] = useState(0);

  const saveGame = useCallback((gameCode, state) => {
    const all = loadAll();
    all[gameCode] = {
      /* Store team slots as IDs (not full objects) to keep storage compact */
      team: (state.team || []).map(p => p?.id ?? null),
      teamMeta: state.teamMeta || [{},{},{},{},{},{}],
      opp: (state.opp || []).map(p => p?.id ?? null),
      oppMeta: state.oppMeta || [{},{},{},{},{},{}],
      backlog: state.backlog || [],
      updated: new Date().toISOString(),
    };
    saveAll(all);
    setVersion(v => v + 1);
  }, []);

  const loadGame = useCallback((gameCode) => {
    const all = loadAll();
    return all[gameCode] || null;
  }, [version]); /* eslint-disable-line react-hooks/exhaustive-deps */

  const deleteGame = useCallback((gameCode) => {
    const all = loadAll();
    delete all[gameCode];
    saveAll(all);
    setVersion(v => v + 1);
  }, []);

  const hasGame = useCallback((gameCode) => {
    const all = loadAll();
    return !!all[gameCode];
  }, [version]); /* eslint-disable-line react-hooks/exhaustive-deps */

  const listGames = useCallback(() => {
    const all = loadAll();
    return Object.keys(all).sort();
  }, [version]); /* eslint-disable-line react-hooks/exhaustive-deps */

  /* Convenience: get a summary of all saved games (for UI display) */
  const summary = useCallback(() => {
    const all = loadAll();
    return Object.entries(all).map(([game, data]) => ({
      game,
      teamCount: (data.team || []).filter(Boolean).length,
      backlogCount: (data.backlog || []).length,
      updated: data.updated,
    }));
  }, [version]); /* eslint-disable-line react-hooks/exhaustive-deps */

  return { saveGame, loadGame, deleteGame, hasGame, listGames, summary, version };
}
