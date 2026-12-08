/* Shared class names for the admin, built on the site's tokens (globals.css). */

export const input =
  'block w-full rounded-lg border border-[#c5d0cb] bg-white px-3.5 py-2.5 text-[1.05rem] leading-snug text-text placeholder:text-[#8a96a3] hover:border-[#9fb0a9] focus-visible:border-accent';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

/** Main action on a page: Save, Upload, Sign in. */
export const primaryButton = `${base} bg-accent text-white hover:bg-[#08583e]`;

/** Everything else that is a button with a border: Add, Cancel. */
export const button = `${base} border border-[#c5d0cb] bg-white text-text hover:border-text hover:bg-surface-2`;

/** Small tool buttons on list items: Move up, Move down, Remove. */
export const quietButton =
  'inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-[0.92rem] font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text disabled:pointer-events-none disabled:opacity-35';

export const dangerButton = `${base} bg-[#b42318] text-white hover:bg-[#912018]`;
