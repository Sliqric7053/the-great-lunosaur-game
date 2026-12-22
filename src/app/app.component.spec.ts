import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { GameService } from './game.service';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [AppComponent], providers: [GameService] });
  });

  it('uses the game to move, start and pause from the keyboard', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    app.onKeydown(new KeyboardEvent('keydown', { key: ' ' }));
    expect(app.game.state).toBe('playing');
    app.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(app.game.left).toBe(true);
    app.onKeyup(new KeyboardEvent('keyup', { key: 'ArrowLeft' }));
    expect(app.game.left).toBe(false);
    app.onBlur();
    expect(app.game.state).toBe('paused');
    fixture.destroy();
  });
});
