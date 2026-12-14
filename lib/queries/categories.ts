import { CATEGORY_SORT } from '@/lib/constants/sortable-columns';
import { listOrderBy, parseSort } from '@/lib/utils/sort';
import type { Prisma } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { TransactionType } from '@prisma/client';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/pagination';
import { parseMultiParam, toInFilter } from '@/lib/utils/filter-params';

export type CategoryDTO = {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string | null;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
};

export async function getCategories(): Promise<CategoryDTO[]> {
  const session = await getSession();
  if (!session) return [];

  try {
    const categories = await prisma.category.findMany({
      where: {
        workspaceId: session.user.workspaceId,
      },
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    });

    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
      workspaceId: category.workspaceId,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export type GetCategoriesParams = {
  q?: string;
  sort?: string;
  type?: string;
  color?: string;
  page?: number;
  pageSize?: number;
};

export async function getCategoriesPaginated(
  params: GetCategoriesParams = {},
): Promise<{ categories: CategoryDTO[]; totalCount: number }> {
  const session = await getSession();
  if (!session) return { categories: [], totalCount: 0 };

  const { q, type, color, page = 1, pageSize = DEFAULT_PAGE_SIZE } = params;

  const where: any = {
    workspaceId: session.user.workspaceId,
  };

  const types = parseMultiParam(type).filter((value): value is TransactionType =>
    Object.values(TransactionType).includes(value as TransactionType),
  );
  where.type = toInFilter(types);
  where.color = toInFilter(parseMultiParam(color));
  if (q) where.name = { contains: q.trim(), mode: 'insensitive' };

  try {
    const [categories, totalCount] = await Promise.all([
      prisma.category.findMany({
        where,
        orderBy: listOrderBy<Prisma.CategoryOrderByWithRelationInput>(
          parseSort(params.sort, CATEGORY_SORT),
          [{ type: 'asc' }, { name: 'asc' }],
        ),
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.category.count({ where }),
    ]);

    return {
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        type: category.type,
        color: category.color,
        icon: category.icon,
        workspaceId: category.workspaceId,
        createdAt: category.createdAt.toISOString(),
        updatedAt: category.updatedAt.toISOString(),
      })),
      totalCount,
    };
  } catch (error) {
    console.error('Error fetching categories:', error);
    return { categories: [], totalCount: 0 };
  }
}

export async function getDistinctCategoryColors(): Promise<string[]> {
  const session = await getSession();
  if (!session) return [];

  try {
    const categories = await prisma.category.findMany({
      where: {
        workspaceId: session.user.workspaceId,
      },
      select: { color: true },
      distinct: ['color'],
      orderBy: { color: 'asc' },
    });

    return categories.map((category) => category.color);
  } catch (error) {
    console.error('Error fetching distinct category colors:', error);
    return [];
  }
}

export async function getCategoryById(id: string): Promise<CategoryDTO | null> {
  const session = await getSession();
  if (!session) return null;

  try {
    const category = await prisma.category.findFirst({
      where: {
        id,
        workspaceId: session.user.workspaceId,
      },
    });

    if (!category) return null;

    return {
      id: category.id,
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
      workspaceId: category.workspaceId,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error('Error fetching category:', error);
    return null;
  }
}
