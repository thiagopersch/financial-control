'use client';

import dynamic from 'next/dynamic';
import Loading from './loading';

// Os gráficos (recharts) só são baixados quando esta tela abre.
const ReportsView = dynamic(() => import('./reports-view'), {
  ssr: false,
  loading: () => <Loading />,
});

export default function ReportsPage() {
  return <ReportsView />;
}
