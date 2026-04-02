import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'uuid',
    label: '红字确认单UUID',
  },
  {
    component: 'Input',
    fieldName: 'hzfpxxqrdbh',
    label: '红字发票信息确认单',
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销售方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销售方纳税人名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购买方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购买方名称',
  },
  {
    component: 'Input',
    fieldName: 'lzfpdm',
    label: '蓝字发票代码',
  },
  {
    component: 'Input',
    fieldName: 'lzfphm',
    label: '蓝字发票号码',
  },
  {
    component: 'DatePicker',
    fieldName: 'lzkprq',
    label: '蓝字发票开票日期',
  },
  {
    component: 'Input',
    fieldName: 'hzfphm',
    label: '红字发票号码',
  },
];

export const columns: VxeGridProps['columns'] = [
  { field: 'uuid', title: '红字确认单UUID', minWidth: 180, showOverflow: true },
  { field: 'hzfpxxqrdbh', title: '红字发票信息确认单', minWidth: 200, showOverflow: true },
  { field: 'xsfnsrsbh', title: '销售方纳税人识别号', minWidth: 200, showOverflow: true },
  { field: 'xsfmc', title: '销售方纳税人名称', minWidth: 180, showOverflow: true },
  { field: 'gmfnsrsbh', title: '购买方纳税人识别号', minWidth: 200, showOverflow: true },
  { field: 'gmfmc', title: '购买方名称', minWidth: 180, showOverflow: true },
  { field: 'lzfpdm', title: '蓝字发票代码', minWidth: 140, showOverflow: true },
  { field: 'lzfphm', title: '蓝字发票号码', minWidth: 140, showOverflow: true },
  { field: 'lzfpzzfphm', title: '蓝字发票纸质发票号码', minWidth: 180, showOverflow: true },
  { field: 'sfzzfpbz', title: '是否纸质发票标志', minWidth: 140, showOverflow: true },
  { field: 'lzkprq', title: '蓝字发票开票日期', minWidth: 140, showOverflow: true },
  { field: 'lzhjje', title: '蓝字发票合计金额', minWidth: 160, showOverflow: true },
  { field: 'lzhjse', title: '蓝字发票合金税额', minWidth: 160, showOverflow: true },
  { field: 'lzfppzdm', title: '蓝字发票票种代码', minWidth: 160, showOverflow: true },
  { field: 'lzfptdyslxdm', title: '蓝字发票特定要素类', minWidth: 180, showOverflow: true },
  { field: 'hzcxje', title: '红字冲销金额', minWidth: 140, showOverflow: true },
  { field: 'hzcxse', title: '红字冲销税额', minWidth: 140, showOverflow: true },
  { field: 'chyydm', title: '红字发票冲红原因', minWidth: 160, showOverflow: true },
  { field: 'hzqrxxztdm', title: '红字确认信息状态', minWidth: 160, showOverflow: true },
  { field: 'ykjhzfpbz', title: '已开具红字发票标志', minWidth: 180, showOverflow: true },
  { field: 'hzfphm', title: '红字发票号码', minWidth: 140, showOverflow: true },
  { field: 'hzkprq', title: '红字开票日期', minWidth: 140, showOverflow: true },
  { field: 'yxbz', title: '有效标志', minWidth: 120, showOverflow: true },
  { field: 'lrrq', title: '录入日期', minWidth: 140, showOverflow: true },
  { field: 'disDataFrom', title: '数据来源', minWidth: 120, showOverflow: true },
];

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'uuid',
    label: '红字确认单UUID',
    rules: [{ required: true, message: '请输入红字确认单UUID' }],
  },
  {
    component: 'Input',
    fieldName: 'hzfpxxqrdbh',
    label: '红字发票信息确认单编号',
  },
  {
    component: 'Select',
    fieldName: 'lrfsf',
    label: '录入方身份',
    componentProps: {
      options: [
        { label: '销售方', value: '1' },
        { label: '购买方', value: '2' },
      ],
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销售方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销售方纳税人名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购买方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购买方名称',
  },
  {
    component: 'Input',
    fieldName: 'lzfpdm',
    label: '蓝字发票代码',
  },
  {
    component: 'Input',
    fieldName: 'lzfphm',
    label: '蓝字发票号码',
  },
  {
    component: 'Input',
    fieldName: 'lzfpzzfphm',
    label: '蓝字发票纸质发票号码',
  },
  {
    component: 'Select',
    fieldName: 'datasource',
    label: '数据来源',
    componentProps: {
      options: [
        { label: '红字确认单列表', value: '0' },
        { label: '红冲申请', value: '1' },
      ],
    },
  },
  {
    component: 'Select',
    fieldName: 'sfzzfpbz',
    label: '是否纸质发票标志',
    componentProps: {
      options: [
        { label: '否', value: '0' },
        { label: '是', value: '1' },
      ],
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'lzkprq',
    label: '蓝子发票开票日期',
  },
  {
    component: 'InputNumber',
    fieldName: 'lzhjje',
    label: '蓝子发票合计金额',
  },
  {
    component: 'InputNumber',
    fieldName: 'lzhjse',
    label: '蓝子发票合金税额',
  },
  {
    component: 'Input',
    fieldName: 'lzfppzdm',
    label: '蓝子发票票种代码',
  },
  {
    component: 'Input',
    fieldName: 'lzfptdyslxdm',
    label: '蓝子发票特定要素类型代码',
  },
  {
    component: 'InputNumber',
    fieldName: 'hzcxje',
    label: '红字冲销金额',
  },
  {
    component: 'InputNumber',
    fieldName: 'hzcxse',
    label: '红字冲销税额',
  },
  {
    component: 'InputNumber',
    fieldName: 'hzqrdmxsl',
    label: '红字确认单明细数量',
  },
  {
    component: 'Input',
    fieldName: 'chyydm',
    label: '红字发票冲红原因代码',
  },
  {
    component: 'Input',
    fieldName: 'hzqrxxztdm',
    label: '红字确认信息状态代码',
  },
  {
    component: 'DatePicker',
    fieldName: 'qrrq',
    label: '确认日期',
  },
  {
    component: 'Select',
    fieldName: 'ykjhzfpbz',
    label: '已开具红字发票标志',
    componentProps: {
      options: [
        { label: '否', value: '0' },
        { label: '是', value: '1' },
      ],
    },
  },
  {
    component: 'Input',
    fieldName: 'hzfphm',
    label: '红字发票号码',
  },
  {
    component: 'DatePicker',
    fieldName: 'hzkprq',
    label: '红字开票日期',
  },
  {
    component: 'Select',
    fieldName: 'yxbz',
    label: '有效标志',
    componentProps: {
      options: [
        { label: '无效', value: '0' },
        { label: '有效', value: '1' },
      ],
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'lrrq',
    label: '录入日期',
  },
  {
    component: 'Input',
    fieldName: 'remark',
    label: '备注',
    formItemClass: 'col-span-2',
    componentProps: {
      type: 'textarea',
      rows: 3,
    },
  },
];
