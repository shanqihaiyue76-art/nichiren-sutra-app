import { rubyPairs, splitTextPhrases } from "@/lib/rubyPairs";

interface Props {
  /** 経文本文（漢字） */
  text: string;
  /** よみ（ひらがな・任意） */
  reading?: string;
  /** 読みを隠すとき（暗記モードの「読み隠し」など）に読みへ付けるクラス */
  readingClassName?: string;
  /** 本文を隠すときに本文へ付けるクラス */
  textClassName?: string;
}

/**
 * 句ごとに、読みをその句の真上に乗せて表示する（グループルビ）。
 *
 * 句は折り返しの単位でもあるので、行が2段に折り返しても、2段目の句の読みは
 * 2段目の句の真上に来る。読みと句の数が合わない行（読みが一部欠けた陀羅尼
 * など）は、行全体の読みを本文の上にまとめて出す。
 */
export default function RubyText({
  text,
  reading,
  readingClassName = "",
  textClassName = "",
}: Props) {
  const pairs = rubyPairs(text, reading);

  if (pairs) {
    return (
      <span className="ruby-text">
        {pairs.map((p, i) => (
          <span key={i} className="ruby-unit">
            <span className={`ruby-yomi ${readingClassName}`}>{p.reading}</span>
            <span className={`ruby-kanji ${textClassName}`}>{p.text}</span>
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className="ruby-text">
      {reading && (
        <span className={`ruby-yomi ruby-yomi-whole ${readingClassName}`}>
          {reading}
        </span>
      )}
      {splitTextPhrases(text).map((p, i) => (
        <span key={i} className="ruby-unit">
          <span className={`ruby-kanji ${textClassName}`}>{p}</span>
        </span>
      ))}
    </span>
  );
}
