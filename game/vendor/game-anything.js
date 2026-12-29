// HKUDS Game-Anything. See object-storage and pointer-drag licenses.
(() => {
  // game/vendor/object-storage/index.mjs
  function create({ containers, items = [] }) {
    const places = /* @__PURE__ */ new Map();
    const objects = /* @__PURE__ */ new Map();
    const id = (value) => typeof value === "string" && value.length > 0;
    for (const row of containers) {
      if (!id(row.id) || places.has(row.id) || !Number.isFinite(row.capacity) || row.capacity < 0) {
        throw new Error("Container IDs must be unique and capacities finite and nonnegative");
      }
      places.set(row.id, { id: row.id, capacity: row.capacity });
    }
    const used = (location) => [...objects.values()].filter((o) => o.location === location).reduce((n, o) => n + o.size, 0);
    for (const row of items) {
      const size = row.size ?? 1;
      if (!id(row.id) || objects.has(row.id) || !places.has(row.location) || !Number.isFinite(size) || size <= 0) {
        throw new Error("Items need unique IDs, an existing location and a positive finite size");
      }
      if (used(row.location) + size > places.get(row.location).capacity) throw new Error("Initial contents exceed capacity");
      objects.set(row.id, { id: row.id, location: row.location, size });
    }
    const snapshot = () => ({
      containers: [...places.values()].map((p) => ({ ...p, used: used(p.id) })),
      items: [...objects.values()].map((o) => ({ ...o }))
    });
    return {
      snapshot,
      move(itemId, destination) {
        const item = objects.get(itemId), place = places.get(destination);
        if (!item || !place) return { changed: false, reason: "unknown" };
        if (item.location === destination) return { changed: false, reason: "same" };
        if (used(destination) + item.size > place.capacity) return { changed: false, reason: "full" };
        const from = item.location;
        item.location = destination;
        return { changed: true, item: itemId, from, to: destination };
      }
    };
  }

  // game/vendor/pointer-drag/index.mjs
  function create2({ root, onDrop, onPreview = () => {
  }, onCancel = () => {
  }, threshold = 6 }) {
    if (!root?.addEventListener || typeof onDrop !== "function" || !Number.isFinite(threshold) || threshold < 0) {
      throw new Error("Provide a DOM root, an onDrop function and a nonnegative threshold");
    }
    let active = null, selected = null, suppressClick = false;
    const doc = root.ownerDocument;
    const closest = (element, selector) => {
      const found = element?.closest?.(selector);
      return found && root.contains(found) ? found : null;
    };
    const targetAt = (x, y) => closest(doc.elementFromPoint(x, y), "[data-drop-id]")?.dataset.dropId ?? null;
    function cancel() {
      const previous = active;
      active = null;
      selected = null;
      if (previous) {
        if (previous.element.hasPointerCapture?.(previous.pointer)) previous.element.releasePointerCapture(previous.pointer);
        onCancel({ id: previous.id });
      }
    }
    function down(event) {
      if (active || event.isPrimary === false || event.button !== 0) return;
      suppressClick = false;
      const source = closest(event.target, "[data-drag-id]");
      if (!source) return;
      active = {
        id: source.dataset.dragId,
        element: source,
        pointer: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        dragging: false
      };
      source.setPointerCapture?.(event.pointerId);
    }
    function move(event) {
      if (!active || active.pointer !== event.pointerId) return;
      active.dragging ||= Math.hypot(event.clientX - active.x, event.clientY - active.y) >= threshold;
      if (active.dragging) {
        event.preventDefault();
        onPreview({
          id: active.id,
          x: event.clientX,
          y: event.clientY,
          target: targetAt(event.clientX, event.clientY)
        });
      }
    }
    function up(event) {
      if (!active || active.pointer !== event.pointerId) return;
      const drag = active;
      active = null;
      if (drag.element.hasPointerCapture?.(drag.pointer)) drag.element.releasePointerCapture(drag.pointer);
      if (drag.dragging) {
        suppressClick = true;
        const target = targetAt(event.clientX, event.clientY);
        selected = null;
        if (target !== null) onDrop({ id: drag.id, target, x: event.clientX, y: event.clientY });
        else onCancel({ id: drag.id });
      }
    }
    function click(event) {
      const skip = suppressClick && event.detail > 0;
      suppressClick = false;
      if (skip) return;
      const source = closest(event.target, "[data-drag-id]");
      if (source) {
        selected = source.dataset.dragId;
        return;
      }
      const target = closest(event.target, "[data-drop-id]");
      if (selected !== null && target) {
        const id = selected;
        selected = null;
        onDrop({ id, target: target.dataset.dropId, x: event.clientX, y: event.clientY });
      }
    }
    const key = (event) => {
      if (event.key === "Escape") cancel();
    };
    const lost = (event) => {
      if (active?.pointer === event.pointerId) cancel();
    };
    const handlers = {
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: lost,
      lostpointercapture: lost,
      click,
      keydown: key
    };
    for (const [name, fn] of Object.entries(handlers)) root.addEventListener(name, fn);
    return {
      cancel,
      dispose() {
        cancel();
        for (const [name, fn] of Object.entries(handlers)) root.removeEventListener(name, fn);
      }
    };
  }

  // <stdin>
  globalThis.GameAnything = { makeBag: create, dragPieces: create2 };
})();
