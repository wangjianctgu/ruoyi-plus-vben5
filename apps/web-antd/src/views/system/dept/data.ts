import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { isEmpty, isNull } from 'lodash-es';

import { z } from '#/adapter/form';
import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '机构部门名称',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构部门编号',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_DEPT_CATEGORY),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'deptCategory',
    label: '类别编码',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_NORMAL_DISABLE),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'status',
    label: '机构部门状态',
  },
];

export const columns: VxeGridProps['columns'] = [
  {
    field: 'deptName',
    title: '机构部门名称[编号]',
    treeNode: true,
    width: 250,
    fixed: 'left',
    // headerAlign: 'left', // 设置表头文字居左
    align: 'left', // 设置表头文字、单元格内容一起居左
    slots: {
      default: ({ row }) => {
        let deptNameNo = '';
        deptNameNo =
          isNull(`${row.deptNo}`) || isEmpty(`${row.deptNo}`)
            ? `${row.deptName}`
            : `${row.deptName}[${row.deptNo}]`;
        return deptNameNo;
      },
    },
  },
  {
    field: 'deptTaxno',
    title: '纳税人识别号',
    width: 160,
  },
  {
    field: 'deptTaxbank',
    title: '开户行',
    width: 160,
  },
  {
    field: 'deptTaxaccount',
    title: '开户行账号',
    width: 160,
  },
  {
    field: 'taxpayerType',
    title: '纳税人类型',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.taxpayerType, DictEnum.SYS_TAXPAYER_TYPE);
      },
    },
  },
  {
    field: 'deptCategory',
    title: '类别编码',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.deptCategory, DictEnum.SYS_DEPT_CATEGORY);
      },
    },
  },
  {
    field: 'deptSmpname',
    title: '简称',
    width: 100,
  },
  {
    field: 'leaderName',
    title: '负责人',
    width: 120,
  },
  {
    field: 'phone',
    title: '联系电话',
    width: 110,
  },
  {
    field: 'email',
    title: '邮箱',
    width: 120,
  },
  {
    field: 'deptAddress',
    title: '地址',
    width: 150,
  },
  {
    field: 'deptDes',
    title: '描述',
    width: 150,
  },
  {
    field: 'payee',
    title: '收款人',
    width: 100,
  },
  {
    field: 'taxpayerRule',
    title: '交易认定规则',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.taxpayerRule, DictEnum.SYS_TAXPAYER_RULE);
      },
    },
  },
  {
    field: 'legalPersonName',
    title: '法人名称',
    width: 120,
  },
  {
    field: 'legalPersonCode',
    title: '法人号码',
    width: 120,
  },
  {
    field: 'remark',
    title: '备注',
    width: '200',
  },
  {
    field: 'deptType',
    title: '类型',
    width: 'auto',
    fixed: 'right',
    align: 'center', // 设置表头文字、单元格内容一起居左
    slots: {
      default: ({ row }) => {
        return renderDict(row.deptType, DictEnum.SYS_DEPT_TYPE);
      },
    },
  },
  {
    field: 'orderNum',
    title: '排序',
    width: 50,
    fixed: 'right',
  },
  {
    field: 'status',
    title: '状态',
    width: 'auto',
    fixed: 'right',
    slots: {
      default: ({ row }) => {
        return renderDict(row.status, DictEnum.SYS_NORMAL_DISABLE);
      },
    },
  },
  {
    field: 'createTime',
    title: '创建时间',
    width: 'auto',
  },
  {
    field: 'updateTime',
    title: '更新时间',
    width: 'auto',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 'auto',
    headerAlign: 'center', // 设置表头文字居中
  },
];

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'deptId',
  },
  {
    component: 'TreeSelect',
    componentProps: {
      getPopupContainer,
    },
    dependencies: {
      show: (model) => model.parentId !== 0,
      triggerFields: ['parentId'],
    },
    fieldName: 'parentId',
    label: '上级机构部门',
    rules: 'selectRequired',
  },
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '机构部门名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'deptSmpname',
    label: '简称',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构部门编号',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_DEPT_CATEGORY),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'deptCategory',
    label: '类别编码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      // 选中了就只能修改 不能重置为无负责人
      allowClear: false,
      getPopupContainer,
    },
    fieldName: 'leader',
    label: '负责人',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'phone',
    label: '联系电话',
    formItemClass: 'col-span-2 lg:col-span-1',
    rules: z
      .string()
      .regex(/^(1[3-9]\d{9}|0\d{2,3}-\d{7,8}(-\d{4})?)$/, {
        message: '请输入正确的手机号或座机号',
      })
      .optional()
      .or(z.literal('')),
  },
  {
    component: 'Input',
    fieldName: 'email',
    label: '邮箱',
    formItemClass: 'col-span-2 lg:col-span-1',
    rules: z
      .string()
      .email({ message: '请输入正确的邮箱' })
      .optional()
      .or(z.literal('')),
  },
  {
    component: 'Textarea',
    fieldName: 'deptAddress',
    label: '地址',
  },
  {
    component: 'Textarea',
    fieldName: 'deptDes',
    label: '描述',
  },
  {
    component: 'Divider',
    componentProps: {
      orientation: 'left',
    },
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
    label: '纳税人信息',
  },
  {
    component: 'Input',
    fieldName: 'deptTaxno',
    label: '纳税人识别号',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'deptTaxbank',
    label: '纳税人开户行',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'deptTaxaccount',
    label: '开户行账号',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'payee',
    label: '收款人',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_TAXPAYER_TYPE),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'taxpayerType',
    label: '纳税人类型',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_TAXPAYER_RULE),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'taxpayerRule',
    label: '交易认定规则',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Divider',
    componentProps: {
      orientation: 'left',
    },
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
    label: '机构基本信息',
  },
  {
    component: 'Input',
    fieldName: 'legalPersonName',
    label: '法人名称',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'legalPersonCode',
    label: '法人号码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_INST_LEVEL),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'instLevel',
    label: '机构级别',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_INST_PROPERTY),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'instProperty',
    label: '所属性质',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_SYSTEM_TYPE),
      filterOption: (
        input: string,
        option: { label: string; value: string },
      ) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
    },
    fieldName: 'systemType',
    label: '制度类型',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'postalCode',
    label: '邮政编码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'instFax',
    label: '传真号码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'areaCode',
    label: '地区代码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'financeIdNo',
    label: '金融机构标识码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'standardCode',
    label: '金融机构标准代码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'reportInstNo',
    label: '报告机构编码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'financeLicenseNo',
    label: '金融机构许可证号',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'financeCode',
    label: '14位金融机构代码',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Divider',
    componentProps: {
      orientation: 'left',
    },
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
    label: '部门基本信息',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions(DictEnum.SYS_IF_HEAD),
      optionType: 'button',
    },
    defaultValue: '0',
    fieldName: 'ifHead',
    label: '是否总部特有部门',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions(DictEnum.SYS_IF_MANAGE),
      optionType: 'button',
    },
    defaultValue: '0',
    fieldName: 'ifManage',
    label: '是否管理机构特有部门',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Divider',
    componentProps: {
      orientation: 'left',
    },
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
    label: '其它信息',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions(DictEnum.SYS_DEPT_TYPE),
      optionType: 'button',
    },
    defaultValue: '0',
    fieldName: 'deptType',
    label: '类型',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'InputNumber',
    fieldName: 'orderNum',
    label: '显示排序',
    formItemClass: 'col-span-2 lg:col-span-1',
    rules: 'required',
    defaultValue: 0,
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions(DictEnum.SYS_NORMAL_DISABLE),
      optionType: 'button',
    },
    defaultValue: '0',
    fieldName: 'status',
    label: '状态',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions(DictEnum.SYS_ADD_FLAG),
      optionType: 'button',
    },
    defaultValue: '0',
    fieldName: 'addFlag',
    label: '新增标志',
    formItemClass: 'col-span-2 lg:col-span-1',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
  },
];
