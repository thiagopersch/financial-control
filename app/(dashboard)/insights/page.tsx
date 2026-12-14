'use client';

import dynamic from 'next/dynamic';
import Loading from './loading';

// Os gráficos (recharts) só são baixados quando esta tela abre.
const InsightsView = dynamic(() => import('./insights-view'), {
  ssr: false,
  loading: () => <Loading />,
});

export default function InsightsPage() {
  return <InsightsView />;
}
