import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RastreadorDeAcessos } from '../acessos/rastreador';
import type { GrupoPorVisitante, PeriodoRelatorio, RelatorioAcessos } from './painel.modelos';

const PARAMETRO_CHAVE = 'chave';
const CHAVE_SESSAO = 'dhufaz.painel.chave';

const FORMATADOR_BRASILIA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

@Component({
  selector: 'dhu-painel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  templateUrl: './painel.html',
  styleUrl: './painel.css',
})
export class Painel {
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly rastreador = inject(RastreadorDeAcessos);

  private chave: string | null = null;

  protected readonly periodos: readonly { valor: PeriodoRelatorio; rotulo: string }[] = [
    { valor: '24h', rotulo: '24h' },
    { valor: '7d', rotulo: '7d' },
    { valor: '30d', rotulo: '30d' },
    { valor: 'tudo', rotulo: 'Tudo' },
  ];

  protected readonly autorizado = signal(false);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly relatorio = signal<RelatorioAcessos | null>(null);

  protected readonly periodo = signal<PeriodoRelatorio>('tudo');
  protected readonly incluirPrevias = signal(false);
  protected readonly incluirIgnorados = signal(false);

  protected readonly filtroRegiao = signal<string | null>(null);
  protected readonly filtroVisitante = signal<string | null>(null);

  protected readonly editandoVisitanteId = signal<string | null>(null);
  protected readonly rascunhoApelido = signal('');
  protected readonly salvandoVisitanteId = signal<string | null>(null);

  protected readonly aparelhoIgnorado = signal(false);

  protected readonly rotuloFiltroRegiao = computed(() => {
    const chave = this.filtroRegiao();
    if (!chave) {
      return null;
    }
    return this.relatorio()?.porRegiao.find((g) => g.chave === chave)?.rotulo ?? chave;
  });

  protected readonly rotuloFiltroVisitante = computed(() => {
    const id = this.filtroVisitante();
    if (!id) {
      return null;
    }
    return this.relatorio()?.porVisitante.find((g) => g.visitanteId === id)?.nome ?? id;
  });

  protected readonly acessosFiltrados = computed(() => {
    const lista = this.relatorio()?.acessos ?? [];
    const regiao = this.filtroRegiao();
    const visitante = this.filtroVisitante();
    return lista.filter((item) => {
      if (regiao !== null && item.chaveRegiao !== regiao) {
        return false;
      }
      if (visitante !== null && item.visitanteId !== visitante) {
        return false;
      }
      return true;
    });
  });

  constructor() {
    afterNextRender(() => {
      this.aparelhoIgnorado.set(this.rastreador.aparelhoIgnorado());
      const chaveUrl = this.rota.snapshot.queryParamMap.get(PARAMETRO_CHAVE);
      if (chaveUrl !== null) {
        // Remove a chave da barra de endereço imediatamente para não deixá-la no histórico.
        void this.router.navigate([], {
          queryParams: { [PARAMETRO_CHAVE]: null },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      }

      const token = chaveUrl?.trim() || this.lerSessao() || null;
      if (!token) {
        this.redirecionarParaInicio();
        return;
      }

      this.chave = token;
      void this.carregarRelatorio();
    });
  }

  protected async carregarRelatorio(): Promise<void> {
    if (!this.chave) {
      this.redirecionarParaInicio();
      return;
    }

    this.carregando.set(true);
    this.erro.set(null);

    const params = new URLSearchParams({
      periodo: this.periodo(),
      previas: this.incluirPrevias() ? '1' : '0',
      ignorados: this.incluirIgnorados() ? '1' : '0',
    });

    try {
      const resposta = await fetch(`/api/relatorio?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.chave}`,
        },
        cache: 'no-store',
      });

      if (resposta.status === 401 || (!resposta.ok && !this.autorizado())) {
        this.limparSessao();
        this.chave = null;
        this.autorizado.set(false);
        this.redirecionarParaInicio();
        return;
      }

      if (!resposta.ok) {
        this.erro.set('Não foi possível atualizar o relatório agora.');
        return;
      }

      const dados = (await resposta.json()) as RelatorioAcessos;
      this.salvarSessao(this.chave);
      this.relatorio.set(dados);
      this.autorizado.set(true);
      this.limparFiltrosOrfaos(dados);
    } catch {
      if (!this.autorizado()) {
        this.limparSessao();
        this.chave = null;
        this.redirecionarParaInicio();
        return;
      }
      this.erro.set('Falha de conexão ao buscar os dados.');
    } finally {
      this.carregando.set(false);
    }
  }

  protected selecionarPeriodo(periodo: PeriodoRelatorio): void {
    if (this.periodo() === periodo) {
      return;
    }
    this.periodo.set(periodo);
    void this.carregarRelatorio();
  }

  protected alternarPrevias(): void {
    this.incluirPrevias.update((atual) => !atual);
    void this.carregarRelatorio();
  }

  protected alternarIgnorados(): void {
    this.incluirIgnorados.update((atual) => !atual);
    void this.carregarRelatorio();
  }

  protected alternarFiltroRegiao(chave: string): void {
    this.filtroRegiao.update((atual) => (atual === chave ? null : chave));
  }

  protected alternarFiltroVisitante(visitanteId: string): void {
    this.filtroVisitante.update((atual) => (atual === visitanteId ? null : visitanteId));
  }

  protected limparFiltros(): void {
    this.filtroRegiao.set(null);
    this.filtroVisitante.set(null);
  }

  protected abrirEdicaoApelido(visitante: GrupoPorVisitante): void {
    this.editandoVisitanteId.set(visitante.visitanteId);
    this.rascunhoApelido.set(visitante.apelido ?? '');
  }

  protected cancelarEdicaoApelido(): void {
    this.editandoVisitanteId.set(null);
    this.rascunhoApelido.set('');
  }

  protected async salvarApelido(visitanteId: string): Promise<void> {
    const apelidoLimpo = this.rascunhoApelido().trim();
    const ok = await this.atualizarVisitante({
      visitanteId,
      apelido: apelidoLimpo.length > 0 ? apelidoLimpo : null,
    });
    if (ok) {
      this.cancelarEdicaoApelido();
      await this.carregarRelatorio();
    }
  }

  protected async alternarIgnorarVisitante(visitante: GrupoPorVisitante): Promise<void> {
    const ok = await this.atualizarVisitante({
      visitanteId: visitante.visitanteId,
      ignorado: !visitante.ignorado,
    });
    if (ok) {
      await this.carregarRelatorio();
    }
  }

  protected alternarIgnorarEsteAparelho(): void {
    const proximo = !this.aparelhoIgnorado();
    this.rastreador.definirAparelhoIgnorado(proximo);
    this.aparelhoIgnorado.set(proximo);
  }

  protected sair(): void {
    this.limparSessao();
    this.chave = null;
    this.autorizado.set(false);
    this.relatorio.set(null);
    this.redirecionarParaInicio();
  }

  protected formatarDataHora(iso: string | null): string {
    if (!iso) {
      return '—';
    }
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) {
      return '—';
    }
    return FORMATADOR_BRASILIA.format(data);
  }

  protected rotuloTela(tela: 'contagem-regressiva' | 'perfil'): string {
    return tela === 'perfil' ? 'Perfil' : 'Contagem regressiva';
  }

  private async atualizarVisitante(payload: {
    visitanteId: string;
    apelido?: string | null;
    ignorado?: boolean;
  }): Promise<boolean> {
    if (!this.chave) {
      this.redirecionarParaInicio();
      return false;
    }

    this.salvandoVisitanteId.set(payload.visitanteId);
    this.erro.set(null);
    try {
      const resposta = await fetch('/api/relatorio', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${this.chave}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        cache: 'no-store',
      });

      if (resposta.status === 401) {
        this.sair();
        return false;
      }

      if (!resposta.ok) {
        this.erro.set('Não foi possível salvar a alteração do visitante.');
        return false;
      }
      return true;
    } catch {
      this.erro.set('Falha de conexão ao salvar o visitante.');
      return false;
    } finally {
      this.salvandoVisitanteId.set(null);
    }
  }

  private limparFiltrosOrfaos(dados: RelatorioAcessos): void {
    const regiao = this.filtroRegiao();
    if (regiao && !dados.porRegiao.some((g) => g.chave === regiao)) {
      this.filtroRegiao.set(null);
    }
    const visitante = this.filtroVisitante();
    if (visitante && !dados.porVisitante.some((g) => g.visitanteId === visitante)) {
      this.filtroVisitante.set(null);
    }
  }

  private redirecionarParaInicio(): void {
    void this.router.navigateByUrl('/', { replaceUrl: true });
  }

  private lerSessao(): string | null {
    try {
      return sessionStorage.getItem(CHAVE_SESSAO);
    } catch {
      return null;
    }
  }

  private salvarSessao(token: string): void {
    try {
      sessionStorage.setItem(CHAVE_SESSAO, token);
    } catch {
      // Sem sessionStorage a chave continua válida apenas nesta aba/memória.
    }
  }

  private limparSessao(): void {
    try {
      sessionStorage.removeItem(CHAVE_SESSAO);
    } catch {
      // Nada a fazer.
    }
  }
}
