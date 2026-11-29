import { Page } from '@playwright/test';

export interface RegistroDoAudio {
  /** Se o site já pediu ao navegador para liberar o áudio. */
  destravado: boolean;
  /** Quantas notas o site mandou tocar. */
  notas: number;
}

/**
 * Troca o Web Audio do navegador por um substituto mudo que só anota o que o site
 * pede. Chame antes de abrir a página.
 */
export async function simularAudio(page: Page): Promise<() => Promise<RegistroDoAudio>> {
  await page.addInitScript(() => {
    const registro = { destravado: false, notas: 0 };
    const ajuste = () => ({
      value: 0,
      setValueAtTime() {},
      linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {},
    });
    const no = (extra: object) => ({ ...extra, connect: (destino: unknown) => destino });
    class AudioContextSimulado {
      state = 'suspended';
      currentTime = 0;
      destination = {};
      resume() {
        this.state = 'running';
        registro.destravado = true;
        return Promise.resolve();
      }
      createOscillator() {
        return no({ type: 'sine', frequency: ajuste(), start: () => registro.notas++, stop() {} });
      }
      createGain() {
        return no({ gain: ajuste() });
      }
    }
    Object.assign(window, { AudioContext: AudioContextSimulado, registroDoAudio: registro });
  });
  return () =>
    page.evaluate(() => ({
      ...(window as unknown as { registroDoAudio: RegistroDoAudio }).registroDoAudio,
    }));
}
