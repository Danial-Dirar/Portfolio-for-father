'use client';

/** Opens the browser's print window; "Save as PDF" is one of its printers. */
export function PrintButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      Print
    </button>
  );
}
