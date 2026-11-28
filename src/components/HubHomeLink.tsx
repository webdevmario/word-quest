import { House } from 'lucide-react';

import { inHub } from '@/app/hub';

/** "Home" back to the Tater Tot Academy hub; only shown inside the hub. */
export function HubHomeLink() {
  if (!inHub()) {
    return null;
  }
  return (
    <a
      href="/"
      className="fixed top-[max(1rem,env(safe-area-inset-top))] left-[max(1rem,env(safe-area-inset-left))] z-40 flex items-center gap-2 rounded-full bg-black/25 px-4 py-2 text-base font-semibold text-parchment-100 ring-1 ring-parchment-300/30 backdrop-blur hover:bg-black/35"
    >
      <House className="size-5" aria-hidden /> Home
    </a>
  );
}
