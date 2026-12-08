'use client';

import { useState } from 'react';
import type { Cv } from '@/lib/cv';

const FILE_NAME = 'Md-Iquebal-Hossain-CV.pdf';

/**
 * Draws the CV as a PDF in the browser and saves it. The PDF library is
 * large, so it is only loaded when the button is pressed.
 */
export function DownloadCvButton({ cv, className }: { cv: Cv; className?: string }) {
  const [state, setState] = useState<'idle' | 'working' | 'failed'>('idle');

  const download = async () => {
    setState('working');
    try {
      const [{ pdf }, { CvDocument }] = await Promise.all([import('@react-pdf/renderer'), import('./CvDocument')]);
      const blob = await pdf(<CvDocument cv={cv} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = FILE_NAME;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setState('idle');
    } catch (error) {
      console.error(error);
      setState('failed');
    }
  };

  return (
    <>
      <button type="button" onClick={download} disabled={state === 'working'} aria-busy={state === 'working'} className={className}>
        {state === 'working' ? 'Preparing PDF…' : 'Download PDF'}
      </button>
      {state === 'failed' && (
        <p role="alert" className="basis-full text-[0.92rem] text-[#a4302a]">
          The PDF could not be made. Use Print and choose “Save as PDF” instead.
        </p>
      )}
    </>
  );
}
