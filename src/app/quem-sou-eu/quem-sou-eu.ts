import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CampoDoQuemSouEu } from '../conteudo/conteudo.model';
import { CONTEUDO } from '../conteudo/conteudo.token';

/** A ordem em que os campos aparecem. */
const CAMPOS: readonly CampoDoQuemSouEu[] = [
  'apelidos',
  'signo',
  'paixoes',
  'musicaDoMomento',
  'frase',
  'humor',
];

/**
 * O "Quem sou eu" da Dhu, como nas páginas pessoais de 2005: rótulo e valor, um por
 * linha, com a amostra roxa ao lado. Campo vazio no conteúdo não aparece.
 */
@Component({
  selector: 'dhu-quem-sou-eu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quem-sou-eu.html',
  styleUrl: './quem-sou-eu.css',
})
export class QuemSouEu {
  private readonly conteudo = inject(CONTEUDO).quemSouEu;

  protected readonly amostra = this.conteudo.amostra;
  protected readonly linhas = CAMPOS.map((campo) => ({
    campo,
    rotulo: this.conteudo.rotulos[campo],
    valor: valorEmTexto(this.conteudo[campo]),
  })).filter((linha) => linha.valor !== '');
}

function valorEmTexto(valor: string | string[]): string {
  const partes = (Array.isArray(valor) ? valor : [valor]).map((parte) => parte.trim());
  return partes.filter((parte) => parte !== '').join(' · ');
}
