// 화면 버튼이 부르는 손잡이: 화면 상태만 바꾸는 것(메뉴·탭·넘기기)과 게임을 움직이는 것(session.run/keep 으로 감싼다).

import { RESUME_TEXT } from "../content/world";
import { canManualSave } from "../core/infra/save";
import { newCompanion } from "../core/world/companion";
import type { Session } from "./session";
import { writeAutoSave, writeDevMode, writeManualSave } from "./storage";
import type { Handlers } from "./ui-state";

export function makeHandlers(s: Session): Handlers {
  const { ui, run, keep, drawUiOnly } = s;
  const handlers: Handlers = {
    play: (f) => run(() => f(s.game))(),
    keep: (f) => keep(() => f(s.game))(),
    onRecordChoice(label) {
      s.pendingChoice = label;
    },
    onToggleDevMode() {
      ui.devMode = !ui.devMode;
      writeDevMode(ui.devMode);
      drawUiOnly();
    },
    onOpenTitle() {
      ui.title = true;
      ui.titleView = "menu";
      ui.saveNotice = null;
      ui.prologueStep = null;
      ui.overlay = null;
      ui.pausedInGame = !s.game.state.dead;
      ui.cursor = 0;
      drawUiOnly();
    },
    onResumeCurrent() {
      ui.title = false;
      ui.titleView = "menu";
      ui.saveNotice = null;
      ui.prologueStep = null;
      ui.pausedInGame = false;
      ui.cursor = 0;
      drawUiOnly();
    },
    onStartPrologue() {
      ui.title = false;
      ui.prologueStep = 0;
      if (s.game.state.dead) ui.pausedInGame = false;
      ui.cursor = 0;
      drawUiOnly();
    },
    onPrologueNext() {
      if (ui.prologueStep === null) return;
      if (ui.prologueStep < RESUME_TEXT.prologue.length - 1) {
        ui.prologueStep += 1;
        ui.cursor = 0;
        drawUiOnly();
      } else {
        handlers.onRestart();
      }
    },
    onPrologueBack() {
      ui.prologueStep = null;
      ui.title = true;
      ui.cursor = 0;
      drawUiOnly();
    },
    onNextLine() {
      const beat = s.currentBeat();
      const last = Math.max(0, beat.lines.length - 1);
      if (ui.storyIndex < last) {
        ui.storyIndex += 1;
        ui.cursor = 0;
        ui.fx = s.lineFx(ui.storyIndex);
        s.draw();
        return;
      }
      if (ui.beatIndex < ui.beats.length - 1) {
        if (beat.lines.length) {
          s.pushHistory({ lines: beat.lines });
        }
        ui.beatIndex += 1;
        ui.storyIndex = 0;
        ui.cursor = 0;
        ui.fx = s.lineFx(0);
        s.draw();
      }
    },
    onTitleView(view) {
      ui.titleView = view;
      ui.saveNotice = null;
      ui.cursor = 0;
      drawUiOnly();
    },
    onSaveSlot(slot) {
      if (!canManualSave(s.game.state).ok) return;
      writeManualSave(slot, s.game.state);
      ui.saveNotice = RESUME_TEXT.savedTo(slot + 1);
      drawUiOnly();
    },
    onLoadSlot: (id) => run(() => s.loadSaved(id, s.game.state.dead))(),
    onSkipOpening: run(() => {
      s.resetUiMemory();
      s.game.skipOpening();
    }),
    onSkipWithIrsa: run(() => {
      s.resetUiMemory();
      s.game.skipOpening();
      if (!s.game.state.flags.includes("chest:done")) s.game.state.flags.push("chest:done");
      if (!s.game.state.flags.includes("irsa:joined")) s.game.state.flags.push("irsa:joined");
      s.game.state.companion = newCompanion(s.game.state.at);
      writeAutoSave(s.game.state);
    }),
    onWordMenu(open) {
      ui.wordMenu = open;
      ui.cursor = 0;
      drawUiOnly();
    },
    onSidetrip: (id) =>
      run(() => {
        ui.artView = "scene";
        s.game.sidetrip(id);
      })(),
    onDepart: (to) =>
      run(() => {
        ui.artView = "scene";
        s.game.depart(to);
      })(),
    onTurnBack: run(() => {
      ui.artView = "scene";
      s.game.turnBack();
    }),
    onBoardMenu(open) {
      ui.boardMenu = open;
      ui.cursor = 0;
      drawUiOnly();
    },
    onOverlay(view) {
      ui.overlay = view;
      if (view === "powers") ui.badges.powers = false;
      if (view === "journal") ui.badges.journal = false;
      ui.cursor = 0;
      ui.subRow = 0;
      ui.subCol = -1;
      ui.subSnap = "nav";
      drawUiOnly();
    },
    onBagCategory(cat) {
      ui.bagCategory = cat;
      ui.cursor = 0;
      ui.subCol = -1;
      ui.subSnap = "cats";
      drawUiOnly();
    },
    onTownTab(index) {
      ui.townTab = Math.max(0, index);
      ui.cursor = 0;
      drawUiOnly();
    },
    onArtView(view) {
      ui.artView = view;
      if (view === "map") ui.overlay = null;
      ui.cursor = 0;
      drawUiOnly();
    },
    onMapMenu(open) {
      ui.mapMenu = open;
      ui.cursor = 0;
      drawUiOnly();
    },
    onItemMenu(open) {
      ui.itemMenu = open;
      ui.cursor = 0;
      drawUiOnly();
    },
    onRuneMenu(open) {
      ui.runeMenu = open;
      ui.cursor = 0;
      drawUiOnly();
    },
    onSellMenu(open) {
      ui.sellMenu = open;
      ui.cursor = 0;
      drawUiOnly();
    },
    onLeaveShop: run(() => {
      ui.sellMenu = false;
      s.game.leaveShop();
    }),
    onRestart: run(() => {
      s.resetUiMemory();
      s.game = s.fresh();
      ui.title = false;
      ui.prologueStep = null;
      ui.pausedInGame = false;
    }),
  };
  return handlers;
}
