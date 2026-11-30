// 화면 버튼이 부르는 손잡이: 화면 상태만 바꾸는 것(메뉴·탭·넘기기)과 게임을 움직이는 것(session.run/keep 으로 감싼다).

import { RESUME_TEXT } from "../content/text";
import { newCompanion } from "../core/companion";
import type { Session } from "./session";
import { writeDevMode, writeSave } from "./storage";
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
      ui.prologueStep = null;
      ui.pausedInGame = !s.game.state.dead;
      ui.cursor = 0;
      drawUiOnly();
    },
    onResumeCurrent() {
      ui.title = false;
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
    onSkipLines() {
      const beat = s.currentBeat();
      const last = Math.max(0, beat.lines.length - 1);
      if (ui.storyIndex < last) {
        ui.storyIndex = last;
        ui.cursor = 0;
        ui.fx = s.lineFx(ui.storyIndex);
        s.draw();
      }
    },
    onContinue: run(() => s.continueSaved(s.game.state.dead)),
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
      writeSave(s.game.state);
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
    onBoardMenu(open) {
      ui.boardMenu = open;
      ui.cursor = 0;
      drawUiOnly();
    },
    onSideTab(tab) {
      ui.sideTab = tab;
      if (tab === "powers") ui.badges.powers = false;
      if (tab === "journal") ui.badges.journal = false;
      drawUiOnly();
    },
    onArtView(view) {
      ui.artView = view;
      drawUiOnly();
    },
    onLogOpen(open) {
      ui.logOpen = open;
      drawUiOnly();
    },
    onDungeonMap(open) {
      ui.dungeonMapOpen = open;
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
