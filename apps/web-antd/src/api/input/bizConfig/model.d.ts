/**
 * 税局接入配置 接口模型
 */
export interface InputBizConfig {
  /** 主键ID */
  id: number;
  /** 纳税人识别号 */
  taxpayerNo: string;
  /** 企业名称 */
  companyName: string;
  /** 业务类型 */
  businessType: string;
  /** 开票服务类型（00:乐企开票 01:其他） */
  serviceType: string;
  /** 乐企平台ID */
  lqId: string;
  /** 乐企密钥 */
  secretKey: string;
  /** 开票能力 */
  issueType: string;
  /** 接入单位平台编号 */
  accessPlatformNo: string;
  /** 电子税局账号 */
  taxAccount: string;
  /** 电子税局密码 */
  taxPassword: string;
  /** 责任人类型（01法定代表人 02财务负责人 03办税员 05管理员 08社保经办人 09开票员 10销售人员） */
  roleType: string;
  /** 数电终端号 */
  terminalNo: string;
  /** 状态（1启用 0停用） */
  configStatus: string;
  /** 备注 */
  remark: string;
  /** 创建时间 */
  createTime: string;
}
