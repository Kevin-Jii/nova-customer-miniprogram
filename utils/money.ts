/** 金额工具：全局金额一律整数「分」，展示时才转元，禁止浮点参与金额计算。 */
export function formatYuan(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const yuan = Math.floor(abs / 100);
  const fen = abs % 100;
  return `${sign}¥${yuan}.${fen.toString().padStart(2, '0')}`;
}

/** 仅数字部分（不带 ¥），给价格组件分段渲染用 */
export function yuanText(cents: number): string {
  return formatYuan(cents).replace('¥', '');
}
