/**
 * useRoster.js — Roster state management hook with localStorage persistence
 * 
 * Manages a collection of saved Pokémon IDs that persists across browser sessions.
 * The data model supports multiple named rosters for future expansion, but currently
 * exposes a single "My Roster" as the active collection.
 * 
 * Storage format in localStorage:
 *   { rosters: [{ id: string, name: string, pokemonIds: number[], created: ISO, updated: ISO }] }
 * 
 * Usage in App.jsx:
 *   const roster = useRoster();
 *   roster.add(pokemonId)     — add a Pokémon by its EX id
 *   roster.remove(pokemonId)  — remove from roster
 *   roster.has(pokemonId)     — check if in roster (boolean)
 *   roster.toggle(pokemonId)  — add if absent, remove if present
 *   roster.clear()            — empty the roster
 *   roster.ids                — array of all saved Pokémon IDs
 *   roster.count              — number of Pokémon in roster
 */
import { useState, useCallback, useEffect } from "react";

const STORAGE_KEY = "pokeproject_rosters";
const DEFAULT_ROSTER_ID = "default";
const DEFAULT_ROSTER_NAME = "My Roster";

/* Read rosters from localStorage, or create the default structure */
function loadRosters() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data?.rosters?.length > 0) return data;
    }
  } catch (e) {
    console.warn("Failed to load roster from localStorage:", e);
  }
  /* Return fresh default */
  return {
    rosters: [{
      id: DEFAULT_ROSTER_ID,
      name: DEFAULT_ROSTER_NAME,
      pokemonIds: [],
      created: new Date().toISOString(),
      updated: new Date().toISOString()
    }]
  };
}

/* Write rosters to localStorage */
function saveRosters(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("Failed to save roster to localStorage:", e);
  }
}

export default function useRoster() {
  const [data, setData] = useState(() => loadRosters());

  /* Persist whenever data changes */
  useEffect(() => {
    saveRosters(data);
  }, [data]);

  /* Get the active roster (currently always the default) */
  const active = data.rosters.find(r => r.id === DEFAULT_ROSTER_ID) || data.rosters[0];
  const ids = active?.pokemonIds || [];

  const updateActive = useCallback((updater) => {
    setData(prev => {
      const next = { ...prev, rosters: prev.rosters.map(r => {
        if (r.id !== (active?.id || DEFAULT_ROSTER_ID)) return r;
        const updated = updater(r);
        return { ...updated, updated: new Date().toISOString() };
      })};
      return next;
    });
  }, [active?.id]);

  const add = useCallback((pokemonId) => {
    updateActive(r => ({
      ...r,
      pokemonIds: r.pokemonIds.includes(pokemonId) ? r.pokemonIds : [...r.pokemonIds, pokemonId]
    }));
  }, [updateActive]);

  const remove = useCallback((pokemonId) => {
    updateActive(r => ({
      ...r,
      pokemonIds: r.pokemonIds.filter(id => id !== pokemonId)
    }));
  }, [updateActive]);

  const has = useCallback((pokemonId) => {
    return ids.includes(pokemonId);
  }, [ids]);

  const toggle = useCallback((pokemonId) => {
    if (has(pokemonId)) remove(pokemonId);
    else add(pokemonId);
  }, [has, add, remove]);

  const clear = useCallback(() => {
    updateActive(r => ({ ...r, pokemonIds: [] }));
  }, [updateActive]);

  return {
    ids,
    count: ids.length,
    name: active?.name || DEFAULT_ROSTER_NAME,
    add,
    remove,
    has,
    toggle,
    clear
  };
}
