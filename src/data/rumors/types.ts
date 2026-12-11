// 마을 소문·인물 한마디 데이터 타입 (data/rumors/ 공용).

import type { FlagCond } from "../../shared/flags";
import type { RegionId } from "../../shared/ids";

export interface RumorDef extends FlagCond {
  town: RegionId;
  /** 고유 인물의 말이면 그 인물 (사람마다 맞는 것 하나만 나온다) */
  person?: string;
  text: string;
}
