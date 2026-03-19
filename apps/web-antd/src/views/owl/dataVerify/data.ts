import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'tableName',
    label: '表名',
  },
  {
    component: 'Input',
    fieldName: 'className',
    label: '类名',
  },
  {
    component: 'Input',
    fieldName: 'fieldName',
    label: '字段名',
  },
  {
    component: 'Input',
    fieldName: 'javaField',
    label: 'JAVA变量名',
  },
  {
    component: 'Input',
    fieldName: 'verifyPatternName',
    label: '正则名称',
  },
  {
    component: 'Input',
    fieldName: 'verifySqlName',
    label: 'SQL规则名称',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 160,
  },
  {
    title: '表名/类名',
    field: 'tableName',
    width: 150,
    showOverflow: 'tooltip',
    slots: { default: 'tableInfo' },
  },
  {
    title: '表描述',
    field: 'tableDes',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '字段名/变量名',
    field: 'fieldName',
    width: 150,
    showOverflow: 'tooltip',
    slots: { default: 'fieldInfo' },
  },
  {
    title: '字段描述',
    field: 'fieldDes',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '字段类型/变量类型',
    field: 'fieldType',
    width: 140,
    showOverflow: 'tooltip',
    slots: { default: 'typeInfo' },
  },
  {
    title: '是否必填',
    field: 'ifRequired',
    width: 90,
    showOverflow: 'tooltip',
    formatter: ({ cellValue }) => {
      return cellValue === 'Y' ? '是' : '否';
    },
  },
  {
    title: '必填错误提示',
    field: 'verifyRequiredMessage',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '最小长度/最小值',
    field: 'fieldMin',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '最大长度/最大值',
    field: 'fieldMax',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '长度/值错误提示',
    field: 'verifyLenMessage',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '正则名称',
    field: 'verifyPatternName',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '正则规则',
    field: 'verifyPattern',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: '正则错误提示',
    field: 'verifyPatternMessage',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL规则名称',
    field: 'verifySqlName',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL规则',
    field: 'verifySql',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL规则错误提示',
    field: 'verifySqlMessage',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '是否启用校验',
    field: 'ifEnableVerify',
    width: 150,
    showOverflow: 'tooltip',
    formatter: ({ cellValue }) => {
      if (!cellValue) return '';
      const types = cellValue.split(',');
      const typeMap: Record<string, string> = {
        '前端VUE JS': '前端VUE JS',
        '后端JAVA': '后端JAVA',
      };
      return types.map((t) => typeMap[t] || t).join(', ');
    },
  },
  {
    title: '参数',
    field: 'paras',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '业务类型',
    field: 'businessType',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '校验类型',
    field: 'veriryType',
    width: 100,
    showOverflow: 'tooltip',
    formatter: ({ cellValue }) => {
      return cellValue === 'VERIFY' ? '校验规则' : cellValue === 'WARN' ? '预警规则' : cellValue;
    },
  },
  {
    title: '规则类型',
    field: 'ruleType',
    width: 100,
    showOverflow: 'tooltip',
  },
  {
    title: '排序',
    field: 'sort',
    width: 80,
  },
];