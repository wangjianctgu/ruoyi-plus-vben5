const htmlEntityDecoder =
  typeof document === 'undefined' ? null : document.createElement('textarea');

export function decodeHtmlEntities(value: unknown) {
  if (value === undefined || value === null) {
    return '';
  }

  const normalized = String(value);
  if (!normalized.includes('&') || !htmlEntityDecoder) {
    return normalized;
  }

  htmlEntityDecoder.innerHTML = normalized;
  return htmlEntityDecoder.value;
}
