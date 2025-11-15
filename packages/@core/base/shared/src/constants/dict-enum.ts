export const DictEnum = {
  SYS_COMMON_STATUS: 'sys_common_status',
  SYS_DEVICE_TYPE: 'sys_device_type', // 设备类型
  SYS_GRANT_TYPE: 'sys_grant_type', // 授权类型
  SYS_NORMAL_DISABLE: 'sys_normal_disable',
  SYS_NOTICE_STATUS: 'sys_notice_status', // 通知状态
  SYS_NOTICE_TYPE: 'sys_notice_type', // 通知类型
  SYS_OPER_TYPE: 'sys_oper_type', // 操作类型
  SYS_OSS_ACCESS_POLICY: 'oss_access_policy', // oss权限桶类型
  SYS_SHOW_HIDE: 'sys_show_hide', // 显示状态
  SYS_USER_SEX: 'sys_user_sex', // 性别
  SYS_YES_NO: 'sys_yes_no', // 是否
  WF_BUSINESS_STATUS: 'wf_business_status', // 业务状态
  WF_FORM_TYPE: 'wf_form_type', // 表单类型
  WF_TASK_STATUS: 'wf_task_status', // 任务状态
  SYS_DEPT_CATEGORY: 'sys_dept_category', // 机构部门类别编码
  SYS_TAXPAYER_TYPE: 'sys_taxpayer_type', // 纳税人类型
  SYS_TAXPAYER_RULE: 'sys_taxpayer_rule', // 交易认定规则组
  SYS_DEPT_TYPE: 'sys_dept_type', // 机构部门类型
  SYS_INST_LEVEL: 'sys_inst_level',//机构级别
  SYS_INST_PROPERTY: 'sys_inst_property',//机构属性
  SYS_SYSTEM_TYPE: 'sys_system_type',//制度类型
  SYS_IF_HEAD: 'sys_if_head',//是否总部
  SYS_IF_MANAGE: 'sys_if_manage',//是否管理机构
  SYS_ADD_FLAG: 'sys_add_flag',//是否新增
  OUTPUT_KHLX: 'output_khlx', // 客户类型（1对公 2对私）
  OUTPUT_GMFXZ: 'output_gmfxz', // 购买方性质（0个人 1小规模纳税人 2非一般纳税人 3非企业机构单位）
  OUTPUT_COLLECTION_METHOD: 'output_collection_method', // 购买方取票方式（00自助下载 01邮件发送 02短信发送 03邮件+短信发送）
  OUTPUT_DATA_SOURCE: 'output_data_source', // 数据来源（00手工Excel导入 01系统新增 02接口同步 03接口文件同步）
  OUTPUT_VERIFY_STATUS: 'output_verify_status', // 校验状态（00待校验 01校验通过 02校验失败）
  OUTPUT_DATASTATUS1: 'output_datastatus1', // 校验状态（00待校验 01校验通过 02校验失败）
  OUTPUT_TRANS_TYPE: 'output_trans_type', // 交易类型（01手续费及佣金收入 02利息收入 A0001普通借记(A) B0001普通贷记(B) C0001实时贷记 D0001实时借记 E0001定期贷记 F0001定期借记 G0001即时转账 H0001资金清算 I0001办工用品采购 J0001IT设备采购）
  OUTPUT_IO_FLAG: 'output_io_flag', // 进销项标识（O销项 I进项
} as const;

export type DictEnumKey = keyof typeof DictEnum;
