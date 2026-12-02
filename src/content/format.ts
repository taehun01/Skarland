// 한국어 조사 붙이기와 결정적 반복 문구 변주 도우미.

/** 받침을 보고 조사를 붙인다. josa("늑대", "이/가") -> "늑대가" */
export function josa(word: string, pair: "이/가" | "을/를" | "은/는" | "과/와" | "으로/로"): string {
  const [withFinal, without] = pair.split("/");
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return word + without;
  const final = code % 28;
  if (pair === "으로/로") return word + (final === 0 || final === 8 ? without : withFinal);
  return word + (final === 0 ? without : withFinal);
}

/** core RNG를 건드리지 않는 결정적 문구 변주 */
export function vary<T>(list: readonly T[], key: string, n = 0): T {
  let h = n;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}
