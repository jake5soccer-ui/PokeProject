/**
 * useFavorites.js — Persistent favorites for Data Explorer
 * 
 * Simple star-to-save system. Stores Pokémon IDs in localStorage.
 * Completely separate from the Team Analyzer's per-game roster system.
 * 
 * Usage:
 *   const favs = useFavorites();
 *   favs.toggle(25);   // Star/unstar Pikachu
 *   favs.has(25);      // Is it favorited?
 *   favs.ids;          // All favorited IDs
 *   favs.count;        // How many favorites
 *   favs.clear();      // Remove all
 */
import { useState, useCallback, useEffect } from "react";

const STORAGE_KEY = "pokeproject_favorites";

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(id => typeof id === "number") : [];
  } catch { return []; }
};

const save = (ids) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); }
  catch (e) { console.warn("Failed to save favorites:", e); }
};

export default function useFavorites() {
  const [ids, setIds] = useState(load);

  /* Persist whenever ids change */
  useEffect(() => { save(ids); }, [ids]);

  const add = useCallback((id) => {
    setIds(prev => prev.includes(id) ? prev : [...prev, id]);
  }, []);

  const remove = useCallback((id) => {
    setIds(prev => prev.filter(x => x !== id));
  }, []);

  const toggle = useCallback((id) => {
    setIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }, []);

  const has = useCallback((id) => ids.includes(id), [ids]);

  const clear = useCallback(() => { setIds([]); }, []);

  return { ids, count: ids.length, add, remove, toggle, has, clear };
}
