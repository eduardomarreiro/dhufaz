import { Injectable, signal } from '@angular/core';
import { lembrado, lembrar } from '../aparelho/armazenamento';
import { EFEITOS, Efeito, Nota } from './efeitos';

const CHAVE_NO_APARELHO = 'dhufaz.som';
const DESLIGADO = 'desligado';

/**
 * Os efeitos sonoros do site, sintetizados na hora com Web Audio: não há nenhum
 * arquivo de áudio. Só pode ser usado no navegador.
 */
@Injectable({ providedIn: 'root' })
export class Sons {
  private readonly preferencia = signal(lembrado(CHAVE_NO_APARELHO) !== DESLIGADO);
  private contexto?: AudioContext;

  /** Se a Dhu quer ouvir os efeitos. A escolha fica salva no aparelho. */
  readonly ligados = this.preferencia.asReadonly();

  /** Libera o áudio. O navegador só aceita se for chamado de dentro de um toque. */
  destravar(): void {
    if (typeof AudioContext === 'undefined') return;
    this.contexto ??= new AudioContext();
    this.retomar(this.contexto);
  }

  tocar(efeito: Efeito): void {
    const contexto = this.contexto;
    if (!contexto || !this.ligados()) return;
    this.retomar(contexto);
    for (const nota of EFEITOS[efeito]) agendar(contexto, nota);
  }

  /** O clique de um botão: aproveita o toque para liberar o áudio. */
  clicar(): void {
    this.destravar();
    this.tocar('clique');
  }

  alternar(): void {
    const ligar = !this.ligados();
    this.preferencia.set(ligar);
    lembrar(CHAVE_NO_APARELHO, ligar ? 'ligado' : DESLIGADO);
    if (ligar) this.clicar();
  }

  /** O iPhone suspende o áudio quando a página sai da tela. */
  private retomar(contexto: AudioContext): void {
    if (contexto.state !== 'running') void contexto.resume().catch(() => undefined);
  }
}

/** Uma nota com ataque rápido e decaimento até o silêncio. */
function agendar(contexto: AudioContext, nota: Nota): void {
  const inicio = contexto.currentTime + nota.inicio;
  const fim = inicio + nota.duracao;
  const oscilador = contexto.createOscillator();
  const volume = contexto.createGain();
  oscilador.type = nota.onda;
  oscilador.frequency.setValueAtTime(nota.de, inicio);
  oscilador.frequency.exponentialRampToValueAtTime(nota.para ?? nota.de, fim);
  volume.gain.setValueAtTime(0.0001, inicio);
  volume.gain.exponentialRampToValueAtTime(nota.volume, inicio + 0.008);
  volume.gain.exponentialRampToValueAtTime(0.0001, fim);
  oscilador.connect(volume).connect(contexto.destination);
  oscilador.start(inicio);
  oscilador.stop(fim);
}
