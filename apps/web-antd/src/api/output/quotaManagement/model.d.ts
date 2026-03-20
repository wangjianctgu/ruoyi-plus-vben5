import type { PageQuery } from '#/api/common';

/**
 * @description: 数电发票额度信息接口
 */
export interface QuotaManagement {
  /**
   * 额度ID
   */
  quotaId: string;

  /**
   * 纳税人识别号
   */
  nsrsbh: string;

  /**
   * 开票人
   */
  username: string;

  /**
   * 开票人信息
   */
  password: string;

  /**
   * 可用授信额度
   */
  availableCreditLine: string;

  /**
   * 已使用授信额度
   */
  usedCreditLine: string;

  /**
   * 总授信额度
   */
  totalCreditLine: string;

  /**
   * 季度预警额度
   */
  warningQuota: string;

  /**
   * 预警人手机号
   */
  warningPhone: string;

  /**
   * 机构号
   */
  deptNo: string;

  /**
   * 机构名称
   */
  deptName: string;

  /**
   * 二维码ID
   */
  qrcodeId: string;

  /**
   * 二维码UUID
   */
  qrcodeUuid: string;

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

export interface QuotaManagementQuery extends PageQuery {
  /**
   * 纳税人识别号
   */
  nsrsbh?: string;

  /**
   * 开票人
   */
  username?: string;

  /**
   * 开票人信息
   */
  password?: string;

  /**
   * 可用授信额度
   */
  availableCreditLine?: string;

  /**
   * 已使用授信额度
   */
  usedCreditLine?: string;

  /**
   * 总授信额度
   */
  totalCreditLine?: string;

  /**
   * 季度预警额度
   */
  warningQuota?: string;

  /**
   * 预警人手机号
   */
  warningPhone?: string;

  /**
   * 机构号
   */
  deptNo?: string;

  /**
   * 机构名称
   */
  deptName?: string;
}

export interface LoginDpptParams {
  /**
   * 机构号
   */
  deptNo: string;

  /**
   * 机构名称
   */
  deptName: string;

  /**
   * 纳税人识别号
   */
  nsrsbh: string;

  /**
   * 用户名
   */
  username: string;

  /**
   * 密码
   */
  password: string;

  /**
   * 短信验证码
   */
  sms: string;
}

export interface GetFaceImgParams {
  /**
   * 纳税人识别号
   */
  nsrsbh: string;

  /**
   * 用户名
   */
  username: string;
}

export interface GetFaceStateParams {
  /**
   * 纳税人识别号
   */
  nsrsbh: string;

  /**
   * 用户名
   */
  username: string;

  /**
   * 认证ID
   */
  rzid: string;
}

export interface QuotaUpdateParams {
  /**
   * 纳税人识别号
   */
  nsrsbh: string;

  /**
   * 用户名
   */
  username: string;
}