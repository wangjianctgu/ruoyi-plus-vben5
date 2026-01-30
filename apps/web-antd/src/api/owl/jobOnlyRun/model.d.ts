export interface JobOnlyRun {
  jobId?: string;
  jobName?: string;
  runFreq?: string;
  dayOffset?: number;
  timeOffset?: string;
  autoRegFlag?: string;
  calendarId?: string;
  calendarFlag?: string;
  serverNode?: string;
  qrtzId?: string;
}