import type { IDS, PageQuery } from '#/api/common';

/**
 * @description: 客户信息接口
 */
export interface CustInfo {
  /**
   * 购方付款账号
   */
  fkzh: string;

  /**
   * 购方付款名称
   */
  fkmc: string;

  /**
   * 购方名称
   */
  gmfmc: string;

  /**
   * 购方识别号
   */
  gmfnsrsbh: string;

  /**
   * 购方地址电话
   */
  gmfdzdh: string;

  /**
   * 购方银行账号
   */
  gmfyhzh: string;

  /**
   * 购方开户行
   */
  gmfkhh: string;

  /**
   * 购方性质
   */
  gmfxz: string;

  /**
   * 购方手机
   */
  gmfsj: string;

  /**
   * 客户类型
   */
  khlx: string;

  /**
   * 购方身份证号码
   */
  gmfsfzhm: string;

  /**
   * 购方邮箱
   */
  gmfemail: string;

  /**
   * 取票方式
   */
  collectionMethod: string;

  /**
   * 数据状态
   */
  datastatus: string;

  /**
   * 校验状态
   */
  verifyStatus: string;

  /**
   * 校验结果信息
   */
  verifyMsg: string;

  /**
   * 审核拒绝原因
   */
  checkReason: string;

  /**
   * 数据来源
   */
  dataSource: string;

  /**
   * 备注
   */
  remark: string;

  /**
   * 创建者
   */
  createBy: string;

  /**
   * 创建时间
   */
  createTime: string;

  /**
   * 更新者
   */
  updateBy: string;

  /**
   * 更新时间
   */
  updateTime: string;
}

export interface CustInfoQuery extends PageQuery {
  /**
   * 购方付款账号
   */
  fkzh?: string;

  /**
   * 购方付款名称
   */
  fkmc?: string;

  /**
   * 购方名称
   */
  gmfmc?: string;

  /**
   * 购方识别号
   */
  gmfnsrsbh?: string;

  /**
   * 购方地址电话
   */
  gmfdzdh?: string;
}

export interface CustInfoAuthDept {
  /**
   * 购方付款账号
   */
  fkzh: string;

  deptIds: Array<IDS>;
}

export interface CustInfoCheckParams {
  /**
   * 购方付款账号
   */
  fkzhs: string[];

  checkReason: string;
}
