'use client';

import dynamic from 'next/dynamic';
import Loading from './loading';

// Os gráficos (recharts) só são baixados quando esta tela abre.
const CashFlowView = dynamic(() => import('./cash-flow-view'), {
  ssr: false,
  loading: () => <Loading />,
});

export default function CashFlowPage() {
  return <CashFlowView />;
}
