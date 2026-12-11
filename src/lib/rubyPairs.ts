/**
 * 経文の本文（漢字）と読み（ひらがな）を、句ごとの組にする。
 *
 * 読みは句単位でしか持っていない（1字ずつの読みは無い）ので、ルビも句単位
 * （グループルビ）にする。句の切れ目は:
 *   - 本文: 全角／半角スペース、または「。」「、」の直後
 *   - 読み: 全角／半角スペース
 * 句の数が本文と読みで一致したときだけ組にする。一致しない行（読みが
 * 一部欠けている陀羅尼など）は null を返し、呼び出し側で行全体の読みを
 * まとめて出す。
 *
 * 正規表現の後読み（?<=）は古い iOS Safari で構文エラーになり画面ごと
 * 落ちるため使わず、1字ずつ見て切る。
 */

export interface RubyPair {
  /** 句の本文（漢字。末尾の「。」「、」を含む） */
  text: string;
  /** 句の読み */
  reading: string;
}

export function splitTextPhrases(s: string): string[] {
  const out: string[] = [];
  let cur = "";
  const flush = () => {
    const t = cur.trim();
    if (t) out.push(t);
    cur = "";
  };
  for (const ch of s) {
    if (ch === "　" || ch === " ") {
      flush();
    } else if (ch === "。" || ch === "、") {
      cur += ch;
      flush();
    } else {
      cur += ch;
    }
  }
  flush();
  return out;
}

export function splitReadingPhrases(s: string): string[] {
  return s
    .split(/[　 ]+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** 句ごとの組。句の数が合わなければ null。 */
export function rubyPairs(text: string, reading?: string): RubyPair[] | null {
  if (!reading) return null;
  const t = splitTextPhrases(text);
  const r = splitReadingPhrases(reading);
  if (t.length === 0 || t.length !== r.length) return null;
  return t.map((p, i) => ({ text: p, reading: r[i] }));
}
