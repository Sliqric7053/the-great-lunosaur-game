const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { stripTypeScriptTypes } = require('node:module');
const test = require('node:test');
const read = file => fs.readFileSync(path.join(__dirname, '..', 'src', 'app', file), 'utf8');

function source(file, name) {
  const cleaned = read(file)
    .replace(/^import .*;$/gm, '')
    .replace(/@Component\([\s\S]*?^\}\)/m, '')
    .replace(/^\s*@(?:Injectable\(\)|ViewChild\('[^']+'\)|HostListener\([^\n]*\))\s*/gm, '')
    .replace(/export class /, 'class ');
  return stripTypeScriptTypes(cleaned, { mode: 'transform' }) + '\nthis.' + name + ' = ' + name + ';';
}

test('canvas entry starts, pauses, clears the board, replays and cancels its frame', () => {
  let nextFrame, cancelled;
  const labels = [];
  const ctx = {
    beginPath() {}, arc() {}, fill() {}, fillRect() {},
    fillText(label) { labels.push(label); },
    drawImage(image) { assert.equal(typeof image, 'object'); }
  };
  const globals = vm.createContext({
    HTMLElement: class {},
    requestAnimationFrame(fn) { nextFrame = fn; return 42; },
    cancelAnimationFrame(id) { cancelled = id; }
  });
  vm.runInContext(source('game.service.ts', 'GameService'), globals);
  vm.runInContext(source('app.component.ts', 'AppComponent'), globals);
  const game = new globals.GameService();
  const app = new globals.AppComponent(game, { runOutsideAngular(fn) { fn(); } });
  app.gameScreen = { nativeElement: { getContext: () => ctx } };
  app.ballImage = app.brickImage = { nativeElement: { complete: true, naturalWidth: 10 } };
  app.ngAfterViewInit();
  nextFrame(20);
  assert.ok(labels.includes('Press Space to start'));
  const press = key => app.onKeydown({ key, preventDefault() {} });
  press(' ');
  press('ArrowRight');
  const start = game.paddle;
  nextFrame(36);
  assert.ok(game.paddle > start);
  app.onKeyup({ key: 'ArrowRight' });
  assert.equal(game.right, false);
  app.onBlur();
  assert.equal(game.state, 'paused');
  press(' ');
  game.bricks = [{ x: 100, y: 120 }];
  game.x = 110; game.y = 155; game.vx = 0; game.vy = -320;
  nextFrame(52);
  assert.equal(game.state, 'won');
  assert.equal(game.bricks.length, 0);
  press(' ');
  assert.equal(game.state, 'playing');
  assert.equal(game.bricks.length, 40);
  game.lives = 1;
  game.y = 611;
  game.vy = 320;
  nextFrame(68);
  assert.equal(game.state, 'lost');
  press(' ');
  assert.equal(game.lives, 3);
  assert.equal(game.state, 'playing');
  app.ngOnDestroy();
  assert.equal(cancelled, 42);
});
