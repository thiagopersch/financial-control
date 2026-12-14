import { SUPPLIER_SORT } from '@/lib/constants/sortable-columns';
import { listOrderBy, parseSort } from '@/lib/utils/sort';
import type { Prisma } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { type SupplierPersonType } from '@prisma/client';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/pagination';

export type SupplierDTO = {
  id: string;
  name: string;
  document: string | null;
  contact: string | null;
  address: string | null;
  personType: SupplierPersonType;
  isActive: boolean;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
};

function toDTO(supplier: {
  id: string;
  name: string;
  document: string | null;
  contact: string | null;
  address: string | null;
  personType: SupplierPersonType;
  isActive: boolean;
  workspaceId: string;
  createdAt: Date;
  updatedAt: Date;
}): SupplierDTO {
  return {
    id: supplier.id,
    name: supplier.name,
    document: supplier.document,
    contact: supplier.contact,
    address: supplier.address,
    personType: supplier.personType,
    isActive: supplier.isActive,
    workspaceId: supplier.workspaceId,
    createdAt: supplier.createdAt.toISOString(),
    updatedAt: supplier.updatedAt.toISOString(),
  };
}

export async function getSuppliers(): Promise<SupplierDTO[]> {
  const session = await getSession();
  if (!session) return [];

  try {
    const suppliers = await prisma.supplier.findMany({
      where: {
        workspaceId: session.user.workspaceId,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return suppliers.map(toDTO);
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    return [];
  }
}

export type GetSuppliersParams = {
  q?: string;
  sort?: string;
  personType?: string;
  isActive?: string;
  page?: number;
  pageSize?: number;
};

export async function getSuppliersPaginated(
  params: GetSuppliersParams = {},
): Promise<{ suppliers: SupplierDTO[]; totalCount: number }> {
  const session = await getSession();
  if (!session) return { suppliers: [], totalCount: 0 };

  const { q, personType, isActive, page = 1, pageSize = DEFAULT_PAGE_SIZE } = params;

  const where: any = {
    workspaceId: session.user.workspaceId,
  };

  if (personType) where.personType = personType as SupplierPersonType;
  if (isActive === 'true') where.isActive = true;
  if (isActive === 'false') where.isActive = false;
  if (q) {
    const query = q.trim();
    where.OR = [
      { name: { contains: query, mode: 'insensitive' } },
      { document: { contains: query, mode: 'insensitive' } },
    ];
  }

  try {
    const [suppliers, totalCount] = await Promise.all([
      prisma.supplier.findMany({
        where,
        orderBy: listOrderBy<Prisma.SupplierOrderByWithRelationInput>(
          parseSort(params.sort, SUPPLIER_SORT),
          { name: 'asc' },
        ),
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.supplier.count({ where }),
    ]);

    return {
      suppliers: suppliers.map(toDTO),
      totalCount,
    };
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    return { suppliers: [], totalCount: 0 };
  }
}

export async function getSupplierById(id: string): Promise<SupplierDTO | null> {
  const session = await getSession();
  if (!session) return null;

  try {
    const supplier = await prisma.supplier.findFirst({
      where: {
        id,
        workspaceId: session.user.workspaceId,
      },
    });

    if (!supplier) return null;

    return toDTO(supplier);
  } catch (error) {
    console.error('Error fetching supplier:', error);
    return null;
  }
}
