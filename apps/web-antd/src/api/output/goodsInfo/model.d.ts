import type { IDS } from '#/api/common';

/**
 * @description: Good interface
 */
export interface Good {
  /**
   * 商品编码
   */
  spbm: string;

  /**
   * 自行编码
   */
  zxbm: string;

  /**
   * 项目名称
   */
  xmmc: string;

  /**
   * 规格型号
   */
  ggxh: string;

  /**
   * 单位
   */
  dw: string;

  /**
   * 单价
   */
  xmdj: string;

  /**
   * 关键字
   */
  keyword: string;

  /**
   * 说明
   */
  des: string;

  /**
   * 商品税目
   */
  spsm: string;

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

  /**
   * 销方
   */
  deptNames: string;

  deptVoList: Array<object>;
}
export interface GoodAuthDept {
  /**
   * 销方
   */
  spbm: string;

  deptIds: Array<IDS>;
}
