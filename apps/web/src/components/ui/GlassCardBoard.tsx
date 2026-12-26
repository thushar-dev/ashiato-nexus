// Used by AdminOverviewPage.tsx, HostDashboardPage.tsx, LabOverviewPage.tsx and other modules.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GlassBoardItem {
  id: string;
  label: string;
  colSpanClass?: string;
  element: React.ReactNode;
}

interface GlassCardBoardProps {
  boardId: string;
  items: GlassBoardItem[];
  className?: string;
  storagePrefix?: string;
}

export function GlassCardBoard({
  boardId,
  items,
  className,
  storagePrefix = 'ashiato.glass.layout.v1',
}: GlassCardBoardProps) {
  const storeKey = `${storagePrefix}:${boardId}`;
  const defaultOrder = useMemo(() => items.map((i) => i.id), [items]);

  const [order, setOrder] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(storeKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((id): id is string => typeof id === 'string' && defaultOrder.includes(id));
          const missing = defaultOrder.filter((id) => !valid.includes(id));
          if (valid.length > 0) return [...valid, ...missing];
        }
      }
    } catch {
      // ignore storage errors
    }
    return defaultOrder;
  });

  // Sync if new items are added dynamically
  useEffect(() => {
    setOrder((prev) => {
      const valid = prev.filter((id) => defaultOrder.includes(id));
      const missing = defaultOrder.filter((id) => !valid.includes(id));
      const next = [...valid, ...missing];
      return next.length === prev.length && next.every((v, i) => v === prev[i]) ? prev : next;
    });
  }, [defaultOrder]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const handleRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const isCustom = useMemo(
    () => order.some((id, idx) => defaultOrder[idx] !== id),
    [order, defaultOrder],
  );

  const persistOrder = useCallback(
    (next: string[]) => {
      setOrder(next);
      const custom = next.some((id, idx) => defaultOrder[idx] !== id);
      try {
        if (custom) {
          window.localStorage.setItem(storeKey, JSON.stringify(next));
        } else {
          window.localStorage.removeItem(storeKey);
        }
      } catch {
        // ignore storage errors
      }
    },
    [defaultOrder, storeKey],
  );

  const moveItem = useCallback(
    (fromId: string, toId: string) => {
      if (fromId === toId) return;
      const next = order.filter((id) => id !== fromId);
      const fromIdx = order.indexOf(fromId);
      const toIdx = order.indexOf(toId);
      const insertAt = next.indexOf(toId) + (fromIdx < toIdx ? 1 : 0);
      next.splice(insertAt, 0, fromId);
      persistOrder(next);
      const item = items.find((i) => i.id === fromId);
      setAnnouncement(
        `${item?.label ?? 'Card'} moved to position ${next.indexOf(fromId) + 1} of ${next.length}.`,
      );
    },
    [items, order, persistOrder],
  );

  const handleReset = () => {
    setSelectedId(null);
    setDraggedId(null);
    setOverId(null);
    persistOrder(defaultOrder);
    setAnnouncement('Original layout restored.');
  };

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
        setAnnouncement('Move cancelled.');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const itemMap = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  return (
    <div className={cn('space-y-3', className)}>
      {isCustom && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-edge)] bg-[var(--glass-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--glass-shadow)] backdrop-blur-md hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset layout
          </button>
        </div>
      )}

      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        {order.map((id, idx) => {
          const item = itemMap.get(id);
          if (!item) return null;
          const isSelected = selectedId === id;
          const isDragged = draggedId === id;
          const isOver = overId === id && draggedId !== id;

          return (
            <div
              key={id}
              draggable
              onDragStart={(e) => {
                setDraggedId(id);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', id);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                if (overId !== id) setOverId(id);
              }}
              onDragLeave={() => {
                if (overId === id) setOverId(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const sourceId = draggedId || e.dataTransfer.getData('text/plain');
                if (sourceId && sourceId !== id) {
                  moveItem(sourceId, id);
                }
                setDraggedId(null);
                setOverId(null);
              }}
              onDragEnd={() => {
                setDraggedId(null);
                setOverId(null);
              }}
              className={cn(
                'relative group/board transition-transform duration-150',
                item.colSpanClass ?? 'col-span-12',
                isDragged && 'opacity-50 scale-[0.99]',
                isOver && 'outline-2 outline-dashed outline-[var(--accent-primary)] outline-offset-4 rounded-2xl',
                isSelected && 'outline-2 outline-[var(--accent-primary)] outline-offset-2 rounded-2xl',
              )}
            >
              <button
                ref={(el) => {
                  handleRefs.current[id] = el;
                }}
                type="button"
                aria-label={`Move ${item.label}`}
                aria-pressed={isSelected}
                title="Drag to reorder, or click two grips. Keyboard: Space, arrows, then Enter."
                onClick={() => {
                  if (!selectedId) {
                    setSelectedId(id);
                    setAnnouncement(`${item.label} selected. Choose another grip or use arrow keys.`);
                  } else if (selectedId === id) {
                    setSelectedId(null);
                    setAnnouncement(`${item.label} stayed in place.`);
                  } else {
                    const prevId = selectedId;
                    setSelectedId(null);
                    moveItem(prevId, id);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    if (!isSelected) return;
                    e.preventDefault();
                    if (idx > 0) {
                      moveItem(id, order[idx - 1]);
                      requestAnimationFrame(() => handleRefs.current[id]?.focus({ preventScroll: true }));
                    }
                  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    if (!isSelected) return;
                    e.preventDefault();
                    if (idx < order.length - 1) {
                      moveItem(id, order[idx + 1]);
                      requestAnimationFrame(() => handleRefs.current[id]?.focus({ preventScroll: true }));
                    }
                  }
                }}
                className={cn(
                  'absolute top-1.5 left-1/2 -translate-x-1/2 z-10 grid place-items-center w-10 h-5 rounded-lg border transition-opacity cursor-grab active:cursor-grabbing',
                  isSelected
                    ? 'opacity-100 bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'opacity-0 group-hover/board:opacity-100 focus-visible:opacity-100 border-transparent hover:border-[var(--glass-edge)] hover:bg-[var(--glass-bg-strong)] text-[var(--text-muted)]',
                )}
              >
                <svg aria-hidden="true" viewBox="0 0 18 12" width="14" height="9" fill="currentColor">
                  <circle cx="3" cy="3" r="1.45" />
                  <circle cx="9" cy="3" r="1.45" />
                  <circle cx="15" cy="3" r="1.45" />
                  <circle cx="3" cy="9" r="1.45" />
                  <circle cx="9" cy="9" r="1.45" />
                  <circle cx="15" cy="9" r="1.45" />
                </svg>
              </button>
              {item.element}
            </div>
          );
        })}
      </div>
    </div>
  );
}
