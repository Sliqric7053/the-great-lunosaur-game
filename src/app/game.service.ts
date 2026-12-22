import { Injectable } from '@angular/core';

interface Brick { x: number; y: number; }

@Injectable()
export class GameService {
  readonly GAME_WIDTH = 800;
  readonly GAME_HEIGHT = 600;
  readonly paddleWidth = 140;
  readonly paddleY = 560;
  readonly radius = 10;
  readonly brickWidth = 74;
  readonly brickHeight = 24;
  state: 'ready' | 'playing' | 'paused' | 'won' | 'lost' = 'ready';
  lives = 3;
  bricks: Brick[] = [];
  paddle = 330;
  left = false;
  right = false;
  x = 400;
  y = 520;
  vx = 200;
  vy = -315;

  constructor() {
    this.reset();
  }

  private resetBall() {
    this.x = this.paddle + this.paddleWidth / 2;
    this.y = this.paddleY - this.radius - 1;
    this.vx = 200;
    this.vy = -315;
  }

  private reset() {
    this.lives = 3;
    this.paddle = (this.GAME_WIDTH - this.paddleWidth) / 2;
    this.left = this.right = false;
    this.bricks = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 10; col++) this.bricks.push({ x: col * 80 + 3, y: row * 30 + 64 });
    }
    this.resetBall();
  }

  start() {
    if (this.state === 'playing') return;
    if (this.state === 'lost' || this.state === 'won') this.reset();
    this.state = 'playing';
  }

  pause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  movePaddle(center: number) {
    this.paddle = Math.max(0, Math.min(this.GAME_WIDTH - this.paddleWidth, center - this.paddleWidth / 2));
  }

  update(seconds: number) {
    if (this.state !== 'playing') return;
    const dt = Math.min(1 / 60, Math.max(0, seconds));
    if (this.left !== this.right) this.movePaddle(this.paddle + this.paddleWidth / 2 + (this.left ? -1 : 1) * 460 * dt);
    const prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < this.radius || this.x > this.GAME_WIDTH - this.radius) {
      this.x = Math.max(this.radius, Math.min(this.GAME_WIDTH - this.radius, this.x));
      this.vx = -this.vx;
    }
    if (this.y < this.radius) {
      this.y = this.radius;
      this.vy = Math.abs(this.vy);
    }
    if (this.vy > 0 && prevY + this.radius <= this.paddleY && this.y + this.radius >= this.paddleY &&
        this.x >= this.paddle - this.radius && this.x <= this.paddle + this.paddleWidth + this.radius) {
      this.y = this.paddleY - this.radius;
      this.vy = -Math.abs(this.vy);
      this.vx = 280 * Math.max(-1, Math.min(1, (this.x - this.paddle) / (this.paddleWidth / 2) - 1));
    }
    if (this.y - this.radius > this.GAME_HEIGHT) {
      this.lives -= 1;
      if (this.lives === 0) this.state = 'lost';
      this.resetBall();
      return;
    }
    const hit = this.bricks.findIndex(b => this.x + this.radius >= b.x && this.x - this.radius <= b.x + this.brickWidth &&
      this.y + this.radius >= b.y && this.y - this.radius <= b.y + this.brickHeight);
    if (hit !== -1) {
      this.bricks.splice(hit, 1);
      this.vy = -this.vy;
      if (this.bricks.length === 0) this.state = 'won';
    }
  }

  draw(ctx: CanvasRenderingContext2D, ball: HTMLImageElement, brick: HTMLImageElement) {
    ctx.fillStyle = '#0c2032';
    ctx.fillRect(0, 0, this.GAME_WIDTH, this.GAME_HEIGHT);
    ctx.fillStyle = '#edc35c';
    ctx.fillRect(this.paddle, this.paddleY, this.paddleWidth, 12);
    for (const b of this.bricks) {
      if (brick.complete && brick.naturalWidth) ctx.drawImage(brick, b.x, b.y, this.brickWidth, this.brickHeight);
      else {
        ctx.fillStyle = '#70c8b1';
        ctx.fillRect(b.x, b.y, this.brickWidth, this.brickHeight);
      }
    }
    if (ball.complete && ball.naturalWidth) {
      ctx.drawImage(ball, this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2);
    } else {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Lives: ' + this.lives + '   Bricks: ' + this.bricks.length, 20, 32);
    if (this.state !== 'playing') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(0, 244, this.GAME_WIDTH, 112);
      ctx.textAlign = 'center';
      ctx.font = '32px sans-serif';
      ctx.fillStyle = '#fff';
      const messages = {ready: 'Press Space to start', paused: 'Paused · press Space to resume',
        won: 'You cleared the board! Press Space to replay', lost: 'Game over · press Space to retry'};
      ctx.fillText(messages[this.state], this.GAME_WIDTH / 2, 310);
    }
  }
}
