import { Injectable } from '@nestjs/common';

@Injectable()
export class QueryHelperService {
  toPagination(input: Record<string, unknown>) {
    const page = Number(input.page ?? input.currentPage ?? 1);
    const limit = Number(input.limit ?? input.pageSize ?? 20);

    return {
      page: Number.isFinite(page) && page > 0 ? page : 1,
      limit: Number.isFinite(limit) && limit > 0 ? limit : 20,
      offset:
        ((Number.isFinite(page) && page > 0 ? page : 1) - 1) *
        (Number.isFinite(limit) && limit > 0 ? limit : 20),
    };
  }

  like(value: string) {
    return `%${value.replace(/[%_]/g, '\\$&')}%`;
  }
}
