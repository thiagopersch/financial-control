import { PAYMENT_METHOD_SORT } from '@/lib/constants/sortable-columns';
import { listOrderBy, parseSort } from '@/lib/utils/sort';
import type { Prisma } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/pagination';

export type PaymentMethodDTO = {
  id: string;
  name: string;
  color: string | null;
  isCreditCard: boolean;
  workspaceId: string;
  accountIds: string[];
  accounts: { id: string; name: string; color: string | null }[];
  createdAt: string;
  updatedAt: string;
};

export async function getPaymentMethods(): Promise<PaymentMethodDTO[]> {
  const session = await getSession();
  if (!session) return [];

  try {
    const paymentMethods = await prisma.paymentMethod.findMany({
      where: {
        workspaceId: session.user.workspaceId,
      },
      include: {
        accounts: {
          select: { id: true, name: true, color: true },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return paymentMethods.map((pm) => ({
      id: pm.id,
      name: pm.name,
      color: pm.color || '#6366f1',
      isCreditCard: pm.isCreditCard,
      workspaceId: pm.workspaceId,
      accountIds: pm.accounts.map((a) => a.id),
      accounts: pm.accounts,
      createdAt: pm.createdAt.toISOString(),
      updatedAt: pm.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return [];
  }
}

export type GetPaymentMethodsParams = {
  q?: string;
  sort?: string;
  isCreditCard?: string;
  page?: number;
  pageSize?: number;
};

export async function getPaymentMethodsPaginated(
  params: GetPaymentMethodsParams = {},
): Promise<{ paymentMethods: PaymentMethodDTO[]; totalCount: number }> {
  const session = await getSession();
  if (!session) return { paymentMethods: [], totalCount: 0 };

  const { q, isCreditCard, page = 1, pageSize = DEFAULT_PAGE_SIZE } = params;

  const where: any = {
    workspaceId: session.user.workspaceId,
  };

  if (isCreditCard === 'true') where.isCreditCard = true;
  else if (isCreditCard === 'false') where.isCreditCard = false;

  if (q) where.name = { contains: q.trim(), mode: 'insensitive' };

  try {
    const [paymentMethods, totalCount] = await Promise.all([
      prisma.paymentMethod.findMany({
        where,
        include: {
          accounts: {
            select: { id: true, name: true, color: true },
          },
        },
        orderBy: listOrderBy<Prisma.PaymentMethodOrderByWithRelationInput>(
          parseSort(params.sort, PAYMENT_METHOD_SORT),
          { name: 'asc' },
        ),
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.paymentMethod.count({ where }),
    ]);

    return {
      paymentMethods: paymentMethods.map((pm) => ({
        id: pm.id,
        name: pm.name,
        color: pm.color || '#6366f1',
        isCreditCard: pm.isCreditCard,
        workspaceId: pm.workspaceId,
        accountIds: pm.accounts.map((a) => a.id),
        accounts: pm.accounts,
        createdAt: pm.createdAt.toISOString(),
        updatedAt: pm.updatedAt.toISOString(),
      })),
      totalCount,
    };
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return { paymentMethods: [], totalCount: 0 };
  }
}

export async function getPaymentMethodById(id: string): Promise<PaymentMethodDTO | null> {
  const session = await getSession();
  if (!session) return null;

  try {
    const paymentMethod = await prisma.paymentMethod.findFirst({
      where: {
        id,
        workspaceId: session.user.workspaceId,
      },
      include: {
        accounts: {
          select: { id: true, name: true, color: true },
        },
      },
    });

    if (!paymentMethod) return null;

    return {
      id: paymentMethod.id,
      name: paymentMethod.name,
      color: paymentMethod.color,
      isCreditCard: paymentMethod.isCreditCard,
      workspaceId: paymentMethod.workspaceId,
      accountIds: paymentMethod.accounts.map((a) => a.id),
      accounts: paymentMethod.accounts,
      createdAt: paymentMethod.createdAt.toISOString(),
      updatedAt: paymentMethod.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error('Error fetching payment method:', error);
    return null;
  }
}
