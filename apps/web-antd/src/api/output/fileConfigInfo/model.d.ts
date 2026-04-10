import type { IDS, PageQuery } from '#/api/common';

/**
 * @description: 文件配置管理接口
 */
export interface OutputFileConfigInfo {
  /**
   * ID主键
   */
  fileConfigId?: number;

  /**
   * 名称
   */
  name?: string;

  /**
   * 服务器IP
   */
  ip?: string;

  /**
   * 服务器端口
   */
  port?: string;

  /**
   * 服务器环境类型（dev开发环境 test测试环境 uat测试环境 prod生产环境）
   */
  serverEnvType?: string;

  /**
   * 文件地址
   */
  cvsFilesPath?: string;

  /**
   * 文件挂载地址
   */
  outputFilesPath?: string;

  /**
   * 是否启用（0=否,1=是）
   */
  isEnable?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 创建者
   */
  createBy?: number;

  /**
   * 创建时间
   */
  createTime?: string;

  /**
   * 更新者
   */
  updateBy?: number;

  /**
   * 更新时间
   */
  updateTime?: string;
}

export interface OutputFileConfigInfoQuery extends PageQuery {
  /**
   * 名称
   */
  name?: string;

  /**
   * 服务器IP
   */
  ip?: string;

  /**
   * 服务器端口
   */
  port?: string;

  /**
   * 服务器环境类型
   */
  serverEnvType?: string;

  /**
   * 是否启用
   */
  isEnable?: string;
}