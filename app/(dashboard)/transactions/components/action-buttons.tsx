'use client';

import { Button } from '@/components/ui/button';
import { ArrowRightLeft, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function ActionButtons({ onTransfer }: { onTransfer: () => void }) {
  const router = useRouter();

  return (
    <>
      <Button type="button" variant="outline" onClick={onTransfer}>
        <ArrowRightLeft />
        Transferir
      </Button>
      <Button type="button" onClick={() => router.push('/transactions/new')}>
        <Plus />
        Nova Transação
      </Button>
    </>
  );
}
