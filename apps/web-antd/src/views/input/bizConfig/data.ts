import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'taxpayerNo',
    label: '纳税人识别号',
    componentProps: {
      placeholder: '请输入纳税人识别号',
    },
  },
  {
    component: 'Input',
    fieldName: 'companyName',
    label: '企业名称',
    componentProps: {
      placeholder: '请输入企业名称',
    },
  },
  {
    component: 'Select',
    fieldName: 'serviceType',
    label: '开票服务类型',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_SERVICE_TYPE),
      placeholder: '请选择开票服务类型',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'configStatus',
    label: '状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_CONFIG_STATUS),
      placeholder: '请选择状态',
      allowClear: true,
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'taxpayerNo',
    title: '纳税人识别号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'companyName',
    title: '企业名称',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'businessType',
    title: '业务类型',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'serviceType',
    title: '开票服务类型',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.serviceType, DictEnum.INPUT_SERVICE_TYPE);
      },
    },
  },
  {
    field: 'lqId',
    title: '乐企平台ID',
    minWidth: 140,
    showOverflow: true,
  },
  {
    field: 'issueType',
    title: '开票能力',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'accessPlatformNo',
    title: '接入单位平台编号',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'roleType',
    title: '责任人类型',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.roleType, DictEnum.INPUT_ROLE_TYPE);
      },
    },
  },
  {
    field: 'terminalNo',
    title: '数电终端号',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'configStatus',
    title: '状态',
    minWidth: 80,
    slots: {
      default: ({ row }) => {
        return renderDict(row.configStatus, DictEnum.INPUT_CONFIG_STATUS);
      },
    },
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
 * 抽屉表单配置
 */
export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'id',
    label: 'id',
  },
  {
    component: 'Input',
    fieldName: 'taxpayerNo',
    label: '纳税人识别号',
    rules: 'required',
    componentProps: {
      placeholder: '请输入纳税人识别号',
    },
  },
  {
    component: 'Input',
    fieldName: 'companyName',
    label: '企业名称',
    componentProps: {
      placeholder: '请输入企业名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'businessType',
    label: '业务类型',
    componentProps: {
      placeholder: '请输入业务类型',
    },
  },
  {
    component: 'Select',
    fieldName: 'serviceType',
    label: '开票服务类型',
    rules: 'selectRequired',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_SERVICE_TYPE),
      placeholder: '请选择开票服务类型',
    },
  },
  {
    component: 'Input',
    fieldName: 'lqId',
    label: '乐企平台ID',
    rules: 'required',
    componentProps: {
      placeholder: '请输入乐企平台ID',
    },
  },
  {
    component: 'Input',
    fieldName: 'secretKey',
    label: '乐企密钥',
    rules: 'required',
    componentProps: {
      placeholder: '请输入乐企密钥',
    },
  },
  {
    component: 'Input',
    fieldName: 'issueType',
    label: '开票能力',
    componentProps: {
      placeholder: '请输入开票能力',
    },
  },
  {
    component: 'Input',
    fieldName: 'accessPlatformNo',
    label: '接入单位平台编号',
    componentProps: {
      placeholder: '请输入接入单位平台编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'taxAccount',
    label: '电子税局账号',
    componentProps: {
      placeholder: '请输入电子税局账号',
    },
  },
  {
    component: 'Input',
    fieldName: 'taxPassword',
    label: '电子税局密码',
    componentProps: {
      placeholder: '请输入电子税局密码',
      type: 'password',
    },
  },
  {
    component: 'Select',
    fieldName: 'roleType',
    label: '责任人类型',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_ROLE_TYPE),
      placeholder: '请选择责任人类型',
      showSearch: true,
      allowClear: true,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
    },
  },
  {
    component: 'Input',
    fieldName: 'terminalNo',
    label: '数电终端号',
    componentProps: {
      placeholder: '请输入数电终端号',
    },
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions(DictEnum.INPUT_CONFIG_STATUS),
      optionType: 'button',
    },
    defaultValue: '1',
    fieldName: 'configStatus',
    label: '状态',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];
