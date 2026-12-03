import { ChangeDetectionStrategy, Component } from '@angular/core';

/** O Perfil da Dhu. Por enquanto, só a casca. */
@Component({
  selector: 'dhu-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<main class="perfil"><h1>Perfil</h1></main>`,
  styles: `
    .perfil {
      min-height: 100svh;
      display: grid;
      place-content: center;
      padding: env(safe-area-inset-top) 1rem env(safe-area-inset-bottom);
    }
    h1 {
      margin: 0;
      font-family: var(--fonte-display);
      font-weight: 400;
      font-size: clamp(3rem, 15vw, 5.5rem);
    }
  `,
})
export class Perfil {}
