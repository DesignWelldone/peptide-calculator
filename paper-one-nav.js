/* Paper One menu position v1.2.0 - GENERATED copy of DesignWelldone/paper-one nav.js. Edit the kit, not this file. */
// Paper One menu position (team #185, built once for every product in team #194). STYLE.md section 2:
// ⋮ > Appearance > Menu position: Auto, Bottom, Side, saved per device like the theme. Nothing picked: the fallback a product passes (Home: Auto; the others move to Auto one by one, #486).
//   Side  = the product's own bar buttons down the left edge (a rail), icons only when the rail is narrow.
//   Auto  = side on every screen held sideways and on computers, bottom on upright phones and tablets.
//   A picked Side counts on every screen, an upright phone too (owner, Dec 27; team #486).
// The page shows the rail by html[data-nav="side"]; the rail look is in nav.css (.p1-navbar). Each product keeps its own
// bar markup and its own key (saved name: never rename a product's key once it ships).
export const NAV = {
  choices: [["auto", "Auto"], ["bottom", "Bottom"], ["side", "Side"]],
  fallback: "bottom",
  // Auto picks side here: a screen held sideways, and computers. Not a plain "landscape": the keyboard makes an upright
  // phone or tablet wider than it is tall for a moment, and the menu must not jump then (owner, Dec 27; team #486).
  wide: "(min-width:480px) and (min-aspect-ratio:5/4)",
};

const mq = (q) => { try { return window.matchMedia(q); } catch (e) { return { matches: false }; } };

/** The saved choice ("auto" | "bottom" | "side"); anything else counts as the product's fallback. */
export function navChoice(key, fallback = NAV.fallback) {
  try { const n = localStorage.getItem(key); if (n === "auto" || n === "bottom" || n === "side") return n; } catch (e) {}
  return fallback;
}

/** Whether a choice shows the rail on this screen right now. */
export const navIsSide = (choice) => choice === "side" || (choice === "auto" && mq(NAV.wide).matches);

// The first-paint script (a plain inline script in each page's <head>, so the page never jumps from bottom to side) is
// paper-one-nav-boot.js, made by build.py from NAV above: P1NavBoot(key, fallback) sets html[data-nav="side"].

/** Keeps html[data-nav] right while the page is open: after a pick, a turn of the phone, a window resize across the
 *  Auto line, or a pick in another tab. A switch changes the page width with no window resize, so it sends one
 *  (camera walls, Float and full-bleed headers measure on resize) and a "p1-navchange" event with {side, choice}.
 *  fallback may be a function (asked at each check) when a site keeps one key but its pages differ in default.
 *  Returns {choice(), set(choice), side(), update()}. */
export function startNav({ key, fallback = NAV.fallback, onChange } = {}) {
  const root = document.documentElement;
  const fb = () => (typeof fallback === "function" ? fallback() : fallback);   // a function when the default differs per page
  const apply = (quiet) => {
    const was = root.dataset.nav === "side", side = navIsSide(navChoice(key, fb()));
    if (side) root.dataset.nav = "side"; else delete root.dataset.nav;
    if (was !== side && !quiet) {
      window.dispatchEvent(new Event("resize"));
      window.dispatchEvent(new CustomEvent("p1-navchange", { detail: { side, choice: navChoice(key, fb()) } }));
      onChange?.(side);
    }
    return side;
  };
  apply(true);
  const again = () => apply(false);
  for (const q of [NAV.wide]) { const m = mq(q); try { m.addEventListener("change", again); } catch (e) { try { m.addListener(again); } catch (e2) {} } }
  window.addEventListener("storage", (e) => { if (e.key === key || e.key === null) again(); });
  return {
    choice: () => navChoice(key, fb()),
    set(choice) { try { localStorage.setItem(key, choice); } catch (e) {} return again(); },
    update: (quiet = true) => apply(quiet),   // check again, e.g. after the page learned its default (quiet: no resize event)
    side: () => root.dataset.nav === "side",
  };
}

/** The Appearance row: a "Menu position" title and three choices as radio buttons, in the product's own segmented look
 *  (give its class names). Returns {row, refresh}. Plain DOM; React products render the same three choices themselves
 *  and call nav.set(). */
export function navRow(nav, { label = "Menu position", rowClass = "", groupClass = "", titleTag = "p" } = {}) {
  const row = document.createElement("div"); if (rowClass) row.className = rowClass;
  const title = document.createElement(titleTag); title.textContent = label;
  const group = document.createElement("div"); if (groupClass) group.className = groupClass;
  group.setAttribute("role", "radiogroup"); group.setAttribute("aria-label", label);
  const buttons = NAV.choices.map(([value, text]) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.nav = value; b.textContent = text;
    b.addEventListener("click", (e) => { e.stopPropagation(); nav.set(value); refresh(); });
    group.append(b); return b;
  });
  const refresh = () => { const now = nav.choice(); for (const b of buttons) b.setAttribute("aria-checked", String(b.dataset.nav === now)); };
  refresh(); row.append(title, group);
  return { row, refresh };
}
