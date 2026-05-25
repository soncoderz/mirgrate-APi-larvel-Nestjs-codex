import { Injectable } from '@nestjs/common';

@Injectable()
export class DateHelperService {
  toDateRange(input: Record<string, unknown>) {
    return {
      startDate: String(input.startDate ?? input.fromDate ?? ''),
      endDate: String(input.endDate ?? input.toDate ?? ''),
    };
  }

  isSameMonth(startDate: string, endDate: string) {
    return startDate.slice(0, 7) === endDate.slice(0, 7);
  }
}
