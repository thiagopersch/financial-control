'use client';

import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';

/** Editor com rich text e arrastar-e-soltar: baixado só nas telas de template. */
export const TemplateBuilder = dynamic(
  () => import('./template-builder').then((module) => module.TemplateBuilder),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-[60vh] w-full rounded-xl" />
      </div>
    ),
  },
);
