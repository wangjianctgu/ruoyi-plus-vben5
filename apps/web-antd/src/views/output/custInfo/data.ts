import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getDictOptions } from '#/utils/dict';
import { DictEnum } from '@vben/constants';
import { renderDict } from '#/utils/render';
import { getPopupContainer } from '@vben/utils';
import { useVbenForm, z } from '#/adapter/form';
/**
 * 查询表单配置
 */
export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'fkzh',
    label: '购方付款账号',
  },
  {
    component: 'Input',
    fieldName: 'fkmc',
    label: '购方付款名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购方识别号',
  },
  {
    component: 'Select',
    fieldName: 'khlx',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_KHLX),
    },
    label: '购方客户类型',
  },
  {
    component: 'Select',
    fieldName: 'verifyStatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS),
    },
    label: '校验状态',
  },
  {
    component: 'Select',
    fieldName: 'datastatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1),
    },
    label: '数据状态',
  },
  {
    component: 'Select',
    fieldName: 'dataSource',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE),
    },
    label: '数据来源',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'verifyStatus',
    title: '校验状态',
    slots: {
      default: ({ row }) => {
        return renderDict(row.verifyStatus, DictEnum.OUTPUT_VERIFY_STATUS);
      },
    },
    minWidth: 100,
  },
  {
    field: 'datastatus',
    title: '数据状态',
    slots: {
      default: ({ row }) => {
        return renderDict(row.datastatus, DictEnum.OUTPUT_DATASTATUS1);
      },
    },
    minWidth: 150,
  },

  {
    field: 'fkzh',
    title: '购方付款账号',
    fixed: 'left',
    minWidth: 120,
  },
  {
    field: 'fkmc',
    title: '购方付款名称',
    fixed: 'left',
    minWidth: 120,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    fixed: 'left',
    minWidth: 150,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方识别号',
    fixed: 'left',
    minWidth: 180,
  },
  {
    field: 'khlx',
    title: '客户类型',
    slots: {
      default: ({ row }) => {
        return renderDict(row.khlx, DictEnum.OUTPUT_KHLX);
      },
    },
    minWidth: 100,
  },
  {
    field: 'gmfdzdh',
    title: '购方地址电话',
    minWidth: 150,
  },
  {
    field: 'gmfkhh',
    title: '购方开户行',
    minWidth: 150,
  },
  {
    field: 'gmfyhzh',
    title: '购方银行账号',
    minWidth: 150,
  },
  {
    field: 'gmfsj',
    title: '购方手机',
    minWidth: 120,
  },
  {
    field: 'gmfemail',
    title: '购方邮箱',
    minWidth: 150,
  },
  {
    field: 'dataSource',
    title: '数据来源',
    slots: {
      default: ({ row }) => {
        return renderDict(row.dataSource, DictEnum.OUTPUT_DATA_SOURCE);
      },
    },
    minWidth: 120,
  },
  {
    field: 'gmfxz',
    title: '购方性质',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.gmfxz, DictEnum.OUTPUT_GMFXZ);
      },
    },
  },
  {
    field: 'gmfsfzhm',
    title: '购方身份证号码',
    minWidth: 180,
  },
  {
    field: 'collectionMethod',
    title: '取票方式',
    slots: {
      default: ({ row }) => {
        return renderDict(
          row.collectionMethod,
          DictEnum.OUTPUT_COLLECTION_METHOD,
        );
      },
    },
    minWidth: 120,
  },
  {
    field: 'verifyMsg',
    title: '校验结果信息',
    minWidth: 150,
  },
  {
    field: 'checkReason',
    title: '审核拒绝原因',
    minWidth: 150,
  },

  {
    field: 'remark',
    title: '备注',
    minWidth: 150,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 'auto',
  },
];

/**
 * 表单弹窗配置
 */
export const drawerSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '客户信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'fkzh',
    label: '购方付款账号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'fkmc',
    label: '购方付款名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购方识别号',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'khlx',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_KHLX),
    },
    label: '购方客户类型',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'gmfdzdh',
    label: '购方地址电话',
  },
  {
    component: 'Input',
    fieldName: 'gmfkhh',
    label: '购方开户行',
  },
  {
    component: 'Input',
    fieldName: 'gmfyhzh',
    label: '购方银行账号',
  },

  {
    component: 'Select',
    fieldName: 'gmfxz',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_GMFXZ),
    },
    label: '购方性质',
  },
  {
    component: 'Input',
    fieldName: 'gmfsfzhm',
    label: '购方身份证号码',
  },
  {
    component: 'Input',
    fieldName: 'gmfsj',
    label: '购方手机',
  },
  {
    component: 'Input',
    fieldName: 'gmfemail',
    label: '购方邮箱',
    rules: z.string().email('请输入正确的邮箱'),
  },
  {
    component: 'Select',
    fieldName: 'collectionMethod',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_COLLECTION_METHOD),
    },
    label: '购方取票方式',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
  },
  {
    component: 'Divider',
    label: '其他信息',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Select',
    fieldName: 'dataSource',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE),
      disabled: true,
    },
    label: '数据来源',
  },

  {
    component: 'Select',
    fieldName: 'verifyStatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS),
      disabled: true,
    },
    label: '校验状态',
  },
  {
    component: 'Input',
    fieldName: 'verifyMsg',
    label: '校验结果信息',
    componentProps: { disabled: true, },
  },
  {
    component: 'Select',
    fieldName: 'datastatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1),
      disabled: true,
    },
    label: '数据状态',
  },
  {
    component: 'Input',
    fieldName: 'checkReason',
    label: '审核拒绝原因',
    componentProps: { disabled: true, },
  },
];
