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
  SYS_INST_LEVEL: 'sys_inst_level', // 机构级别
  SYS_INST_PROPERTY: 'sys_inst_property', // 机构属性
  SYS_SYSTEM_TYPE: 'sys_system_type', // 制度类型
  SYS_IF_HEAD: 'sys_if_head', // 是否总部
  SYS_IF_MANAGE: 'sys_if_manage', // 是否管理机构
  SYS_ADD_FLAG: 'sys_add_flag', // 是否新增
  OUTPUT_KHLX: 'output_khlx', // 客户类型（1对公 2对私）
  OUTPUT_GMFXZ: 'output_gmfxz', // 购买方性质（0个人 1小规模纳税人 2非一般纳税人 3非企业机构单位）
  OUTPUT_COLLECTION_METHOD: 'output_collection_method', // 购买方取票方式（00自助下载 01邮件发送 02短信发送 03邮件+短信发送）
  OUTPUT_DATA_SOURCE: 'output_data_source', // 数据来源（00手工Excel导入 01系统新增 02接口同步 03接口文件同步）
  OUTPUT_VERIFY_STATUS: 'output_verify_status', // 校验状态（00待校验 01校验通过 02校验失败）
  OUTPUT_DATASTATUS1: 'output_datastatus1', // 校验状态（00待校验 01校验通过 02校验失败）
  OUTPUT_DATASTATUS: 'output_datastatus', // 票据状态（1编辑待提交 2提交待审核 3待开具 5已开具 7开具失败 8已打印 9打印失败 10已快递 11已签收 12已抄报 13作废待审核 14作废已审核 15已作废 17全部红冲 18已红冲 20红冲待审核 21红冲审核通过 22红冲待开票 23红冲已开具 24红冲已打印 25红冲开具失败 26红冲打印失败 L锁定中）
  OUTPUT_TRANS_TYPE: 'output_trans_type', // 交易类型（01手续费及佣金收入 02利息收入 A0001普通借记(A) B0001普通贷记(B) C0001实时贷记 D0001实时借记 E0001定期贷记 F0001定期借记 G0001即时转账 H0001资金清算 I0001办工用品采购 J0001IT设备采购）
  OUTPUT_IO_FLAG: 'output_io_flag', // 进销项标识（O销项 I进项）
  OUTPUT_TRANS_DATASTATUS: 'output_trans_datastatus', // 数据状态（00编辑待补录 01已新增待审核 02新增审核通过待开票 03新增审核拒绝 04已修改待审核 05修改审核通过待开票 06修改审核拒绝 07开票锁定中 08部分开票中 09开票完成 10待红冲 11部分红冲 12已红冲）
  OUTPUT_CUSTOMER_TYPE: 'output_customer_type', // 购方客户类型
  OUTPUT_OF_FLAG: 'output_of_flag', // 境内境外标识
  OUTPUT_TAXPAYER_TYPE: 'output_taxpayer_type', // 纳税人类型
  OUTPUT_TAXPAYER_RULE: 'output_taxpayer_rule', // 交易认定规则组
  OUTPUT_TAX_FLAG: 'output_tax_flag', // 含税标识
  OUTPUT_RATE_CODE: 'output_rate_code', // 税率种类
  OUTPUT_IS_SALE_FLAG: 'output_is_sale_flag', // 是否视同销售
  OUTPUT_LOAN_FLAG: 'output_loan_flag', // 借贷标识
  OUTPUT_INCOME_TYPE: 'output_income_type', // 收入类型
  OUTPUT_IS_TAXATION_FLAG: 'output_is_taxation_flag', // 是否计税
  OUTPUT_TAXATION_TYPE: 'output_taxation_type', // 计税方式
  OUTPUT_IS_AMT_TAX_FLAG: 'output_is_amt_tax_flag', // 是否价税分离
  OUTPUT_IS_LEDGER_FLAG: 'output_is_ledger_flag', // 是否生成会计分录
  OUTPUT_IS_SHARE_FLAG: 'output_is_share_flag', // 是否享受优惠政策
  OUTPUT_SHARE_TAX_CODE: 'output_share_tax_code', // 减免政策代码
  OUTPUT_IS_USE_FLAG: 'output_is_use_flag', // 是否用于开票
  OUTPUT_DIGITAL_FAPIAO_TYPE: 'output_digital_fapiao_type', // 发票种类
  OUTPUT_ISSUE_TYPE: 'output_issue_type', // 开具种类
  OUTPUT_PDFSTATUS: 'output_pdfstatus', // PDF制版状态
  OUTPUT_IS_REVERSE: 'output_is_reverse', // 红冲状态
  OUTPUT_HSBZ: 'output_hsbz', // 含税标志（0不含税 1含税）
  OUTPUT_KPLX: 'output_kplx', // 开票类型（1新增 2禁用 3系统外已开票）
  OUTPUT_FPZL: 'output_fpzl', // 发票种类（81数电专票 82数电普票 51电子发票 2纸质普票 0纸质专票）
  OUTPUT_XZBZ: 'output_xzbz', // 现转标志（1现金 2转账）
  OUTPUT_QDBZ: 'output_qdbz', // 清单标志（0不含清单 1含清单）
  OUTPUT_FPHXZ: 'output_fphxz', // 发票行性质（0正常行 1折扣行 2被折扣行）
  OUTPUT_ZERO_TAXRATE: 'output_zero_taxrate', // 零税率标识（0正常税率 1免税(出口免税和其他免税优惠政策) 2不征税(不征增值税) 3普通零税(0%)）
  INPUT_SERVICE_TYPE: 'input_service_type', // 开票服务类型
  INPUT_ROLE_TYPE: 'input_role_type', // 责任人类型
  INPUT_CONFIG_STATUS: 'input_config_status', // 配置状态
  INPUT_FPLX: 'input_fplx', // 发票类型
  INPUT_FPZT: 'input_fpzt', // 发票状态
  INPUT_GXZT: 'input_gxzt', // 勾选状态
  INPUT_RZZT: 'input_rzzt', // 入账状态
  INPUT_YCPZZT: 'input_ycpzzt', // 异常凭证状态
  INPUT_COLLECT_TASK_STATUS: 'input_collect_task_status', // 归集任务状态
  INPUT_COLLECT_TYPE: 'input_collect_type', // 归集类型
  INPUT_CHECKWEIGHTRESULT: 'input_checkweightresult', // 验重结果
  INPUT_CYJG: 'input_cyjg', // 查验结果
} as const;

export type DictEnumKey = keyof typeof DictEnum;
