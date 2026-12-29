import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';

export interface BoardView {
  x: number;
  y: number;
  scale: number;
}

const MAX_SCALE = 2.4;
const MIN_SCALE_FLOOR = 0.08;
const DRAG_THRESHOLD = 6;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function useBoardViewport({
  viewportRef,
  boardWidth,
  boardHeight,
  heroCenterX,
  heroCenterY,
  heroWidth,
  heroHeight,
  belowHeroHeight = 0,
  locked = false,
}: {
  viewportRef: RefObject<HTMLElement | null>;
  boardWidth: number;
  boardHeight: number;
  heroCenterX: number;
  heroCenterY: number;
  heroWidth: number;
  heroHeight: number;
  belowHeroHeight?: number;
  locked?: boolean;
}) {
  const [view, setView] = useState<BoardView>({ x: 0, y: 0, scale: 1 });
  const viewRef = useRef(view);
  const userMoved = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ id: number; x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);
  const pinch = useRef<{ distance: number; scale: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const applyView = useCallback((next: BoardView) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const viewportSize = useCallback(() => {
    const node = viewportRef.current;
    return {
      width: node?.clientWidth || window.innerWidth,
      height: node?.clientHeight || window.innerHeight,
    };
  }, [viewportRef]);

  const fitScale = useCallback(() => {
    const { width, height } = viewportSize();
    return clamp(Math.min((width - 32) / boardWidth, (height - 32) / boardHeight), MIN_SCALE_FLOOR, 1);
  }, [boardHeight, boardWidth, viewportSize]);

  const heroScale = useCallback(() => {
    const { width, height } = viewportSize();
    const stackHeight = heroHeight + belowHeroHeight;
    const widthScale = (width - 24) / (heroWidth + 36);
    const heightScale = (height - 176) / (stackHeight + 28);
    return clamp(Math.min(widthScale, heightScale, 1), 0.42, 1);
  }, [belowHeroHeight, heroHeight, heroWidth, viewportSize]);

  const minScale = useCallback(() => Math.min(fitScale(), heroScale()), [fitScale, heroScale]);

  const centerOn = useCallback((boardX: number, boardY: number, scale = viewRef.current.scale) => {
    const { width, height } = viewportSize();
    applyView({
      scale,
      x: width / 2 - boardX * scale,
      y: height / 2 - boardY * scale,
    });
  }, [applyView, viewportSize]);

  const centerHero = useCallback((markMoved = false) => {
    if (markMoved) userMoved.current = true;
    centerOn(heroCenterX, heroCenterY + belowHeroHeight / 2, heroScale());
  }, [belowHeroHeight, centerOn, heroCenterX, heroCenterY, heroScale]);

  const fitBoard = useCallback(() => {
    userMoved.current = true;
    const scale = fitScale();
    centerOn(boardWidth / 2, boardHeight / 2, scale);
  }, [boardHeight, boardWidth, centerOn, fitScale]);

  const zoomAt = useCallback((clientX: number, clientY: number, nextScale: number) => {
    const node = viewportRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const current = viewRef.current;
    const scale = clamp(nextScale, minScale(), MAX_SCALE);
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const boardX = (localX - current.x) / current.scale;
    const boardY = (localY - current.y) / current.scale;
    userMoved.current = true;
    applyView({
      scale,
      x: localX - boardX * scale,
      y: localY - boardY * scale,
    });
  }, [applyView, minScale, viewportRef]);

  const zoomBy = useCallback((factor: number) => {
    const node = viewportRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, viewRef.current.scale * factor);
  }, [viewportRef, zoomAt]);

  useEffect(() => {
    if (!boardWidth || !boardHeight) return;
    if (!userMoved.current) centerHero();
  }, [boardHeight, boardWidth, centerHero, heroCenterX, heroCenterY]);

  useEffect(() => {
    const onResize = () => {
      if (!userMoved.current) centerHero();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [centerHero]);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      if (locked) return;
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.08 : 1 / 1.08;
      zoomAt(event.clientX, event.clientY, viewRef.current.scale * factor);
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [locked, viewportRef, zoomAt]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (locked) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomBy(1.12);
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        zoomBy(1 / 1.12);
      } else if (event.key === '0') {
        event.preventDefault();
        userMoved.current = false;
        centerHero();
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        fitBoard();
      } else if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        const delta = event.shiftKey ? 120 : 56;
        const current = viewRef.current;
        userMoved.current = true;
        applyView({
          ...current,
          x: current.x + (event.key === 'ArrowLeft' ? delta : event.key === 'ArrowRight' ? -delta : 0),
          y: current.y + (event.key === 'ArrowUp' ? delta : event.key === 'ArrowDown' ? -delta : 0),
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [applyView, centerHero, fitBoard, locked, zoomBy]);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (locked) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select, [role="dialog"]')) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      pinch.current = {
        distance: distance(first, second),
        scale: viewRef.current.scale,
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
      };
      drag.current = null;
      setDragging(true);
      return;
    }
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: viewRef.current.x,
      panY: viewRef.current.y,
      moved: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [first, second] = [...pointers.current.values()];
      const nextDistance = distance(first, second);
      if (pinch.current.distance > 0) {
        zoomAt(
          (first.x + second.x) / 2,
          (first.y + second.y) / 2,
          pinch.current.scale * (nextDistance / pinch.current.distance),
        );
      }
      return;
    }
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    if (!active.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    active.moved = true;
    userMoved.current = true;
    setDragging(true);
    applyView({
      ...viewRef.current,
      x: active.panX + dx,
      y: active.panY + dy,
    });
  };

  const endPointer = (event: ReactPointerEvent<HTMLElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (drag.current?.id === event.pointerId) drag.current = null;
    if (pointers.current.size === 0) setDragging(false);
  };

  return {
    view,
    dragging,
    centerHero: () => {
      userMoved.current = false;
      centerHero();
    },
    fitBoard,
    zoomIn: () => zoomBy(1.16),
    zoomOut: () => zoomBy(1 / 1.16),
    panTo: (boardX: number, boardY: number) => {
      userMoved.current = true;
      centerOn(boardX, boardY, viewRef.current.scale);
    },
    revealNote: (boardX: number, boardY: number, noteWidth: number, noteHeight: number) => {
      userMoved.current = true;
      const { width, height } = viewportSize();
      const current = viewRef.current.scale;
      const fit = Math.min((width - 72) / noteWidth, (height - 140) / noteHeight, current);
      const nextScale = fit < 0.72 ? Math.max(fit, minScale()) : current;
      centerOn(boardX, boardY, nextScale);
    },
    getView: () => viewRef.current,
    onPointerDown,
    onPointerMove,
    onPointerUp: endPointer,
    onPointerCancel: endPointer,
  };
}
