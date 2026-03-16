import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import dayjs from 'dayjs';

import { listReportAll } from '#/api/beehive/reportDesign';
import { renderDict } from '#/utils/render';
import { getSsIdFromPath } from '#/utils/ssid';

async function getReportOptions() {
  const data = await listReportAll({ ssId: getSsIdFromPath() });
  const list = Array.isArray(data) ? data : [];

  return list.map((item) => ({
    label: `${item.reportName}(${item.reportId})`,
    value: item.reportId,
  }));
}

function formatCodeName(code?: string, name?: string) {
  if (code && name) {
    return `${name}[${code}]`;
  }
  return code || name || '-';
}

function renderYesNo(value?: string) {
  return value ? renderDict(value, 'beehive_using_flag') : '-';
}

function renderSystemFlag(value?: string) {
  return value ? renderDict(value, 'beehive_system_flag') : '-';
}

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'ApiSelect',
    fieldName: 'reportId',
    label: '报表',
    componentProps: {
      api: getReportOptions,
      getPopupContainer,
      placeholder: '请选择报表',
      showSearch: true,
      allowClear: true,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'caliberDate',
    label: '口径日期',
    defaultValue: dayjs().format('YYYY-MM-DD'),
    componentProps: {
      placeholder: '请选择口径日期',
      valueFormat: 'YYYY-MM-DD',
      format: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'seq', title: '序号', width: 60, align: 'center', fixed: 'left' },
  {
    field: 'reportId',
    title: '报表编号',
    minWidth: 130,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'reportName',
    title: '报表名称',
    minWidth: 180,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'caliberId',
    title: '口径编号',
    minWidth: 140,
    showOverflow: true,
  },
  {
    field: 'rowId',
    title: '行',
    minWidth: 180,
    showOverflow: true,
    slots: {
      default: ({ row }) => formatCodeName(row.rowId, row.rowName),
    },
  },
  {
    field: 'colId',
    title: '列',
    minWidth: 180,
    showOverflow: true,
    slots: {
      default: ({ row }) => formatCodeName(row.colId, row.colName),
    },
  },
  {
    field: 'groupId',
    title: '组号',
    width: 90,
    align: 'center',
  },
  {
    field: 'infoValue',
    title: '类型描述',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'content',
    title: '公式内容',
    minWidth: 280,
    showOverflow: 'tooltip',
  },
  {
    field: 'contentDesc',
    title: '公式描述',
    minWidth: 240,
    showOverflow: 'tooltip',
  },
  {
    field: 'systemFlag',
    title: '制度公式',
    width: 110,
    align: 'center',
    slots: {
      default: ({ row }) => renderSystemFlag(row.systemFlag),
    },
  },
  {
    field: 'enabled',
    title: '启用',
    width: 90,
    align: 'center',
    slots: {
      default: ({ row }) => renderYesNo(row.enabled),
    },
  },
  {
    field: 'needMemo',
    title: '需备注',
    width: 90,
    align: 'center',
    slots: {
      default: ({ row }) => renderYesNo(row.needMemo),
    },
  },
];
