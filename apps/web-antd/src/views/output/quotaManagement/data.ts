import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

/**
 * 查询表单配置
 */
export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'nsrsbh',
    label: '纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'username',
    label: '开票人',
  },
  {
    component: 'Input',
    fieldName: 'warningPhone',
    label: '预警人手机号',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
  },
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '机构名称',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'nsrsbh',
    title: '纳税人识别号',
    minWidth: 180,
    fixed: 'left',
  },
  {
    field: 'username',
    title: '开票人',
    minWidth: 110,
  },
  {
    field: 'password',
    title: '开票人信息',
    minWidth: 65,
    slots: {
      default: () => '******',
    },
  },
  {
    field: 'availableCreditLine',
    title: '可用授信额度',
    minWidth: 120,
  },
  {
    field: 'usedCreditLine',
    title: '已使用授信额度',
    minWidth: 120,
  },
  {
    field: 'totalCreditLine',
    title: '总授信额度',
    minWidth: 120,
  },
  {
    field: 'warningQuota',
    title: '季度预警额度',
    minWidth: 110,
  },
  {
    field: 'warningPhone',
    title: '预警人手机号',
    minWidth: 90,
  },
  {
    field: 'deptNo',
    title: '机构号',
    minWidth: 60,
  },
  {
    field: 'deptName',
    title: '机构名称',
    minWidth: 100,
  },
  {
    field: 'remark',
    title: '备注',
    minWidth: 150,
    showOverflow: 'tooltip',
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
    label: '额度信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'nsrsbh',
    label: '纳税人识别号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'username',
    label: '开票人',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'password',
    label: '开票人信息',
    componentProps: { type: 'password' },
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'availableCreditLine',
    label: '可用授信额度',
    componentProps: { disabled: true },
    dependencies: {
      show: ({ values }) => values.openType === 'update',
    },
  },
  {
    component: 'Input',
    fieldName: 'usedCreditLine',
    label: '已使用授信额度',
    componentProps: { disabled: true },
    dependencies: {
      show: ({ values }) => values.openType === 'update',
    },
  },
  {
    component: 'Input',
    fieldName: 'totalCreditLine',
    label: '总授信额度',
    componentProps: { disabled: true },
    dependencies: {
      show: ({ values }) => values.openType === 'update',
    },
  },
  {
    component: 'Input',
    fieldName: 'warningQuota',
    label: '季度预警额度',
  },
  {
    component: 'Input',
    fieldName: 'warningPhone',
    label: '预警人手机号',
    rules: [
      {
        pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
        message: '请输入正确的手机号码',
        trigger: 'blur',
      },
      'required',
    ],
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '机构名称',
    componentProps: { type: 'textarea' },
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
    formItemClass: 'col-span-2',
  },
];

/**
 * 查看表单配置
 */
export const viewSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '额度信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'nsrsbh',
    label: '纳税人识别号',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'username',
    label: '开票人',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'password',
    label: '开票人信息',
    componentProps: { disabled: true },
    slots: {
      default: () => '******',
    },
  },
  {
    component: 'Input',
    fieldName: 'availableCreditLine',
    label: '可用授信额度',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'usedCreditLine',
    label: '已使用授信额度',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'totalCreditLine',
    label: '总授信额度',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'warningQuota',
    label: '季度预警额度',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'warningPhone',
    label: '预警人手机号',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '机构名称',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'remark',
    label: '备注',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
];

/**
 * 登录表单配置
 */
export const loginSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '机构登录信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '机构名称',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'nsrsbh',
    label: '纳税人识别号',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'username',
    label: '用户名',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'password',
    label: '密码',
    componentProps: { type: 'password' },
    rules: 'required',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'sms',
    label: '短信验证码',
    rules: 'required',
    formItemClass: 'col-span-2',
  },
];

/**
 * 人脸认证表单配置
 */
export const faceAuthSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '机构信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '机构名称',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'nsrsbh',
    label: '纳税人识别号',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'username',
    label: '用户名',
    componentProps: { disabled: true },
  },
  {
    component: 'Divider',
    label: '请打开税局APP进行扫码人脸认证',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'ewmBase64',
    label: '二维码',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
    slots: {
      default: ({ model }) => {
        if (model.ewmBase64) {
          return h('img', {
            src: model.ewmBase64,
            alt: '二维码',
            style: 'width: 200px; height: 200px;',
          });
        }
        return '';
      },
    },
  },
  {
    component: 'Input',
    fieldName: 'rzresult',
    label: '认证结果',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
    dependencies: {
      show: ({ model }) => !!model.rzresult,
    },
  },
];