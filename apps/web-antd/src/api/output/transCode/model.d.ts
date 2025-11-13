export interface TransCode {
  /**
   * 交易编码
   */
  transCode?: string;

  /**
   * 交易类型（01手续费及佣金收入 02利息收入 A0001普通借记(A) B0001普通贷记(B) C0001实时贷记 D0001实时借记 E0001定期贷记 F0001定期借记 G0001即时转账 H0001资金清算 I0001办工用品采购 J0001IT设备采购）
   */
  transType?: string;

  /**
   * 交易名称
   */
  transName?: string;

  /**
   * 进销项标识（O销项 I进项）
   */
  ioFlag?: string;

  /**
   * 分录代码编号
   */
  inputCodeNo?: string;

  /**
   * 商品编码
   */
  goodsId?: string;

  /**
   * 项目名称
   */
  goodsName?: string;

  /**
   * 规格型号
   */
  model?: string;

  /**
   * 单位
   */
  unit?: string;

  /**
   * 单价
   */
  price?: number;

  /**
   * 说明
   */
  des?: string;

  /**
   * 数据状态（00编辑待补录 01已新增待审核 02新增审核通过 03新增审核拒绝 04已修改待审核 05修改审核通过 06修改审核拒绝）
   */
  datastatus?: string;

  /**
   * 校验状态（00待校验 01校验通过 02校验失败）
   */
  verifyStatus?: string;

  /**
   * 校验结果信息
   */
  verifyMsg?: string;

  /**
   * 审核拒绝原因
   */
  checkReason?: string;

  /**
   * 数据来源（00手工Excel导入 01系统新增 02接口同步 03接口文件同步 04历史数据导入）
   */
  dataSource?: string;

  /**
   * 备注
   */
  remark?: string;
}

export interface TransCodeQuery extends PageQuery {
  /**
   * 交易编码
   */
  transCode?: string;

  /**
   * 交易类型
   */
  transType?: string;

  /**
   * 交易名称
   */
  transName?: string;

  /**
   * 进销项标识
   */
  ioFlag?: string;
}

export interface TransCodeCheckParams {
  /**
   * 交易编码数组
   */
  transCodes: string[];

  /**
   * 审核拒绝原因
   */
  checkReason: string;
}