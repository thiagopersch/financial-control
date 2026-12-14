'use client';

import { ListPageHeader } from '@/components/ui/list-page-header';
import { Plus } from 'lucide-react';
import { ActionsDataTable } from '@/components/ui/actions-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { Switch } from '@/components/ui/switch';
import { toggleUserActive } from '@/lib/actions/users';
import { hasPermission } from '@/lib/permissions/has-permission';
import { showError, showSuccess } from '@/lib/utils/toast';
import type { PermissionProfile, Profile, User } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { KeyRound, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DeleteUserModal } from './delete-user-modal';
import { ResetPasswordModal } from './reset-password-modal';
import { UserModal } from './user-modal';

type UserWithPermissionProfile = Omit<User, 'password'> & {
  permissionProfile: PermissionProfile | null;
  profile: Profile | null;
};

interface UserListProps {
  users: UserWithPermissionProfile[];
  currentUserId: string;
}

export function UserList({ users, currentUserId }: UserListProps) {
  const { data: session } = useSession();
  const permissions = session?.user?.permissions;
  const canCreate = hasPermission(permissions, 'users', 'CREATE');
  const canUpdate = hasPermission(permissions, 'users', 'UPDATE');
  const canDelete = hasPermission(permissions, 'users', 'DELETE');

  const [editingUser, setEditingUser] = useState<UserWithPermissionProfile | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [resettingUser, setResettingUser] = useState<UserWithPermissionProfile | null>(null);
  const router = useRouter();

  const handleToggleActive = async (user: UserWithPermissionProfile, isActive: boolean) => {
    setTogglingId(user.id);
    try {
      const result = await toggleUserActive(user.id, isActive);
      if (result.success) {
        showSuccess(isActive ? 'Usuário ativado.' : 'Usuário desativado.');
        router.refresh();
      } else {
        showError(result.error || 'Erro ao atualizar usuário.');
      }
    } catch {
      showError('Erro inesperado ao atualizar usuário.');
    } finally {
      setTogglingId(null);
    }
  };

  const searchParams = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    return params;
  }, [search]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;
    return users.filter(
      (user) =>
        (user.name || '').toLowerCase().includes(term) || user.email.toLowerCase().includes(term),
    );
  }, [users, search]);

  const initialColumns: ColumnDef<UserWithPermissionProfile>[] = [
    {
      accessorKey: 'name',
      header: 'Usuário',
      cell: ({ row }) => {
        const user = row.original;
        const isSelf = user.id === currentUserId;
        return (
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 rounded-full p-2">
              <UserIcon className="text-primary h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold">{user.name || '—'}</span>
              {isSelf && <span className="text-muted-foreground ml-2 text-xs">(você)</span>}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      header: 'E-mail',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">{row.original.email}</span>
      ),
    },
    {
      id: 'permissionProfile',
      accessorFn: (user) => user.permissionProfile?.name,
      header: 'Perfil de Permissão',
      cell: ({ row }) => {
        const profile = row.original.permissionProfile;
        if (!profile) {
          return <span className="text-muted-foreground text-sm">—</span>;
        }
        return (
          <Badge variant="default" className="gap-1">
            {profile.isSystem && <ShieldCheck className="h-3 w-3" />}
            {profile.name}
          </Badge>
        );
      },
    },
    {
      id: 'isActive',
      accessorFn: (user) => (user.isActive ? 'Ativo' : 'Inativo'),
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        const isSelf = user.id === currentUserId;
        return (
          <div className="flex items-center gap-2">
            {canUpdate && (
              <Switch
                checked={user.isActive}
                disabled={togglingId === user.id || (isSelf && user.isActive)}
                onCheckedChange={(checked) => handleToggleActive(user, checked)}
                aria-label={user.isActive ? 'Desativar usuário' : 'Ativar usuário'}
              />
            )}
            <Badge variant={user.isActive ? 'paid' : 'neutral'}>
              {user.isActive ? 'Ativo' : 'Inativo'}
            </Badge>
            {user.mustChangePassword && (
              <Badge variant="pending" className="gap-1">
                <KeyRound className="h-3 w-3" /> Redefinição pendente
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Membro desde',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {format(new Date(row.original.createdAt), "dd 'de' MMM, yyyy", { locale: ptBR })}
        </span>
      ),
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Ações</div>,
      cell: ({ row }) => {
        const user = row.original;
        const isSelf = user.id === currentUserId;
        return (
          <ActionsDataTable
            row={row}
            onEdit={() => setEditingUser(user)}
            onDelete={() => setDeletingId(user.id)}
            disabledDelete={isSelf}
            extraActions={
              canUpdate && !isSelf
                ? [
                    {
                      label: 'Gerar senha temporária',
                      icon: KeyRound,
                      onSelect: () => setResettingUser(user),
                    },
                  ]
                : undefined
            }
          />
        );
      },
    },
  ];

  const columns = initialColumns.filter((col) => col.id !== 'actions' || canUpdate || canDelete);

  return (
    <div className="flex flex-col gap-4">
      <ListPageHeader title="Usuários" description="Gerencie os acessos e permissões do sistema." />

      <DataTable
        columns={columns}
        data={filteredUsers}
        emptyMessage="Nenhum usuário encontrado."
        search={{ searchParams, onSearch: setSearch }}
        getRowTone={(user) =>
          !user.isActive ? 'muted' : user.id === currentUserId ? 'selected' : undefined
        }
        toolbarActions={
          canCreate ? (
            <Button type="button" onClick={() => setIsCreateOpen(true)}>
              <Plus />
              Novo Usuário
            </Button>
          ) : undefined
        }
      />

      <UserModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <UserModal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        initialData={editingUser}
      />
      <ResetPasswordModal user={resettingUser} onClose={() => setResettingUser(null)} />
      <DeleteUserModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        id={deletingId || ''}
      />
    </div>
  );
}
