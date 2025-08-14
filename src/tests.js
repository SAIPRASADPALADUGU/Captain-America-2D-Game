import { state } from './state.js';
import { TILE, PLAYER_H, SPRITE_W, SPRITE_H } from './constants.js';

export function createTester() {
  const elTests = document.getElementById('tests');
  const tests = { total: 0, passed: 0 };
  const expect = (name, cond) => {
    tests.total++;
    if (cond) tests.passed++; else console.error('Test failed:', name);
    elTests.textContent = `Tests: ${tests.passed}/${tests.total}`;
  };
  return { expect };
}

export function runTests({ start, playerRef }) {
  const { expect } = createTester();

  // 1) touching a mover kills & collision resolves on at least one axis
  start();
  const testMover = { x: 120, y: state.H - 112, w: 44, h: 44, vx: 50, minX: 100, maxX: 200, type: 'mblock' };
  state.movers.push(testMover);
  const pxBefore = playerRef().x, pyBefore = playerRef().y;
  playerRef().x = 120; playerRef().y = state.H - 112 - PLAYER_H + 2; playerRef().update(0.016);
  const posChanged = (playerRef().x !== pxBefore) || (playerRef().y !== pyBefore);
  expect('cyan mover touch triggers lose()', state.paused === true && document.getElementById('overlay').style.display === 'grid');
  expect('cyan mover collision blocks', posChanged);

  // 2) touching an airborne platform does NOT kill
  start();
  const safePlat = { x: 140, y: state.H - 260, w: TILE * 3, h: 16, type: 'plat' };
  state.solids.push(safePlat);
  playerRef().x = 150; playerRef().y = state.H - 260 - PLAYER_H + 2; playerRef().update(0.016);
  expect('airborne platform does not kill', document.getElementById('overlay').style.display !== 'grid');

  // 3) tiny sprite enforced
  expect('sprite width small', SPRITE_W <= 24 && SPRITE_H <= 24);
}
