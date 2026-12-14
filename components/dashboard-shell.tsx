'use client';

import { useShallow } from 'zustand/react/shallow';
import { ModeToggle } from '@/components/mode-toggle';
import { NotificationBell } from '@/components/notifications/notification-bell';
import { flatRoutes } from '@/components/sidebar/routes';
import { Sidebar } from '@/components/sidebar/sidebar';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { UserButton } from '@/components/user-button';
import { useSidebar } from '@/hooks/use-sidebar';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  // Seletor com shallow: só re-renderiza quando um destes campos muda.
  const { isCollapsed, isOpen, onOpen, onClose, toggle } = useSidebar(
    useShallow((s) => ({
      isCollapsed: s.isCollapsed,
      isOpen: s.isOpen,
      onOpen: s.onOpen,
      onClose: s.onClose,
      toggle: s.toggle,
    })),
  );
  const pathname = usePathname();
  const route = flatRoutes.find((route) => route.href === pathname);
  const title = route?.label.toUpperCase();

  return (
    <div className="relative h-full">
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent side="left" className="p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu de Navegação</SheetTitle>
          </SheetHeader>
          <Sidebar isMobile />
        </SheetContent>
      </Sheet>

      <main className={cn('flex min-h-screen flex-col', isCollapsed ? 'md:pl-[72px]' : 'md:pl-72')}>
        <header className="bg-background text-foreground sticky top-0 z-50 flex h-16 items-center justify-between border-b px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-x-2">
            <Button onClick={onOpen} variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button onClick={toggle} variant="ghost" size="icon" className="hidden md:flex">
                    {isCollapsed ? (
                      <ChevronRight className="h-5 w-5" />
                    ) : (
                      <ChevronLeft className="h-5 w-5" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {isCollapsed ? 'Expandir menu' : 'Recolher menu'}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <span className="text-muted-foreground truncate px-1 text-lg font-bold md:px-4">
              {title}
            </span>
          </div>
          <div className="flex-1" />
          <div className="flex shrink-0 items-center gap-x-2 sm:gap-x-4">
            <NotificationBell />
            <ModeToggle />
            <UserButton />
          </div>
        </header>
        <div className="bg-background text-foreground flex-1 px-4 py-8 md:px-10">{children}</div>
      </main>
    </div>
  );
}
