import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CONTEUDO, DEPOIMENTOS_CONGELADOS } from '../conteudo/conteudo.token';
import { RegistroDeEasterEggs } from '../easter-eggs/registro';
import { Sons } from '../som/sons';

/** Quanto o dedo precisa andar na horizontal, em px, para virar a página. */
const DESLIZE_MINIMO_PX = 40;

/**
 * A agenda da escola onde a Dhu lê os Depoimentos congelados: a capa com o adesivo do
 * sofá e depois uma página por Depoimento, com a 3×4 colada com fita (ou a inicial) e
 * o nome assinado. No celular cabe uma página por vez, folheada com o dedo; no desktop,
 * as páginas ficam abertas lado a lado. Quantas cabem por vez é decidido pelo CSS
 * (`--por-vez`); as que estão fora de vista ficam inertes.
 *
 * A ponta dobrada da capa esconde o Easter egg "Ohana". Ele não depende dos
 * Depoimentos: está lá mesmo com a agenda em branco.
 */
@Component({
  selector: 'dhu-agenda',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './agenda.html',
  styleUrl: './agenda.css',
  host: {
    '(window:resize)': 'medir()',
  },
})
export class Agenda {
  protected readonly textos = inject(CONTEUDO).depoimentos;
  protected readonly depoimentos = inject(DEPOIMENTOS_CONGELADOS);
  protected readonly ohana = inject(CONTEUDO).easterEggs.ohana;
  protected readonly ohanaAberto = signal(false);
  private readonly registro = inject(RegistroDeEasterEggs);
  private readonly sons = inject(Sons);

  private readonly folhas = viewChild.required<ElementRef<HTMLElement>>('folhas');

  /** A primeira página à vista: 0 é a capa, 1 é o primeiro Depoimento. */
  protected readonly pagina = signal(0);
  private readonly porVez = signal(1);
  private readonly totalDePaginas = this.depoimentos.length + 1;
  /** A última posição possível, sempre no começo de um par de páginas abertas. */
  protected readonly ultima = computed(
    () => Math.floor((this.totalDePaginas - 1) / this.porVez()) * this.porVez(),
  );

  private inicioDoDeslize?: { ponteiro: number; x: number; y: number };

  constructor() {
    afterNextRender(() => this.medir());
  }

  protected aberta(pagina: number): boolean {
    return pagina >= this.pagina() && pagina < this.pagina() + this.porVez();
  }

  protected inicial(nome: string): string {
    return Array.from(nome.trim())[0]?.toLocaleUpperCase('pt-BR') ?? '';
  }

  protected desdobrar(): void {
    this.sons.clicar();
    this.ohanaAberto.set(true);
    this.registro.encontrar('ohana');
  }

  protected folhear(sentido: 1 | -1): void {
    const destino = this.pagina() + sentido * this.porVez();
    this.pagina.set(Math.min(Math.max(destino, 0), this.ultima()));
  }

  protected teclar(evento: KeyboardEvent): void {
    if (evento.key === 'ArrowRight') this.folhear(1);
    else if (evento.key === 'ArrowLeft') this.folhear(-1);
  }

  protected encostar(evento: PointerEvent): void {
    if (!evento.isPrimary) return;
    this.inicioDoDeslize = { ponteiro: evento.pointerId, x: evento.clientX, y: evento.clientY };
  }

  protected soltar(evento: PointerEvent): void {
    const inicio = this.inicioDoDeslize;
    this.inicioDoDeslize = undefined;
    if (inicio?.ponteiro !== evento.pointerId) return;
    const distancia = evento.clientX - inicio.x;
    // Só vale o gesto mais para os lados do que para cima ou para baixo.
    if (Math.abs(distancia) < DESLIZE_MINIMO_PX) return;
    if (Math.abs(distancia) <= Math.abs(evento.clientY - inicio.y)) return;
    // Arrastar para a esquerda vira para a próxima página.
    this.folhear(distancia < 0 ? 1 : -1);
  }

  protected desistir(): void {
    this.inicioDoDeslize = undefined;
  }

  /** Lê do CSS quantas páginas cabem por vez e mantém a agenda aberta num começo de par. */
  protected medir(): void {
    const valor = getComputedStyle(this.folhas().nativeElement).getPropertyValue('--por-vez');
    const porVez = Math.max(1, Number.parseInt(valor, 10) || 1);
    this.porVez.set(porVez);
    this.pagina.set(Math.min(Math.floor(this.pagina() / porVez) * porVez, this.ultima()));
  }
}
