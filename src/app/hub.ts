/**
 * Word Quest also runs inside the Tater Tot Academy hub, a single Home Screen
 * web app for the kids' iPad, at https://<mac>.ts.net:8453/word-quest/. There
 * the hub has no browser back button, so the home screen links back to it, and
 * "Add to home screen" is hidden (the hub is the one icon on the iPad).
 */
export const HUB_PATH = '/word-quest/';

export function inHub(pathname = window.location.pathname): boolean {
  return pathname.startsWith(HUB_PATH);
}
