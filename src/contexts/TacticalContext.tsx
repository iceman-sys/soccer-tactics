import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface Player {
  id: string;
  number: number;
  team: 'home' | 'away';
  role: string;
  x: number;
  y: number;
  isFocused: boolean;
}

export type Formation = '4-4-2' | '4-3-3' | '3-5-2' | '4-2-3-1';
export type Phase = 'attack' | 'defense' | 'transition' | 'set-piece';
export type FieldArea = 'full' | 'attacking-third' | 'middle-third' | 'defensive-third';

export interface SavedSetup {
  id: string;
  name: string;
  notes: string;
  formation: Formation;
  phase: Phase;
  fieldArea: FieldArea;
  players: Player[];
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = 'tacticboard-saved-setups';

function loadSetupsFromStorage(): SavedSetup[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function saveSetupsToStorage(setups: SavedSetup[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(setups));
  } catch {
    // ignore
  }
}

interface TacticalContextType {
  players: Player[];
  setPlayers: React.Dispatch<React.SetStateAction<Player[]>>;
  updatePlayerPosition: (id: string, x: number, y: number) => void;
  selectedPlayerId: string | null;
  setSelectedPlayerId: (id: string | null) => void;
  togglePlayerFocus: (id: string) => void;
  formation: Formation;
  setFormation: (f: Formation) => void;
  applyFormation: (f: Formation) => void;
  phase: Phase;
  setPhase: (p: Phase) => void;
  fieldArea: FieldArea;
  setFieldArea: (a: FieldArea) => void;
  resetPositions: () => void;
  draggedPlayerId: string | null;
  setDraggedPlayerId: (id: string | null) => void;
  showNumbers: boolean;
  setShowNumbers: (v: boolean) => void;
  showRoles: boolean;
  setShowRoles: (v: boolean) => void;
  // Save/Load
  savedSetups: SavedSetup[];
  saveCurrentSetup: (name: string, notes: string) => SavedSetup;
  loadSetup: (id: string) => void;
  deleteSetup: (id: string) => void;
  renameSetup: (id: string, newName: string) => void;
  updateSetupNotes: (id: string, notes: string) => void;
  overwriteSetup: (id: string) => void;
  activeSetupId: string | null;
}

// Field: 1200 x 750 SVG units (120 x 75 yards, 10px per yard)
const FIELD_W = 1200;
const FIELD_H = 750;

function getFormationPositions(formation: Formation): { home: { x: number; y: number; role: string }[]; away: { x: number; y: number; role: string }[] } {
  const mid = FIELD_H / 2;

  const formations: Record<Formation, { home: { x: number; y: number; role: string }[]; away: { x: number; y: number; role: string }[] }> = {
    '4-4-2': {
      home: [
        { x: 60, y: mid, role: 'GK' },
        { x: 220, y: 120, role: 'LB' },
        { x: 220, y: 295, role: 'CB' },
        { x: 220, y: 455, role: 'CB' },
        { x: 220, y: 630, role: 'RB' },
        { x: 420, y: 120, role: 'LM' },
        { x: 420, y: 295, role: 'CM' },
        { x: 420, y: 455, role: 'CM' },
        { x: 420, y: 630, role: 'RM' },
        { x: 580, y: 280, role: 'ST' },
        { x: 580, y: 470, role: 'ST' },
      ],
      away: [
        { x: 1140, y: mid, role: 'GK' },
        { x: 980, y: 630, role: 'LB' },
        { x: 980, y: 455, role: 'CB' },
        { x: 980, y: 295, role: 'CB' },
        { x: 980, y: 120, role: 'RB' },
        { x: 780, y: 630, role: 'LM' },
        { x: 780, y: 455, role: 'CM' },
        { x: 780, y: 295, role: 'CM' },
        { x: 780, y: 120, role: 'RM' },
        { x: 620, y: 470, role: 'ST' },
        { x: 620, y: 280, role: 'ST' },
      ],
    },
    '4-3-3': {
      home: [
        { x: 60, y: mid, role: 'GK' },
        { x: 220, y: 120, role: 'LB' },
        { x: 220, y: 295, role: 'CB' },
        { x: 220, y: 455, role: 'CB' },
        { x: 220, y: 630, role: 'RB' },
        { x: 400, y: 220, role: 'CM' },
        { x: 400, y: 375, role: 'CM' },
        { x: 400, y: 530, role: 'CM' },
        { x: 570, y: 120, role: 'LW' },
        { x: 600, y: 375, role: 'ST' },
        { x: 570, y: 630, role: 'RW' },
      ],
      away: [
        { x: 1140, y: mid, role: 'GK' },
        { x: 980, y: 630, role: 'LB' },
        { x: 980, y: 455, role: 'CB' },
        { x: 980, y: 295, role: 'CB' },
        { x: 980, y: 120, role: 'RB' },
        { x: 800, y: 530, role: 'CM' },
        { x: 800, y: 375, role: 'CM' },
        { x: 800, y: 220, role: 'CM' },
        { x: 630, y: 630, role: 'LW' },
        { x: 600, y: 375, role: 'ST' },
        { x: 630, y: 120, role: 'RW' },
      ],
    },
    '3-5-2': {
      home: [
        { x: 60, y: mid, role: 'GK' },
        { x: 200, y: 200, role: 'CB' },
        { x: 200, y: 375, role: 'CB' },
        { x: 200, y: 550, role: 'CB' },
        { x: 380, y: 80, role: 'LWB' },
        { x: 380, y: 250, role: 'CM' },
        { x: 380, y: 375, role: 'CM' },
        { x: 380, y: 500, role: 'CM' },
        { x: 380, y: 670, role: 'RWB' },
        { x: 560, y: 280, role: 'ST' },
        { x: 560, y: 470, role: 'ST' },
      ],
      away: [
        { x: 1140, y: mid, role: 'GK' },
        { x: 1000, y: 550, role: 'CB' },
        { x: 1000, y: 375, role: 'CB' },
        { x: 1000, y: 200, role: 'CB' },
        { x: 820, y: 670, role: 'LWB' },
        { x: 820, y: 500, role: 'CM' },
        { x: 820, y: 375, role: 'CM' },
        { x: 820, y: 250, role: 'CM' },
        { x: 820, y: 80, role: 'RWB' },
        { x: 640, y: 470, role: 'ST' },
        { x: 640, y: 280, role: 'ST' },
      ],
    },
    '4-2-3-1': {
      home: [
        { x: 60, y: mid, role: 'GK' },
        { x: 220, y: 120, role: 'LB' },
        { x: 220, y: 295, role: 'CB' },
        { x: 220, y: 455, role: 'CB' },
        { x: 220, y: 630, role: 'RB' },
        { x: 370, y: 280, role: 'CDM' },
        { x: 370, y: 470, role: 'CDM' },
        { x: 500, y: 120, role: 'LAM' },
        { x: 500, y: 375, role: 'CAM' },
        { x: 500, y: 630, role: 'RAM' },
        { x: 600, y: 375, role: 'ST' },
      ],
      away: [
        { x: 1140, y: mid, role: 'GK' },
        { x: 980, y: 630, role: 'LB' },
        { x: 980, y: 455, role: 'CB' },
        { x: 980, y: 295, role: 'CB' },
        { x: 980, y: 120, role: 'RB' },
        { x: 830, y: 470, role: 'CDM' },
        { x: 830, y: 280, role: 'CDM' },
        { x: 700, y: 630, role: 'LAM' },
        { x: 700, y: 375, role: 'CAM' },
        { x: 700, y: 120, role: 'RAM' },
        { x: 600, y: 375, role: 'ST' },
      ],
    },
  };

  return formations[formation];
}

const homeNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const awayNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

function createPlayers(formation: Formation): Player[] {
  const pos = getFormationPositions(formation);
  const players: Player[] = [];

  pos.home.forEach((p, i) => {
    players.push({
      id: `home-${i}`,
      number: homeNumbers[i],
      team: 'home',
      role: p.role,
      x: p.x,
      y: p.y,
      isFocused: false,
    });
  });

  pos.away.forEach((p, i) => {
    players.push({
      id: `away-${i}`,
      number: awayNumbers[i],
      team: 'away',
      role: p.role,
      x: p.x,
      y: p.y,
      isFocused: false,
    });
  });

  return players;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

const TacticalContext = createContext<TacticalContextType | null>(null);

export const useTactical = () => {
  const ctx = useContext(TacticalContext);
  if (!ctx) throw new Error('useTactical must be used within TacticalProvider');
  return ctx;
};

export const TacticalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [formation, setFormationState] = useState<Formation>('4-4-2');
  const [players, setPlayers] = useState<Player[]>(() => createPlayers('4-4-2'));
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('attack');
  const [fieldArea, setFieldArea] = useState<FieldArea>('full');
  const [draggedPlayerId, setDraggedPlayerId] = useState<string | null>(null);
  const [showNumbers, setShowNumbers] = useState(true);
  const [showRoles, setShowRoles] = useState(true);
  const [savedSetups, setSavedSetups] = useState<SavedSetup[]>(() => loadSetupsFromStorage());
  const [activeSetupId, setActiveSetupId] = useState<string | null>(null);

  // Persist saved setups to localStorage whenever they change
  useEffect(() => {
    saveSetupsToStorage(savedSetups);
  }, [savedSetups]);

  const updatePlayerPosition = useCallback((id: string, x: number, y: number) => {
    const clampedX = Math.max(20, Math.min(FIELD_W - 20, x));
    const clampedY = Math.max(20, Math.min(FIELD_H - 20, y));
    setPlayers(prev =>
      prev.map(p => (p.id === id ? { ...p, x: clampedX, y: clampedY } : p))
    );
    // Mark active setup as dirty (unsaved changes)
    // We don't clear activeSetupId here to allow overwrite
  }, []);

  const togglePlayerFocus = useCallback((id: string) => {
    setPlayers(prev =>
      prev.map(p => (p.id === id ? { ...p, isFocused: !p.isFocused } : p))
    );
  }, []);

  const applyFormation = useCallback((f: Formation) => {
    setFormationState(f);
    const pos = getFormationPositions(f);
    setPlayers(prev => {
      const updated = [...prev];
      pos.home.forEach((p, i) => {
        const idx = updated.findIndex(pl => pl.id === `home-${i}`);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], x: p.x, y: p.y, role: p.role };
        }
      });
      pos.away.forEach((p, i) => {
        const idx = updated.findIndex(pl => pl.id === `away-${i}`);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], x: p.x, y: p.y, role: p.role };
        }
      });
      return updated;
    });
    setActiveSetupId(null);
  }, []);

  const setFormation = useCallback((f: Formation) => {
    setFormationState(f);
  }, []);

  const resetPositions = useCallback(() => {
    setPlayers(createPlayers(formation));
    setSelectedPlayerId(null);
    setActiveSetupId(null);
  }, [formation]);

  // ── Save / Load ──────────────────────────────────────────────

  const saveCurrentSetup = useCallback((name: string, notes: string): SavedSetup => {
    const now = Date.now();
    const setup: SavedSetup = {
      id: generateId(),
      name: name.trim() || 'Untitled Setup',
      notes: notes.trim(),
      formation,
      phase,
      fieldArea,
      players: players.map(p => ({ ...p })),
      createdAt: now,
      updatedAt: now,
    };
    setSavedSetups(prev => [setup, ...prev]);
    setActiveSetupId(setup.id);
    return setup;
  }, [formation, phase, fieldArea, players]);

  const loadSetup = useCallback((id: string) => {
    const setup = savedSetups.find(s => s.id === id);
    if (!setup) return;
    setFormationState(setup.formation);
    setPhase(setup.phase);
    setFieldArea(setup.fieldArea);
    setPlayers(setup.players.map(p => ({ ...p })));
    setSelectedPlayerId(null);
    setActiveSetupId(id);
  }, [savedSetups]);

  const deleteSetup = useCallback((id: string) => {
    setSavedSetups(prev => prev.filter(s => s.id !== id));
    if (activeSetupId === id) setActiveSetupId(null);
  }, [activeSetupId]);

  const renameSetup = useCallback((id: string, newName: string) => {
    setSavedSetups(prev =>
      prev.map(s =>
        s.id === id
          ? { ...s, name: newName.trim() || s.name, updatedAt: Date.now() }
          : s
      )
    );
  }, []);

  const updateSetupNotes = useCallback((id: string, notes: string) => {
    setSavedSetups(prev =>
      prev.map(s =>
        s.id === id
          ? { ...s, notes: notes.trim(), updatedAt: Date.now() }
          : s
      )
    );
  }, []);

  const overwriteSetup = useCallback((id: string) => {
    setSavedSetups(prev =>
      prev.map(s =>
        s.id === id
          ? {
              ...s,
              formation,
              phase,
              fieldArea,
              players: players.map(p => ({ ...p })),
              updatedAt: Date.now(),
            }
          : s
      )
    );
    setActiveSetupId(id);
  }, [formation, phase, fieldArea, players]);

  return (
    <TacticalContext.Provider
      value={{
        players,
        setPlayers,
        updatePlayerPosition,
        selectedPlayerId,
        setSelectedPlayerId,
        togglePlayerFocus,
        formation,
        setFormation,
        applyFormation,
        phase,
        setPhase,
        fieldArea,
        setFieldArea,
        resetPositions,
        draggedPlayerId,
        setDraggedPlayerId,
        showNumbers,
        setShowNumbers,
        showRoles,
        setShowRoles,
        savedSetups,
        saveCurrentSetup,
        loadSetup,
        deleteSetup,
        renameSetup,
        updateSetupNotes,
        overwriteSetup,
        activeSetupId,
      }}
    >
      {children}
    </TacticalContext.Provider>
  );
};
