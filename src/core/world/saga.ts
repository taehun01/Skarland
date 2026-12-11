// 메인 이야기 고정 장면 열기(03 G8). 끝("end")과 선택 처리는 core/actions/story.ts.

import { IRSA_TEXT } from "../../data/irsa/lines";
import { sagaScene } from "../../data/main";
import type { FrameCue } from "../../shared/cues";
import { mark, meets } from "../../shared/flags";
import { learnLetters } from "../character/letters";
import type { Run } from "../context";
import { noteClue } from "../run";
import { clearStory, pushLine, pushLines, toFrameCue } from "../timeline";
import { activeClues } from "./clues";
import { stageOf, withMe } from "./companion";

/**
 * 메인 이야기 고정 장면에 들어선다 (03 G8, "end" 이외).
 * append 가 true 면 앞 장면 결과 줄 뒤에 이어서 기록한다.
 */
export function openSaga(run: Run, id: string, append = false, before = activeClues(run.state.flags)) {
  const { state } = run;
  if (!append) clearStory(run);
  const sc = sagaScene(id);
  state.saga = { scene: id };

  let activeCue: FrameCue | undefined;
  let lettersDone = false;

  for (let i = 0; i < sc.lines.length; i++) {
    const scCue = sc.cues?.[i];
    if (scCue) {
      const nextCue = toFrameCue(scCue);
      if (nextCue) activeCue = { ...activeCue, ...nextCue };
      if (scCue.apply === "letters" && sc.letters && !lettersDone) {
        lettersDone = true;
        pushLine(run, sc.lines[i], activeCue);
        pushLines(run, learnLetters(state.flags, sc.letters), activeCue);
        continue;
      }
    }
    pushLine(run, sc.lines[i], activeCue);
  }
  for (const x of sc.extra ?? []) if (meets(x, state.flags)) pushLines(run, x.text, activeCue);
  const c = withMe(state);
  if (c && sc.irsa) {
    const irsaCue = toFrameCue(sc.irsaCue);
    if (irsaCue) activeCue = { ...activeCue, ...irsaCue };
    const line = stageOf(c, state.flags) >= 2 ? sc.irsa.near : sc.irsa.say;
    pushLine(run, line.includes("이르사") ? line : `${IRSA_TEXT.speaks} ${line}`, activeCue);
  }
  if (sc.marks) mark(state.flags, ...sc.marks);
  if (sc.letters && !lettersDone) pushLines(run, learnLetters(state.flags, sc.letters), activeCue);
  noteClue(run, before, activeCue);
}
