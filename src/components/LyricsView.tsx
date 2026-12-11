"use client";

import { useEffect, useRef } from "react";
import type { Track, TimedLine } from "@/lib/track";
import RubyText from "./RubyText";

interface Props {
  track: Track;
  /** フラット配列での現在行インデックス */
  activeIndex: number;
  /** 1行くり返し中の行（フラットインデックス）。くり返していなければ null */
  loopIndex?: number | null;
  /** 行ID → その行に添える注意書き（稽古の要点） */
  cues?: Record<string, string>;
  /** 行タップ：翻訳表示 */
  onSelectLine: (line: TimedLine) => void;
  /** 行ダブルタップ：その行から再生（start未計測なら無視） */
  onSeekLine?: (flatIndex: number) => void;
}

export default function LyricsView({
  track,
  activeIndex,
  loopIndex = null,
  cues,
  onSelectLine,
  onSeekLine,
}: Props) {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const userScrollingRef = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 現在行を中央へ自動スクロール（手動スクロール中は一時停止）
  useEffect(() => {
    if (userScrollingRef.current) return;
    activeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeIndex]);

  // 手動スクロール検知 → 3秒後に自動追従へ復帰
  const handleScroll = () => {
    userScrollingRef.current = true;
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      userScrollingRef.current = false;
    }, 3000);
  };

  let prevSutraId = "";

  return (
    <div className="lyrics" onScroll={handleScroll}>
      <div className="lyrics-spacer" />
      {track.sections.map((section) => {
        const showSutraTitle = section.sutraId !== prevSutraId;
        prevSutraId = section.sutraId;
        return (
          <section key={section.key} className="section">
            {showSutraTitle && (
              <h2 className="sutra-divider">{section.sutraTitle}</h2>
            )}
            <h3 className="section-title">{section.sectionTitle}</h3>
            {section.lines.map((line) => {
              const isActive = line.flatIndex === activeIndex;
              const isLoop = line.flatIndex === loopIndex;
              const cue = cues?.[line.id];
              return (
                <button
                  key={line.id}
                  ref={isActive ? activeRef : null}
                  className={`line ${isActive ? "line-active" : ""} ${isLoop ? "line-loop" : ""}`}
                  onClick={() => onSelectLine(line)}
                  onDoubleClick={() => onSeekLine?.(line.flatIndex)}
                >
                  {/* 読みは句ごとに、その句の真上に出す（RubyText）。
                      折り返しは句の切れ目で起きる（例:「無／量百千万」を防ぐ）。 */}
                  <span className="line-text">
                    <RubyText text={line.text} reading={line.reading} />
                  </span>
                  {cue && <span className="line-cue">{cue}</span>}
                  {isLoop && <span className="line-loop-mark">この行をくり返し中</span>}
                </button>
              );
            })}
          </section>
        );
      })}
      <div className="lyrics-spacer" />
    </div>
  );
}
