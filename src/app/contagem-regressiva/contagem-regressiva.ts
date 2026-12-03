import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CONTEUDO } from '../conteudo/conteudo.token';
import { ABERTURA_DO_PERFIL, Relogio } from '../relogio/relogio';
import { tempoRestante } from './tempo-restante';

interface Bloco {
  valor: string;
  fantasma: string;
  rotulo: string;
}

/** O que o site mostra antes da abertura do Perfil: quanto falta, em dígitos de LCD. */
@Component({
  selector: 'dhu-contagem-regressiva',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contagem-regressiva.html',
  styleUrl: './contagem-regressiva.css',
})
export class ContagemRegressiva {
  protected readonly titulo = inject(CONTEUDO).contagemRegressiva.titulo;
  private readonly relogio = inject(Relogio);

  private readonly restante = computed(() =>
    tempoRestante(this.relogio.agora(), ABERTURA_DO_PERFIL),
  );

  protected readonly blocos = computed<Bloco[]>(() => {
    const { dias, horas, minutos } = this.restante();
    return [bloco(dias, palavra(dias, 'dia', 'dias')), bloco(horas, 'h'), bloco(minutos, 'min')];
  });

  protected readonly descricao = computed(() => {
    const { dias, horas, minutos } = this.restante();
    return (
      `em ${quantidade(dias, 'dia', 'dias')}, ` +
      `${quantidade(horas, 'hora', 'horas')} e ${quantidade(minutos, 'minuto', 'minutos')}`
    );
  });
}

function bloco(numero: number, rotulo: string): Bloco {
  const valor = String(numero).padStart(2, '0');
  return { valor, fantasma: '8'.repeat(valor.length), rotulo };
}

function palavra(numero: number, singular: string, plural: string): string {
  return numero === 1 ? singular : plural;
}

function quantidade(numero: number, singular: string, plural: string): string {
  return `${numero} ${palavra(numero, singular, plural)}`;
}
