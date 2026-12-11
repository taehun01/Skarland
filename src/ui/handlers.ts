// 화면 버튼이 부르는 손잡이: 화면 상태만 바꾸는 것(메뉴·탭·넘기기)과 게임을 움직이는 것(session.run/keep 으로 감싼다).

import { RESUME_TEXT } from "../content/world";
import { canManualSave } from "../core/infra/save";
import { newCompanion } from "../core/world/companion";
import type { Session } from "./session";
import { writeAutoSave, writeDevMode, writeManualSave } from "./storage";
import type { Handlers } from "./ui-state";

export function makeHandlers(s: Session): Handlers {
  const { ui, run, keep, drawUiOnly } = s;

  const restart = run(() => {
    s.resetUiMemory();
    s.game = s.fresh();
    ui.title = false;
    ui.prologueStep = null;
    ui.pausedInGame = false;
  });

  return {
    play: (f) => run(() => f(s.game))(),
    keep: (f) => keep(() => f(s.game))(),
    recordChoice(label) {
      s.pendingChoice = label;
    },
    title: {
      open() {
        ui.title = true;
        ui.titleView = "menu";
        ui.saveNotice = null;
        ui.prologueStep = null;
        ui.overlay = null;
        ui.pausedInGame = !s.game.state.dead;
        ui.cursor = 0;
        drawUiOnly();
      },
      resume() {
        ui.title = false;
        ui.titleView = "menu";
        ui.saveNotice = null;
        ui.prologueStep = null;
        ui.pausedInGame = false;
        ui.cursor = 0;
        drawUiOnly();
      },
      view(view) {
        ui.titleView = view;
        ui.saveNotice = null;
        ui.cursor = 0;
        drawUiOnly();
      },
      save(slot) {
        if (!canManualSave(s.game.state).ok) return;
        writeManualSave(slot, s.game.state);
        ui.saveNotice = RESUME_TEXT.savedTo(slot + 1);
        drawUiOnly();
      },
      load: (id) => run(() => s.loadSaved(id, s.game.state.dead))(),
      startPrologue() {
        ui.title = false;
        ui.prologueStep = 0;
        if (s.game.state.dead) ui.pausedInGame = false;
        ui.cursor = 0;
        drawUiOnly();
      },
      nextPrologue() {
        if (ui.prologueStep === null) return;
        if (ui.prologueStep < RESUME_TEXT.prologue.length - 1) {
          ui.prologueStep += 1;
          ui.cursor = 0;
          drawUiOnly();
        } else {
          restart();
        }
      },
      backPrologue() {
        ui.prologueStep = null;
        ui.title = true;
        ui.cursor = 0;
        drawUiOnly();
      },
      restart,
    },
    nav: {
      nextLine() {
        s.advanceFrame();
      },
      subMenu(menu) {
        ui.subMenu = menu;
        ui.cursor = 0;
        drawUiOnly();
      },
      overlay(view) {
        ui.overlay = view;
        if (view === "powers") ui.badges.powers = false;
        if (view === "journal") ui.badges.journal = false;
        ui.cursor = 0;
        ui.subRow = 0;
        ui.subCol = -1;
        ui.subSnap = "nav";
        drawUiOnly();
      },
      bagCategory(cat) {
        ui.bagCategory = cat;
        ui.cursor = 0;
        ui.subCol = -1;
        ui.subSnap = "cats";
        drawUiOnly();
      },
      townTab(index) {
        ui.townTab = Math.max(0, index);
        ui.cursor = 0;
        drawUiOnly();
      },
      artView(view) {
        ui.artView = view;
        if (view === "map") ui.overlay = null;
        else if (ui.subMenu === "map") ui.subMenu = null;
        ui.cursor = 0;
        drawUiOnly();
      },
      depart: (to) =>
        run(() => {
          ui.artView = "scene";
          s.game.depart(to);
        })(),
      sidetrip: (id) =>
        run(() => {
          ui.artView = "scene";
          s.game.sidetrip(id);
        })(),
      turnBack: run(() => {
        ui.artView = "scene";
        s.game.turnBack();
      }),
      leaveShop: run(() => {
        ui.subMenu = null;
        s.game.leaveShop();
      }),
    },
    dev: {
      toggle() {
        ui.devMode = !ui.devMode;
        writeDevMode(ui.devMode);
        drawUiOnly();
      },
      skipOpening: run(() => {
        s.resetUiMemory();
        s.game.skipOpening();
      }),
      skipWithIrsa: run(() => {
        s.resetUiMemory();
        if (!s.game.state.flags.includes("hoar:done")) s.game.state.flags.push("hoar:done");
        if (!s.game.state.flags.includes("irsa:joined")) s.game.state.flags.push("irsa:joined");
        s.game.state.companion = newCompanion(s.game.state.at);
        s.game.skipOpening();
        writeAutoSave(s.game.state);
      }),
    },
  };
}
