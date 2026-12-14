import { RULE_SORT } from '@/lib/constants/sortable-columns';
import { listOrderBy, parseSort } from '@/lib/utils/sort';
import type { Prisma } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/pagination';
import { parseMultiParam, toInFilter } from '@/lib/utils/filter-params';

export type GetRulesParams = {
  q?: string;
  sort?: string;
  category?: string;
  page?: number;
  pageSize?: number;
};

export async function getRulesPaginated(params: GetRulesParams = {}) {
  const session = await getSession();
  if (!session) return { rules: [], totalCount: 0 };

  const { q, category, page = 1, pageSize = DEFAULT_PAGE_SIZE } = params;

  const where: any = {
    workspaceId: session.user.workspaceId,
  };

  where.categoryId = toInFilter(parseMultiParam(category));

  if (q) {
    const query = q.trim();
    where.keyword = { contains: query, mode: 'insensitive' };
  }

  const [rules, totalCount] = await Promise.all([
    prisma.categorizationRule.findMany({
      where,
      orderBy: listOrderBy<Prisma.CategorizationRuleOrderByWithRelationInput>(
        parseSort(params.sort, RULE_SORT),
        { createdAt: 'desc' },
        { categoryId: (direction) => ({ category: { name: direction } }) },
      ),
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.categorizationRule.count({ where }),
  ]);

  return { rules, totalCount };
}
