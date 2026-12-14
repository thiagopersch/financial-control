'use client';

import dynamic from 'next/dynamic';
import Loading from './loading';

// Os gráficos (recharts) só são baixados quando esta tela abre.
const ForecastView = dynamic(() => import('./forecast-view'), {
  ssr: false,
  loading: () => <Loading />,
});

export default function ForecastPage() {
  return <ForecastView />;
}
