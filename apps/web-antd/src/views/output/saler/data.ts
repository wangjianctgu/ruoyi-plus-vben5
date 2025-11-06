import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { isEmpty, isNull } from 'lodash-es';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '销方机构名称',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '销方机构号',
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
    label: '销方机构状态',
  },
];

export const columns: VxeGridProps['columns'] = [
  {
    field: 'deptName',
    title: '销方机构名称[编号]',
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
    field: 'leader',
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
];
