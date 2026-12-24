import { editorialSection, editorialUrl, type EditorialSection, type EditorRole } from "./editorial-navigation-model";
type NavigationEvent = Event & { navigationType?: string; destination?: { url: string } };
type PanelWindow = Pick<Window, "location" | "history" | "addEventListener" | "removeEventListener"> & { navigation?: EventTarget };
const positionKey = "churchEditorialPosition";
function position(state: unknown): number | null {
  const value = state && typeof state === "object" ? (state as Record<string, unknown>)[positionKey] : null;
  return Number.isSafeInteger(value) ? value as number : null;
}
export function editorialHistoryEntry(state: unknown) {
  // Copying router-owned markers makes Next.js skip native-history URL synchronization.
  return { [positionKey]: (position(state) ?? 0) + 1 };
}
export function installEditorialHistory(target: PanelWindow, section: EditorialSection, role: EditorRole, allowLeave: () => boolean, onLeave: (next: EditorialSection | null) => void) {
  const panelPath = target.location.pathname;
  let approvedTraversal = "";
  const currentPosition = position(target.history.state) ?? 0;
  const currentState = { [positionKey]: currentPosition };
  const currentUrl = editorialUrl(target.location.href, section);
  target.history.replaceState(currentState, "", currentUrl);
  const navigate = (event: Event) => {
    const traversal = event as NavigationEvent;
    if (traversal.navigationType !== "traverse" || !traversal.destination || !event.cancelable) return;
    const destination = new URL(traversal.destination.url);
    if (destination.origin === target.location.origin && destination.pathname === panelPath && editorialSection(destination.search, role) === section) return;
    if (!allowLeave()) event.preventDefault();
    else approvedTraversal = destination.href;
  };
  const back = (event: Event) => {
    const outside = target.location.pathname !== panelPath;
    const next = editorialSection(target.location.search, role);
    if (!outside && next === section) return;
    if (approvedTraversal !== target.location.href && !allowLeave()) {
      // Restore tracked Back/Forward jumps; unknown legacy entries need a new entry.
      event.stopImmediatePropagation();
      const destinationPosition = position(target.history.state);
      if (destinationPosition !== null && destinationPosition !== currentPosition) target.history.go(currentPosition - destinationPosition);
      else target.history.pushState(currentState, "", currentUrl);
      return;
    }
    approvedTraversal = ""; onLeave(outside ? null : next);
  };
  target.navigation?.addEventListener("navigate", navigate, { capture: true });
  target.addEventListener("popstate", back, { capture: true });
  return () => { target.navigation?.removeEventListener("navigate", navigate, { capture: true }); target.removeEventListener("popstate", back, { capture: true }); };
}
