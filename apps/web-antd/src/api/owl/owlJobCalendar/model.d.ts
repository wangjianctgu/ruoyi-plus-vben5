import type { PageQuery, PageResult } from '#/api/common';

export interface OwlJobCalendar {
  logicId?: number;
  jobId?: string;
  runFreq?: string;
  dayOffset?: number;
  timeOffset?: string;
  autoRegFlag?: string;
  calendarFlag?: string;
  dataDate?: string;
  runStatus?: string;
  isRun?: string;
  planBeginTime?: string;
  beginTime?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export type OwlJobCalendarPageParams = PageQuery & {
  jobId?: string;
  runFreq?: string;
  dayOffset?: number;
  timeOffset?: string;
  autoRegFlag?: string;
  calendarFlag?: string;
  dataDate?: string;
  runStatus?: string;
  isRun?: string;
  planBeginTime?: string;
  beginTime?: string;
};