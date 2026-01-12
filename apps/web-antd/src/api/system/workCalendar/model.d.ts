export interface SysWorkCalendar {
  swcId?: number;
  calendarId: string;
  calendarName: string;
  baseType: string;
  startYear: string;
  endYear: string;
  sort?: number;
  ssId: string;
  remark?: string;
  createBy?: number;
  createByName?: string;
  createTime?: string;
  updateBy?: number;
  updateTime?: string;
}
