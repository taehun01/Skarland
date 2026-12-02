// 브라우저 입구: 화면 세션을 만들고 손잡이·키 조작을 이어 첫 화면을 그린다.

import { makeHandlers } from "./ui/handlers";
import { bindKeys } from "./ui/input/keys";
import { createSession } from "./ui/session";

const app = document.querySelector<HTMLDivElement>("#app")!;

// 주소에 ?seed=123 을 붙이면 같은 판을 다시 볼 수 있다 (버그 재현용, 저장은 무시하고 새 판)
const urlSeed = Number(new URLSearchParams(location.search).get("seed"));
const fixedSeed = Number.isInteger(urlSeed) && urlSeed > 0 ? urlSeed : null;

const session = createSession(app, fixedSeed);
const handlers = makeHandlers(session);
session.handlers = handlers;
bindKeys(session, handlers);
session.draw();
