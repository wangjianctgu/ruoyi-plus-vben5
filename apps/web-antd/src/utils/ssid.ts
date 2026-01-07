/**
 * 从当前 URL 路径中获取 ssId
 *
 * 例如：
 * - URL: http://localhost:5666/tax/reportData/dafaFill
 * - 一级目录: tax
 * - ssId: TAX
 *
 * @returns 转换为大写的一级目录作为 ssId
 */
export function getSsIdFromPath(): string {
  const path = window.location.pathname;
  // 获取路径的第一段（一级目录）
  const segment = path.split('/').find(Boolean);
  const firstSegment = segment;
  if (firstSegment) {
    return firstSegment.toUpperCase();
  }
  // 如果无法从路径获取，返回默认值
  return 'R1104';
}

/**
 * 从给定路径中提取 ssId
 *
 * @param path - URL 路径
 * @returns 转换为大写的一级目录作为 ssId
 */
export function extractSsIdFromPath(path: string): string {
  const segment = path.split('/').find(Boolean);
  const firstSegment = segment;
  if (firstSegment) {
    return firstSegment.toUpperCase();
  }
  return 'R1104';
}
