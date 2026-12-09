/* Paper One page gestures v1.2.0 - GENERATED copy of DesignWelldone/paper-one gestures.js. Edit the kit, not this file. */
// Paper One page gestures (team #167): the three Look 1 touches from Blob, built once for every product page that is
// not React. Same numbers and the same rules as Blob's PageGestures.tsx and its ⋯ sheet (team #166), so a page feels
// the same in every product (STYLE.md sections 4 and 5).
//   1. slideAwayTop: the top (title, tabs and the page's pill row) slides away while scrolling down and comes back on a
//      small scroll up. Phones and small tablets only (900 px and narrower). The bottom bar never moves.
//   2. pullRefresh: a long, hard pull down at the very top refreshes the page. Never on players, video feeds, maps, 3D,
//      drawing boards, anything you swipe, or inside menus and sheets.
//   3. sheetDrag: a bottom sheet (the ⋯ menu on phones) closes when its grip is dragged down.
// The look is in gestures.css (.p1-pull, [data-p1-top-slide], .p1-sheet). Products keep their own markup and data.
export const GESTURES = {
  pullToArm: 150,      // finger travel needed: a deliberate, hard pull
  damp: 0.5,           // the marker moves half as far as the finger
  maxShow: 110,        // furthest the marker comes down
  giveUpMs: 15000,     // a refresh that never answers stops spinning
  startPx: 10,         // finger travel before deciding pull or not
  slideWidth: "(max-width: 900px)",
  topZone: 24,         // near the top the header always shows
  stepPx: 8,           // smaller scroll steps are ignored (finger jitter)
  roomyPx: 160,        // a page that barely scrolls keeps its top
  sheetWidth: "(max-width: 700px)",   // ⋯ opens as a bottom sheet at this width and below
  sheetCloseDrag: 80,  // drag the grip this far down to close a sheet
};

const visible = (node) => node.getClientRects().length > 0;
const vertical = (node) => /(auto|scroll)/.test(getComputedStyle(node).overflowY);
/** Only an up/down list that snaps one item at a time is a swipe feed; sideways shelves and gently snapping grids are not. */
export const swipeFeed = (node) => /^(y|block|both) mandatory/.test(getComputedStyle(node).scrollSnapType);
/** Players, video feeds and 3D take the screen: a big picture on screen means no page gestures at all. */
export const bigPicture = () => [...document.querySelectorAll("video, canvas, iframe")].some((node) => {
  const box = node.getBoundingClientRect();
  return box.width * box.height > window.innerWidth * window.innerHeight * 0.35 && box.bottom > 0 && box.top < window.innerHeight;
});
/** Sound or a call is going, or something is typed: a full reload would stop it or lose it. A field only counts when
    people can see it (not in a closed dialog or a hidden part); color pickers always hold a value, so they never count. */
const TYPED = "textarea, input:not([type=search]):not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])";
export const wouldLoseSomething = () => [...document.querySelectorAll("audio, video")].some((media) => !media.paused || media.srcObject)
  || [...document.querySelectorAll(TYPED)].some((field) => field.value.trim() && visible(field) && !field.closest("dialog:not([open]), [hidden]"));
/** Something is open over the page (a menu, a sheet, a dialog). */
export const overlayOpen = () => Boolean(document.querySelector("dialog[open], .p1-sheet-backdrop, [data-p1-overlay]"));

const NO_PULL = "video, canvas, iframe, input, textarea, select, [contenteditable='true'], [data-no-pull], [data-p1-overlay], [role='dialog'], dialog, .leaflet-container, .maplibregl-map, .mapboxgl-map";

/** The page's main up/down scroller: the whole page, or a list that fills most of the screen (not one inside a menu). */
function mainScroller(node) {
  if (node === document.scrollingElement) return true;
  if (!(node instanceof HTMLElement) || node.closest("[data-p1-overlay], [role='dialog'], dialog")) return false;
  if (node.matches("[data-main-scroll]")) return true;
  return node.clientHeight >= window.innerHeight * 0.5 && node.clientWidth >= window.innerWidth * 0.8 && vertical(node);
}

/** 1. Slide-away top. header = the top element, or a function that finds it (pages that swap headers).
    skip() = true keeps the top in place (a call screen, a player). Returns { show(), destroy() }.
    "lift" = the whole page scrolls and the header is sticky (it moves up); "collapse" = the header sits above an inner
    list (it gives its height back). Work is done at most once per frame. */
export function slideAwayTop({ header, skip = () => false } = {}) {
  const find = typeof header === "function" ? header : () => header;
  let hidden = false, current = null, frame = 0, pending = null;
  const narrow = window.matchMedia(GESTURES.slideWidth);
  const last = new WeakMap();
  const set = (value, scroller) => {
    if (value === hidden) return;
    if (value) {
      const found = find();
      if (!found || !visible(found)) return;
      current = found;
      found.style.setProperty("--p1-header-height", `${found.offsetHeight}px`);
      found.dataset.p1TopSlide = scroller === document.scrollingElement ? "lift" : "collapse";
      found.setAttribute("data-p1-top-hidden", "");
    } else current?.removeAttribute("data-p1-top-hidden");
    hidden = value;
    document.documentElement.toggleAttribute("data-p1-top-hidden", value);
  };
  const update = () => {
    frame = 0;
    const node = pending; pending = null;
    if (!node) return;
    const y = node.scrollTop, before = last.get(node) ?? y, step = y - before;
    if (y < GESTURES.topZone) { set(false); last.set(node, y); return; }
    if (y + node.clientHeight >= node.scrollHeight - 4) return;   // the list grows when the top hides: ignore the bounce at the bottom
    if (Math.abs(step) <= GESTURES.stepPx) { if (!last.has(node)) last.set(node, y); return; }
    last.set(node, y);
    const roomy = node.scrollHeight - node.clientHeight > GESTURES.roomyPx;
    if (step < 0 || !roomy || !narrow.matches || swipeFeed(node) || skip()) set(false);
    else set(true, node);
  };
  const onScroll = (event) => {
    const node = event.target === document ? document.scrollingElement : event.target;
    if (!(node instanceof Element) || !mainScroller(node)) return;
    pending = node;
    if (!frame) frame = requestAnimationFrame(update);
  };
  const show = () => set(false);
  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  narrow.addEventListener?.("change", show);
  return {
    show,
    destroy() { document.removeEventListener("scroll", onScroll, { capture: true }); narrow.removeEventListener?.("change", show); cancelAnimationFrame(frame); set(false); },
  };
}

const PULL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** 2. Hard pull-down refresh. refresh() = the page's own reload of its data (may return a promise); without one the
    page reloads, unless sound is playing or something is typed (then nothing happens). blocked(target) = true stops a
    pull that starts there (the product's own no-go places). The scroll-blocking touchmove listener exists only while a
    pull is possible. Returns { destroy() }. */
export function pullRefresh({ refresh, blocked: own = () => false } = {}) {
  const marker = document.createElement("div");
  marker.className = "p1-pull"; marker.hidden = true; marker.setAttribute("aria-hidden", "true"); marker.innerHTML = PULL_ICON;
  const status = document.createElement("span");
  status.className = "p1-visually-hidden"; status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
  document.body.append(marker, status);
  // The page's pull replaces the browser's own: without this, a Chrome tab reloads the whole page wherever this pull is
  // blocked (Talk, live cameras, typing), losing calls and typed words (team #167 S21 walk).
  document.documentElement.setAttribute("data-p1-pull", "");
  let start = null, distance = 0, busy = false;
  const draw = (pull, refreshing) => {
    const shown = refreshing ? 64 : pull, armed = refreshing || pull >= GESTURES.pullToArm * GESTURES.damp;
    marker.hidden = shown <= 0;
    marker.style.setProperty("--p1-pull", `${shown}px`);
    marker.style.setProperty("--p1-turn", `${pull * 3}deg`);
    marker.toggleAttribute("data-armed", armed);
    marker.toggleAttribute("data-refreshing", refreshing);
    const words = refreshing ? "Refreshing" : pull ? (armed ? "Release to refresh" : "Pull harder to refresh") : "";
    if (status.textContent !== words) status.textContent = words;
  };
  const isBlocked = (target) => {
    if (!(target instanceof Element) || busy) return true;
    if (target.closest(NO_PULL) || bigPicture() || overlayOpen() || document.fullscreenElement) return true;
    if ((document.scrollingElement?.scrollTop || 0) > 0) return true;
    if (own(target)) return true;
    if (!refresh && wouldLoseSomething()) return true;   // a full reload would lose it: never arm a pull that cannot refresh
    for (let node = target; node && node !== document.body; node = node.parentElement) {
      if (swipeFeed(node)) return true;
      const touch = getComputedStyle(node).touchAction;   // drag, draw, pinch or sideways-swipe surfaces own their touches
      if (touch !== "auto" && touch !== "manipulation" && !touch.includes("pan-y")) return true;
      if (vertical(node) && node.scrollHeight > node.clientHeight + 1 && node.scrollTop > 0) return true;
    }
    return false;
  };
  const onMove = (event) => {
    if (!start || start.state === "off") return;
    const dx = event.touches[0].clientX - start.x, dy = event.touches[0].clientY - start.y;
    if (start.state === "pending") {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < GESTURES.startPx) return;
      start.state = dy > 0 && dy > Math.abs(dx) * 1.5 ? "pull" : "off";
      if (start.state === "off") { stopWatching(); return; }
    }
    if (event.cancelable) event.preventDefault();
    distance = Math.min(GESTURES.maxShow, Math.max(0, dy) * GESTURES.damp);
    draw(distance, false);
  };
  const stopWatching = () => document.removeEventListener("touchmove", onMove);
  const onStart = (event) => {
    start = null; stopWatching();
    if (event.touches.length !== 1 || isBlocked(event.target)) return;
    start = { x: event.touches[0].clientX, y: event.touches[0].clientY, state: "pending" };
    document.addEventListener("touchmove", onMove, { passive: false });
  };
  const onEnd = async () => {
    const armed = start?.state === "pull" && distance >= GESTURES.pullToArm * GESTURES.damp;
    start = null; distance = 0; stopWatching();
    draw(0, false);
    if (!armed) return;
    if (!refresh) { if (!wouldLoseSomething()) window.location.reload(); return; }
    busy = true; draw(0, true);
    try { await Promise.race([Promise.resolve().then(refresh), new Promise((resolve) => setTimeout(resolve, GESTURES.giveUpMs))]); }
    catch { /* the page shows its own error */ }
    busy = false; draw(0, false);
  };
  const cancel = () => { start = null; distance = 0; stopWatching(); if (!busy) draw(0, false); };
  document.addEventListener("touchstart", onStart, { passive: true });
  document.addEventListener("touchend", onEnd);
  document.addEventListener("touchcancel", cancel);
  return {
    destroy() {
      stopWatching();
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", cancel);
      marker.remove(); status.remove();
      document.documentElement.removeAttribute("data-p1-pull");
    },
  };
}

/** Is this screen narrow enough that ⋯ opens as a bottom sheet? */
export const sheetWanted = () => window.matchMedia(GESTURES.sheetWidth).matches;

/** 3. A bottom sheet closes when its grip (and title) is dragged down. panel = the sheet, grips = the elements to drag
    by, close() = how the product closes it. Returns a function that detaches. */
export function sheetDrag(panel, grips, close) {
  let drag = null;
  const down = (event) => { drag = { y: event.clientY, dy: 0 }; event.currentTarget.setPointerCapture?.(event.pointerId); panel.style.transition = "none"; };
  const move = (event) => {
    if (!drag) return;
    drag.dy = Math.max(0, event.clientY - drag.y);
    panel.style.transform = `translateY(${drag.dy}px)`;
  };
  const up = () => {
    const moved = drag?.dy || 0; drag = null;
    panel.style.transition = "";
    if (moved > GESTURES.sheetCloseDrag) close();
    panel.style.transform = "";   // after close, so a closing sheet never jumps back up first
  };
  const list = [...grips].filter(Boolean);
  for (const grip of list) {
    grip.addEventListener("pointerdown", down); grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up); grip.addEventListener("pointercancel", up);
  }
  return () => { for (const grip of list) { grip.removeEventListener("pointerdown", down); grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", up); grip.removeEventListener("pointercancel", up); } };
}
