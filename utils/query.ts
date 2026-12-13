/** query / scene 参数解析。scene 是扫码进入时微信给的原始值（已做一次 URL 编码）。 */
export function parseQueryString(qs: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!qs) return out;
  for (const pair of qs.split('&')) {
    if (!pair) continue;
    const idx = pair.indexOf('=');
    if (idx < 0) {
      out[safeDecode(pair)] = '';
    } else {
      out[safeDecode(pair.slice(0, idx))] = safeDecode(pair.slice(idx + 1));
    }
  }
  return out;
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * 解析 scene：桌码里通常编码为 "t=<qrToken>" 或 "storeId=..&t=.." 的 query 串；
 * 也兼容整串就是 token 的简单形式。
 */
export function parseScene(scene?: string): Record<string, string> {
  if (!scene) return {};
  const decoded = safeDecode(scene);
  if (decoded.includes('=') || decoded.includes('&')) return parseQueryString(decoded);
  return { t: decoded };
}
