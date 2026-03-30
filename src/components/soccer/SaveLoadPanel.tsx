import React, { useState, useRef, useEffect } from 'react';
import { useTactical, SavedSetup } from '@/contexts/TacticalContext';
import {
  Save,
  FolderOpen,
  Trash2,
  Pencil,
  Check,
  X,
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
  Download,
  MoreVertical,
  RefreshCw,
} from 'lucide-react';


// ─── Tiny helpers ────────────────────────────────────────────
function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const d = Math.floor(hr / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

// ─── Save Form ───────────────────────────────────────────────
const SaveForm: React.FC<{ onSaved: () => void }> = ({ onSaved }) => {
  const { saveCurrentSetup, formation, phase } = useTactical();
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSave = () => {
    if (!name.trim()) return;
    saveCurrentSetup(name, notes);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setName('');
      setNotes('');
      setShowNotes(false);
      onSaved();
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div className="space-y-2.5">
      {/* Name input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. High Press vs 4-3-3"
          maxLength={60}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
        />
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-white/20 font-mono">
          {name.length}/60
        </span>
      </div>

      {/* Auto-detected tags */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
          {formation}
        </span>
        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/20 capitalize">
          {phase}
        </span>
      </div>

      {/* Notes toggle */}
      <button
        onClick={() => setShowNotes(!showNotes)}
        className="flex items-center gap-1.5 text-[11px] text-white/40 hover:text-white/60 transition-colors"
      >
        <FileText size={12} />
        {showNotes ? 'Hide notes' : 'Add notes (optional)'}
      </button>

      {showNotes && (
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Coaching notes, key instructions..."
          rows={3}
          maxLength={500}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/25 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all resize-none custom-scrollbar"
        />
      )}

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={!name.trim() || saved}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
          saved
            ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
            : name.trim()
            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 active:scale-[0.98]'
            : 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
        }`}
      >
        {saved ? (
          <>
            <Check size={15} />
            Saved!
          </>
        ) : (
          <>
            <Save size={15} />
            Save Formation
          </>
        )}
      </button>
    </div>
  );
};

// ─── Setup Card ──────────────────────────────────────────────
interface SetupCardProps {
  setup: SavedSetup;
  isActive: boolean;
}

const SetupCard: React.FC<SetupCardProps> = ({ setup, isActive }) => {
  const { loadSetup, deleteSetup, renameSetup, updateSetupNotes, overwriteSetup } = useTactical();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(setup.name);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(setup.notes);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const renameRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  useEffect(() => {
    if (isRenaming) renameRef.current?.focus();
  }, [isRenaming]);

  const handleRenameSubmit = () => {
    if (renameValue.trim()) {
      renameSetup(setup.id, renameValue);
    }
    setIsRenaming(false);
  };

  const handleNotesSubmit = () => {
    updateSetupNotes(setup.id, notesValue);
    setIsEditingNotes(false);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      deleteSetup(setup.id);
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const phaseColors: Record<string, string> = {
    attack: 'text-orange-300 bg-orange-500/15 border-orange-500/20',
    defense: 'text-sky-300 bg-sky-500/15 border-sky-500/20',
    transition: 'text-purple-300 bg-purple-500/15 border-purple-500/20',
    'set-piece': 'text-pink-300 bg-pink-500/15 border-pink-500/20',
  };

  return (
    <div
      className={`group rounded-xl border transition-all duration-200 ${
        isActive
          ? 'bg-emerald-500/10 border-emerald-500/30 shadow-lg shadow-emerald-500/5'
          : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06] hover:border-white/10'
      }`}
    >
      {/* Header row */}
      <div className="px-3 pt-3 pb-2">
        <div className="flex items-start justify-between gap-2">
          {/* Name / Rename */}
          <div className="flex-1 min-w-0">
            {isRenaming ? (
              <div className="flex items-center gap-1">
                <input
                  ref={renameRef}
                  value={renameValue}
                  onChange={e => setRenameValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleRenameSubmit();
                    if (e.key === 'Escape') setIsRenaming(false);
                  }}
                  onBlur={handleRenameSubmit}
                  maxLength={60}
                  className="flex-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                />
                <button
                  onClick={handleRenameSubmit}
                  className="p-1 rounded hover:bg-white/10 text-emerald-400"
                >
                  <Check size={12} />
                </button>
              </div>
            ) : (
              <h4 className="text-white text-sm font-semibold truncate leading-tight">
                {setup.name}
              </h4>
            )}
          </div>

          {/* Actions menu */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 rounded hover:bg-white/10 text-white/30 hover:text-white/60 transition-colors opacity-0 group-hover:opacity-100"
            >
              <MoreVertical size={14} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-7 z-50 w-40 bg-slate-800 border border-white/10 rounded-lg shadow-xl shadow-black/40 py-1 animate-in fade-in-0 zoom-in-95 duration-150">
                <button
                  onClick={() => {
                    setIsRenaming(true);
                    setRenameValue(setup.name);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <Pencil size={12} />
                  Rename
                </button>
                <button
                  onClick={() => {
                    setIsEditingNotes(true);
                    setNotesValue(setup.notes);
                    setExpanded(true);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <FileText size={12} />
                  Edit Notes
                </button>
                <button
                  onClick={() => {
                    overwriteSetup(setup.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <RefreshCw size={12} />
                  Overwrite
                </button>
                <div className="my-1 border-t border-white/5" />
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleDelete();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 size={12} />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tags row */}
        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
            {setup.formation}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border capitalize ${
              phaseColors[setup.phase] || 'text-white/50 bg-white/5 border-white/10'
            }`}
          >
            {setup.phase}
          </span>
          {isActive && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Active
            </span>
          )}
        </div>

        {/* Timestamp */}
        <div className="flex items-center gap-1 mt-1.5 text-[10px] text-white/25">
          <Clock size={10} />
          <span>{timeAgo(setup.updatedAt)}</span>
          {setup.updatedAt !== setup.createdAt && (
            <span className="text-white/15">· edited</span>
          )}
        </div>
      </div>

      {/* Expandable notes */}
      {(setup.notes || isEditingNotes) && (
        <div className="px-3 pb-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-[10px] text-white/30 hover:text-white/50 transition-colors"
          >
            <FileText size={10} />
            {expanded ? 'Hide notes' : 'Show notes'}
            {expanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
          </button>
          {expanded && (
            <div className="mt-1.5">
              {isEditingNotes ? (
                <div className="space-y-1.5">
                  <textarea
                    value={notesValue}
                    onChange={e => setNotesValue(e.target.value)}
                    rows={3}
                    maxLength={500}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-[11px] text-white placeholder:text-white/25 focus:outline-none focus:border-emerald-500/50 resize-none"
                    autoFocus
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleNotesSubmit}
                      className="px-2.5 py-1 rounded text-[10px] font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditingNotes(false)}
                      className="px-2.5 py-1 rounded text-[10px] text-white/40 hover:text-white/60 hover:bg-white/5 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-white/35 leading-relaxed whitespace-pre-wrap">
                  {setup.notes || 'No notes added.'}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="mx-3 mb-2 mt-1 p-2 rounded-lg bg-red-500/10 border border-red-500/20">
          <p className="text-[11px] text-red-300 mb-2">Delete this setup permanently?</p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDelete}
              className="px-2.5 py-1 rounded text-[10px] font-semibold bg-red-600 text-white hover:bg-red-500 transition-colors"
            >
              Confirm Delete
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-2.5 py-1 rounded text-[10px] text-white/40 hover:text-white/60 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Load button */}
      <div className="px-3 pb-3 pt-1">
        <button
          onClick={() => loadSetup(setup.id)}
          disabled={isActive}
          className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
            isActive
              ? 'bg-emerald-500/10 text-emerald-400/60 border border-emerald-500/15 cursor-default'
              : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white hover:border-white/20 active:scale-[0.98]'
          }`}
        >
          {isActive ? (
            <>
              <Check size={13} />
              Currently Loaded
            </>
          ) : (
            <>
              <Download size={13} />
              Load Setup
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Main Panel ──────────────────────────────────────────────
const SaveLoadPanel: React.FC = () => {
  const { savedSetups, activeSetupId } = useTactical();
  const [view, setView] = useState<'list' | 'save'>('list');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = savedSetups.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.formation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.phase.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.notes.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-3">
      {/* Tab toggle */}
      <div className="flex items-center bg-white/[0.03] rounded-lg p-0.5 border border-white/5">
        <button
          onClick={() => setView('list')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-all duration-200 ${
            view === 'list'
              ? 'bg-white/10 text-white shadow-sm'
              : 'text-white/40 hover:text-white/60'
          }`}
        >
          <FolderOpen size={13} />
          My Setups
          {savedSetups.length > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-white/10">
              {savedSetups.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setView('save')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-all duration-200 ${
            view === 'save'
              ? 'bg-emerald-600/30 text-emerald-300 shadow-sm'
              : 'text-white/40 hover:text-white/60'
          }`}
        >
          <Save size={13} />
          Save New
        </button>
      </div>

      {/* Save form */}
      {view === 'save' && <SaveForm onSaved={() => setView('list')} />}

      {/* List view */}
      {view === 'list' && (
        <div className="space-y-2.5">
          {/* Search (only show if there are setups) */}
          {savedSetups.length > 0 && (
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search setups..."
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-3 pr-8 py-2 text-xs text-white placeholder:text-white/25 focus:outline-none focus:border-white/20 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {/* Setup cards */}
          {filtered.length > 0 ? (
            <div className="space-y-2">
              {filtered.map(setup => (
                <SetupCard
                  key={setup.id}
                  setup={setup}
                  isActive={activeSetupId === setup.id}
                />
              ))}
            </div>
          ) : savedSetups.length > 0 && searchQuery ? (
            <div className="text-center py-6">
              <p className="text-white/25 text-xs">No setups match "{searchQuery}"</p>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center mx-auto mb-3">
                <FolderOpen size={20} className="text-white/15" />
              </div>
              <p className="text-white/30 text-xs font-medium">No saved setups yet</p>
              <p className="text-white/15 text-[11px] mt-1">
                Arrange your players, then save the formation
              </p>
              <button
                onClick={() => setView('save')}
                className="mt-3 px-4 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600/20 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-600/30 transition-colors"
              >
                Save Your First Setup
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SaveLoadPanel;
