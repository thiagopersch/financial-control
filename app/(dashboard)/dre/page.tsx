'use client';

import dynamic from 'next/dynamic';
import Loading from './loading';

// Os gráficos (recharts) só são baixados quando esta tela abre.
const DreView = dynamic(() => import('./dre-view'), { ssr: false, loading: () => <Loading /> });

export default function DrePage() {
  return <DreView />;
}
