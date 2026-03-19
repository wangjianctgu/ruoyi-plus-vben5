import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'columnId',
    label: 'ID',
  },
  {
    component: 'Input',
    fieldName: 'tableId',
    label: '归属表编号',
  },
  {
    component: 'Input',
    fieldName: 'fieldName',
    label: '字段名',
  },
  {
    component: 'Input',
    fieldName: 'fieldDes',
    label: '字段描述',
  },
  {
    component: 'Select',
    fieldName: 'fieldType',
    label: '字段数据类型',
    componentProps: {
      allowClear: true,
      showSearch: true,
      filterOption: (input: string, option: any) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
      options: [
        { label: '字符串', value: 'String' },
        { label: '整数', value: 'Integer' },
        { label: '长整数', value: 'Long' },
        { label: '浮点数', value: 'Float' },
        { label: '双精度', value: 'Double' },
        { label: '布尔值', value: 'Boolean' },
        { label: '日期', value: 'Date' },
        { label: '时间', value: 'DateTime' },
        { label: '文本', value: 'Text' },
      ],
    },
  },
  {
    component: 'Input',
    fieldName: 'javaField',
    label: 'JAVA变量名',
  },
  {
    component: 'Select',
    fieldName: 'javaType',
    label: 'JAVA变量类型',
    componentProps: {
      allowClear: true,
      showSearch: true,
      filterOption: (input: string, option: any) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
      options: [
        { label: 'Long', value: 'Long' },
        { label: 'String', value: 'String' },
        { label: 'Date', value: 'Date' },
        { label: 'Map', value: 'Map' },
        { label: 'List', value: 'List' },
        { label: 'BigDecimal', value: 'BigDecimal' },
        { label: 'Integer', value: 'Integer' },
        { label: 'Boolean', value: 'Boolean' },
        { label: 'Double', value: 'Double' },
      ],
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'sort',
    label: '排序',
    componentProps: {
      style: { width: '100%' },
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: 'ID',
    field: 'columnId',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '归属表编号',
    field: 'tableId',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '字段名',
    field: 'fieldName',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '字段描述',
    field: 'fieldDes',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: '字段数据类型',
    field: 'fieldType',
    width: 120,
    showOverflow: 'tooltip',
    formatter: ({ cellValue }) => {
      const typeMap: Record<string, string> = {
        String: '字符串',
        Integer: '整数',
        Long: '长整数',
        Float: '浮点数',
        Double: '双精度',
        Boolean: '布尔值',
        Date: '日期',
        DateTime: '时间',
        Text: '文本',
      };
      return typeMap[cellValue] || cellValue;
    },
  },
  {
    title: 'JAVA变量名',
    field: 'javaField',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: 'JAVA变量类型',
    field: 'javaType',
    width: 130,
    showOverflow: 'tooltip',
    formatter: ({ cellValue }) => {
      const typeMap: Record<string, string> = {
        Long: 'Long',
        String: 'String',
        Date: 'Date',
        Map: 'Map',
        List: 'List',
        BigDecimal: 'BigDecimal',
        Integer: 'Integer',
        Boolean: 'Boolean',
        Double: 'Double',
      };
      return typeMap[cellValue] || cellValue;
    },
  },
  {
    title: '排序',
    field: 'sort',
    width: 80,
  },
  {
    title: '创建者',
    field: 'createBy',
    width: 100,
    showOverflow: 'tooltip',
  },
  {
    title: '创建时间',
    field: 'createTime',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '更新者',
    field: 'updateBy',
    width: 100,
    showOverflow: 'tooltip',
  },
  {
    title: '更新时间',
    field: 'updateTime',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 160,
  },
];