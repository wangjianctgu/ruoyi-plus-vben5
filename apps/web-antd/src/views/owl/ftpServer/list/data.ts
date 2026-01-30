import type { VxeGridProps } from '#/adapter/vxe-table';

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: 'FTP编号',
    field: 'ftpServerId',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: 'FTP说明',
    field: 'ftpServerDesc',
    width: 220,
    showOverflow: 'tooltip',
  },
  {
    title: '主机地址',
    field: 'hostIp',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '端口号',
    field: 'hostPort',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: 'FTP类型',
    field: 'ftpType',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: 'FTP路径',
    field: 'ftpDir',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: '用户名',
    field: 'ftpUser',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '密码',
    field: 'ftpPwd',
    width: 120,
    showOverflow: 'tooltip',
    slots: { default: 'ftpPwd' },
  },
  {
    title: '备注',
    field: 'remark',
    width: 220,
    showOverflow: 'tooltip',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 150,
  },
];