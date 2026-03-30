import React, { useRef, useCallback, useEffect } from 'react';
import { useTactical } from '@/contexts/TacticalContext';
import FieldMarkings from './FieldMarkings';
import PlayerToken from './PlayerToken';

const FIELD_W = 1200;
const FIELD_H = 750;
const PADDING = 60;
const VB_W = FIELD_W + PADDING * 2;
const VB_H = FIELD_H + PADDING * 2;

const SoccerField: React.FC = () => {
  const {
    players,
    updatePlayerPosition,
    selectedPlayerId,
    setSelectedPlayerId,
    draggedPlayerId,
    setDraggedPlayerId,
    showNumbers,
    showRoles,
    fieldArea,
  } = useTactical();

  const svgRef = useRef<SVGSVGElement>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const isDraggingRef = useRef(false);


  // Convert screen coordinates to SVG coordinates
  const screenToSVG = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const svgPt = pt.matrixTransform(ctm.inverse());
    return { x: svgPt.x - PADDING, y: svgPt.y - PADDING };
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent, playerId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const player = players.find(p => p.id === playerId);
    if (!player) return;

    const svgPt = screenToSVG(e.clientX, e.clientY);
    dragOffsetRef.current = {
      dx: player.x - svgPt.x,
      dy: player.y - svgPt.y,
    };
    isDraggingRef.current = true;
    setDraggedPlayerId(playerId);
    setSelectedPlayerId(playerId);
  }, [players, screenToSVG, setDraggedPlayerId, setSelectedPlayerId]);

  const handleTouchStart = useCallback((e: React.TouchEvent, playerId: string) => {
    e.stopPropagation();
    const touch = e.touches[0];
    const player = players.find(p => p.id === playerId);
    if (!player) return;

    const svgPt = screenToSVG(touch.clientX, touch.clientY);
    dragOffsetRef.current = {
      dx: player.x - svgPt.x,
      dy: player.y - svgPt.y,
    };
    isDraggingRef.current = true;
    setDraggedPlayerId(playerId);
    setSelectedPlayerId(playerId);
  }, [players, screenToSVG, setDraggedPlayerId, setSelectedPlayerId]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current || !draggedPlayerId) return;
    e.preventDefault();
    const svgPt = screenToSVG(e.clientX, e.clientY);
    updatePlayerPosition(
      draggedPlayerId,
      svgPt.x + dragOffsetRef.current.dx,
      svgPt.y + dragOffsetRef.current.dy
    );
  }, [draggedPlayerId, screenToSVG, updatePlayerPosition]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isDraggingRef.current || !draggedPlayerId) return;
    e.preventDefault();
    const touch = e.touches[0];
    const svgPt = screenToSVG(touch.clientX, touch.clientY);
    updatePlayerPosition(
      draggedPlayerId,
      svgPt.x + dragOffsetRef.current.dx,
      svgPt.y + dragOffsetRef.current.dy
    );
  }, [draggedPlayerId, screenToSVG, updatePlayerPosition]);

  const handleEnd = useCallback(() => {
    isDraggingRef.current = false;
    setDraggedPlayerId(null);
  }, [setDraggedPlayerId]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [handleMouseMove, handleTouchMove, handleEnd]);

  const handleFieldClick = useCallback(() => {
    if (!isDraggingRef.current) {
      setSelectedPlayerId(null);
    }
  }, [setSelectedPlayerId]);

  const handlePlayerClick = useCallback((id: string) => {
    if (!isDraggingRef.current) {
      setSelectedPlayerId(id);
    }
  }, [setSelectedPlayerId]);

  // Field area highlight overlay
  const getAreaHighlight = () => {
    if (fieldArea === 'full') return null;
    const thirdW = FIELD_W / 3;
    let rects: { x: number; y: number; w: number; h: number }[] = [];

    switch (fieldArea) {
      case 'defensive-third':
        rects = [
          { x: thirdW, y: 0, w: thirdW * 2, h: FIELD_H },
        ];
        break;
      case 'middle-third':
        rects = [
          { x: 0, y: 0, w: thirdW, h: FIELD_H },
          { x: thirdW * 2, y: 0, w: thirdW, h: FIELD_H },
        ];
        break;
      case 'attacking-third':
        rects = [
          { x: 0, y: 0, w: thirdW * 2, h: FIELD_H },
        ];
        break;
    }

    return rects.map((r, i) => (
      <rect
        key={`area-${i}`}
        x={r.x} y={r.y} width={r.w} height={r.h}
        fill="rgba(0,0,0,0.25)"
        style={{ pointerEvents: 'none' }}
      />
    ));
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-2 md:p-4">
      <div className="w-full max-w-[1100px] relative" style={{ aspectRatio: `${VB_W}/${VB_H}` }}>
        {/* Stadium surround effect */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 shadow-2xl shadow-black/50" />
        
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="relative w-full h-full rounded-xl"
          style={{ touchAction: 'none' }}
          onClick={handleFieldClick}
        >
          {/* Stadium background */}
          <rect x="0" y="0" width={VB_W} height={VB_H} fill="#1a472a" rx="12" />

          {/* Field group with padding offset */}
          <g transform={`translate(${PADDING}, ${PADDING})`}>
            <FieldMarkings />

            {/* Area highlights */}
            {getAreaHighlight()}

            {/* Third-line markers */}
            <line x1={FIELD_W / 3} y1={-8} x2={FIELD_W / 3} y2={FIELD_H + 8} stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="8 4" />
            <line x1={(FIELD_W * 2) / 3} y1={-8} x2={(FIELD_W * 2) / 3} y2={FIELD_H + 8} stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="8 4" />

            {/* Players - render non-dragged first, dragged last for z-index */}
            {players
              .filter(p => p.id !== draggedPlayerId)
              .map(player => (
                <PlayerToken
                  key={player.id}
                  player={player}
                  isSelected={selectedPlayerId === player.id}
                  isDragging={false}
                  showNumber={showNumbers}
                  showRole={showRoles}
                  onMouseDown={handleMouseDown}
                  onTouchStart={handleTouchStart}
                  onClick={handlePlayerClick}
                />
              ))}
            {players
              .filter(p => p.id === draggedPlayerId)
              .map(player => (
                <PlayerToken
                  key={player.id}
                  player={player}
                  isSelected={true}
                  isDragging={true}
                  showNumber={showNumbers}
                  showRole={showRoles}
                  onMouseDown={handleMouseDown}
                  onTouchStart={handleTouchStart}
                  onClick={handlePlayerClick}
                />
              ))}
          </g>

          {/* Yard labels along bottom */}
          {Array.from({ length: 13 }, (_, i) => i * 10).map(yard => (
            <text
              key={`label-${yard}`}
              x={PADDING + yard * 10}
              y={VB_H - 12}
              textAnchor="middle"
              fill="rgba(255,255,255,0.35)"
              fontSize="11"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {yard}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default SoccerField;
