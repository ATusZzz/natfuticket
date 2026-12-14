import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const HEADER_HEIGHT = 64; // Fixed h-16 admin header
const SCROLL_EDGE = 72;

// Measure once, before any transforms. Each offset is a possible landing position
// for the grabbed row, including when a long title makes another row taller.
function measure(list, from) {
  const rows = Array.from(list.children);
  for (const row of rows) row.getAnimations().forEach((animation) => animation.cancel());
  const boxes = rows.map((row) => row.getBoundingClientRect());
  const origin = boxes[from];
  const offsets = boxes.map((box, index) =>
    index < from ? box.top - origin.top : box.bottom - origin.bottom,
  );
  return {
    rows,
    offsets,
    step: origin.height + boxes[1].top - boxes[0].bottom,
    listTop: boxes[0].top + window.scrollY,
    listBottom: boxes.at(-1).bottom + window.scrollY,
  };
}

function displacement(drag) {
  const delta = drag.y - drag.startY + window.scrollY - drag.startScroll;
  return Math.max(drag.offsets[0], Math.min(delta, drag.offsets.at(-1)));
}

function destination(offsets, delta) {
  return offsets.reduce(
    (closest, offset, index) =>
      Math.abs(offset - delta) < Math.abs(offsets[closest] - delta) ? index : closest,
    0,
  );
}

function scrollAtEdge(drag, elapsed) {
  const up = HEADER_HEIGHT + SCROLL_EDGE - drag.y;
  const down = drag.y - (window.innerHeight - SCROLL_EDGE);
  if (up <= 0 && down <= 0) return;
  // Stop with the entire first or last banner visible, even when held at the edge.
  const remaining =
    up > 0
      ? window.scrollY + HEADER_HEIGHT + 8 - drag.listTop
      : drag.listBottom + 8 - window.scrollY - window.innerHeight;
  if (remaining < 1) return;
  const speed = Math.min(1, Math.max(up, down) / SCROLL_EDGE);
  const step = Math.min(remaining, Math.max(1, speed * elapsed));
  window.scrollBy({ top: up > 0 ? -step : step, behavior: 'instant' });
}

export default function useBannerDrag(count, busy, onReorder) {
  const list = useRef(null);
  const gesture = useRef(null);
  const dropPositions = useRef(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => () => cancelAnimationFrame(gesture.current?.frame), []);

  // Settle from the last painted positions, including a drop mid-transition.
  useLayoutEffect(() => {
    const drop = dropPositions.current;
    if (!drop) return;
    dropPositions.current = null;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // A neighbour still sliding away must not intercept the next press.
    drop.active.animate({ zIndex: [1, 1] }, 150);
    for (const [row, top] of drop.positions) {
      const delta = top - row.getBoundingClientRect().top;
      if (Math.abs(delta) < 1) continue;
      row.animate({ translate: [`0 ${delta}px`, 'none'] }, {
        duration: 150,
        easing: 'cubic-bezier(0, 0, 0.2, 1)',
      });
    }
  }, [preview]);

  function start(event, from) {
    if (busy || gesture.current || count < 2 || event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      ...measure(list.current, from),
      from,
      pointerId: event.pointerId,
      startY: event.clientY,
      startScroll: window.scrollY,
    };
  }

  function frame(now) {
    const drag = gesture.current;
    if (!drag) return;
    scrollAtEdge(drag, Math.max(0, Math.min(32, now - drag.time)));
    drag.time = now;
    const delta = displacement(drag);
    if (delta !== drag.delta) {
      drag.delta = delta;
      drag.rows[drag.from].style.setProperty('--drag-y', `${delta}px`);
      const to = destination(drag.offsets, delta);
      if (drag.to !== to) {
        drag.to = to;
        setPreview({ from: drag.from, to, step: drag.step });
      }
    }
    drag.frame = requestAnimationFrame(frame);
  }

  function move(event) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag.y = event.clientY;
    if (drag.frame == null && Math.abs(drag.y - drag.startY) >= 5) {
      drag.time = performance.now();
      drag.frame = requestAnimationFrame(frame);
    }
  }

  function finish(event, cancelled = false) {
    const drag = gesture.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    gesture.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (drag.frame == null) return;
    cancelAnimationFrame(drag.frame);
    drag.y = event.clientY;
    const to = destination(drag.offsets, displacement(drag));
    if (drag.to != null) {
      dropPositions.current = {
        active: drag.rows[drag.from],
        positions: drag.rows.map((row) => [row, row.getBoundingClientRect().top]),
      };
      drag.rows[drag.from].style.removeProperty('--drag-y');
      setPreview(null);
    }
    if (!cancelled && !busy && to !== drag.from) onReorder(drag.from, to);
  }

  function keyboardMove(event, index) {
    const offset = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = index + offset;
    if (!busy && !gesture.current && next >= 0 && next < count) onReorder(index, next);
  }

  function controls(index) {
    return {
      onPointerDown: (event) => start(event, index),
      onPointerMove: move,
      onPointerUp: finish,
      onPointerCancel: (event) => finish(event, true),
      onLostPointerCapture: (event) => finish(event, true),
      onKeyDown: (event) => keyboardMove(event, index),
    };
  }

  return { list, preview, controls };
}
