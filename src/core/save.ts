// 저장 형식 (F6). 게임 상태를 그대로 JSON 으로 적고, 형식 버전을 같이 적는다.
// 저장은 1칸이고 자동으로만 한다 (마을에 닿을 때, 여관에서 잘 때). 어디에 적을지는 화면 쪽(ui/storage.ts)이 정한다.
// 불러오면 무작위 결과는 새로 굴린다: 상태만 되살리고 난수는 새 시드로 시작한다 (game.ts resumeGame).

import { syncCompanion } from "./companion";
import type { GameState } from "./state";
import { isWeather } from "./weather";

/** 상태 모양이 바뀌면 올린다. 옛 버전은 migrate 로 고쳐 읽고, 모르는 버전은 읽지 않는다.
 *  1 → 2 (03 G1): 표식 칸(flags)이 생겼다. 옛 저장은 빈 표식으로 읽는다
 *  2 → 3 (03 G7): 동료 칸(companion)이 생겼다. 이미 이르사가 합류했으면(irsa:joined) 막 합류한 모습으로 읽는다
 *  3 → 4 (03 G6): 형제단 칸(brotherhood)과 회관 화면(hall)이 생겼다. 옛 저장은 아직 안 든 모습으로 읽는다
 *  4 → 5 (03 G8·G10): 메인 이야기 장면 칸(saga)과 형제단의 지킨 일 수(brotherhood.kept)가 생겼다. 옛 저장은 장면 없이, 지킨 일 0 으로 읽는다
 *  5 → 6: 낮밤 시계 칸(clock)이 생겼다. 옛 저장은 낮(0)으로 읽는다
 *  6 → 7: 던전이 방 트리로 바뀌었다. 옛 던전은 입구 밖에서 이어 간다
 *  7 → 8: 눈 날씨 칸(weather)이 생겼다. 옛 저장은 잔눈("snow")으로 읽는다 */
export const SAVE_VERSION = 8;

/** 옛 버전 상태를 지금 모양으로 고친다 */
function migrate(version: number, s: Partial<GameState>): void {
  if (version < 2) s.flags = [];
  if (version < 3) {
    s.companion = null;
    if (Array.isArray(s.flags) && s.at) syncCompanion(s as GameState);
  }
  if (version < 4) {
    s.brotherhood = null;
    s.hall = false;
  }
  if (version < 5) {
    s.saga = null;
    if (s.brotherhood) s.brotherhood.kept = 0;
  }
  if (version < 6) {
    s.clock = 0;
  }
  if (version < 7 && s.dungeon) {
    s.dungeon = null;
    s.battle = null;
    s.event = null;
    s.saga = null;
    s.choices = [];
  }
  if (version < 8) {
    s.weather = "snow";
  }
}

export interface SaveFile {
  version: number;
  /** 저장한 때 (화면에 보여 주기용, ms) */
  savedAt: number;
  state: GameState;
}

export function serialize(state: GameState, now = Date.now()): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now, state };
  return JSON.stringify(file);
}

/** 저장 글을 읽는다. 깨졌거나 모르는 버전이면 null. 옛 버전은 지금 모양으로 고쳐서 돌려준다 */
export function deserialize(text: string | null): SaveFile | null {
  if (!text) return null;
  try {
    const file = JSON.parse(text) as Partial<SaveFile>;
    const v = file.version;
    if (typeof v !== "number" || v < 1 || v > SAVE_VERSION || !file.state || typeof file.savedAt !== "number") return null;
    const s = file.state;
    migrate(v, s);
    file.version = SAVE_VERSION;
    // 최소한의 모양 확인: 이게 없으면 게임을 이어 갈 수 없다
    if (!s.player || typeof s.player.hp !== "number" || !s.at || !Array.isArray(s.quests) || !s.tally || !Array.isArray(s.flags) || s.companion === undefined || s.brotherhood === undefined || s.saga === undefined || typeof s.clock !== "number" || !isWeather(s.weather)) return null;
    return file as SaveFile;
  } catch {
    return null;
  }
}
