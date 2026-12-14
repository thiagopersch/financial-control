'use client';

import dynamic from 'next/dynamic';
import Loading from './loading';

// Os gráficos (recharts) só são baixados quando esta tela abre.
const ComparisonsView = dynamic(() => import('./comparisons-view'), {
  ssr: false,
  loading: () => <Loading />,
});

export default function ComparisonsPage() {
  return <ComparisonsView />;
}
