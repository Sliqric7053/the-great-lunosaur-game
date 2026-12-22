import { AfterViewInit, Component, ElementRef, HostListener, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { GameService } from './game.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameScreen') gameScreen: ElementRef;
  @ViewChild('ballImage') ballImage: ElementRef;
  @ViewChild('brickImage') brickImage: ElementRef;
  private frame = 0;
  private lastTime = 0;

  constructor(public game: GameService, private zone: NgZone) {}

  ngAfterViewInit() {
    const canvas = this.gameScreen.nativeElement as HTMLCanvasElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.zone.runOutsideAngular(() => {
      const loop = (timestamp: number) => {
        this.game.update(this.lastTime ? (timestamp - this.lastTime) / 1000 : 0);
        this.lastTime = timestamp;
        this.game.draw(ctx, this.ballImage.nativeElement, this.brickImage.nativeElement);
        this.frame = requestAnimationFrame(loop);
      };
      this.frame = requestAnimationFrame(loop);
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.frame);
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey ||
        (event.target instanceof HTMLElement && event.target.tagName === 'BUTTON')) return;
    if (event.key === 'ArrowLeft') this.game.left = true;
    else if (event.key === 'ArrowRight') this.game.right = true;
    else if (event.key === ' ' && !event.repeat) this.game.start();
    else if (event.key === 'Escape' && !event.repeat) this.game.pause();
    else return;
    event.preventDefault();
  }

  @HostListener('window:keyup', ['$event'])
  onKeyup(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') this.game.left = false;
    if (event.key === 'ArrowRight') this.game.right = false;
  }

  @HostListener('window:blur')
  onBlur() {
    this.game.left = this.game.right = false;
    if (this.game.state === 'playing') this.game.pause();
  }

  onPointer(event: PointerEvent) {
    const canvas = this.gameScreen.nativeElement as HTMLCanvasElement;
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width && this.game.state === 'playing') {
      this.game.movePaddle((event.clientX - bounds.left) * canvas.width / bounds.width);
    }
  }
}
