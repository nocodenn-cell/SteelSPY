// Animações do site. Regras:
// - O HTML já sai no estado final: sem JS ou com "reduzir movimento", tudo fica legível.
// - Só animamos transform/opacity (fluido no celular).
// - Nada de pin no celular: a barra de endereço muda a altura da tela e o pin "pula".
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { linkWhatsApp } from "../config";

gsap.registerPlugin(ScrollTrigger);
// No celular, a barra de endereço some/aparece ao rolar; não recalcular por isso.
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) =>
  raiz.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) =>
  Array.from(raiz.querySelectorAll<T>(sel));

const numero = (v: number, casas = 0) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const reais = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// "?animar=1" força as animações mesmo com "reduzir movimento" ligado no sistema
// (útil para revisar o site num Windows com efeitos de animação desligados).
const FORCAR = new URLSearchParams(location.search).has("animar");
const MQ_ANIMAR = FORCAR ? "all" : "(prefers-reduced-motion: no-preference)";

// ---------------------------------------------------------------- sempre ativo
calculadora();
barraCtaCelular();
fluxoPassoAtivo();

// ------------------------------------------------- só com movimento permitido
const mm = gsap.matchMedia();
mm.add(
  { animar: MQ_ANIMAR, desktop: "(min-width: 1024px)" },
  (ctx) => {
    const { animar } = ctx.conditions as { animar: boolean; desktop: boolean };
    if (!animar) return; // estados finais já estão no HTML
    entradaHero();
    videoAnalise();
    scannerComparativo();
    contagemIA();
    linhaFluxo();
    contadores();
    revelarAoRolar();
  },
);

// Fontes/imagens podem mudar alturas depois do load.
window.addEventListener("load", () => ScrollTrigger.refresh());

// ============================================================================

/** Economiza bateria: animação em loop só roda com o elemento na tela. */
function pausarForaDaTela(alvo: Element, tl: gsap.core.Timeline) {
  ScrollTrigger.create({
    trigger: alvo,
    start: "top bottom",
    end: "bottom top",
    onToggle: (st) => (st.isActive ? tl.resume() : tl.pause()),
  });
}

function entradaHero() {
  gsap.from("[data-hero-item]", {
    autoAlpha: 0,
    y: 24,
    duration: 0.7,
    stagger: 0.09,
    ease: "power3.out",
  });
}

/**
 * "Vídeo" do topo: em cada foto real, a varredura passa, as pontas das barras vão sendo
 * marcadas e o contador sobe; depois a contagem é comparada com o pedido e a nota fiscal.
 * Repete. As caixas já vêm ordenadas da esquerda para a direita (src/data/analise.json).
 */
function videoAnalise() {
  const raiz = $("[data-video-analise]");
  if (!raiz) return;
  const cenas = $$("[data-video-cena]", raiz);
  const varredura = $("[data-video-varredura]", raiz)!;
  const contador = $("[data-video-contador]", raiz)!;
  const status = $("[data-video-status]", raiz)!;
  const clipe = $("[data-video-clipe]", raiz)!;
  const pedido = $("[data-video-pedido]", raiz)!;
  const nota = $("[data-video-nota]", raiz)!;
  const bitolas = $$("[data-video-bitola]", raiz);
  const celQtd = $('[data-video-celula="qtd"]', raiz)!;
  const celBitola = $('[data-video-celula="bitola"]', raiz)!;
  const veredito = $("[data-video-veredito]", raiz)!;
  const titulo = $("[data-video-titulo]", raiz)!;
  const texto = $("[data-video-texto]", raiz)!;
  const progresso = $("[data-video-progresso]", raiz)!;
  const botao = $<HTMLButtonElement>("[data-video-botao]", raiz);

  const CENA = 7.6; // segundos por foto
  const VARRE = 2.8; // duração da varredura
  const LARGURA = 960; // largura do viewBox das caixas

  gsap.set(cenas, { autoAlpha: 0 });
  const tl = gsap.timeline({
    repeat: -1,
    onUpdate: () => gsap.set(progresso, { scaleX: tl.progress() }),
  });

  cenas.forEach((cena, i) => {
    const d = cena.dataset;
    const caixas = $$<SVGRectElement>("[data-video-caixa]", cena);
    const t = i * CENA;
    const inicio = t + 0.7;

    tl.add(() => {
      clipe.textContent = `· foto ${i + 1} de ${cenas.length}`;
      pedido.textContent = d.pedido!;
      nota.textContent = d.nota!;
      bitolas.forEach((b) => (b.textContent = d.bitola!));
      celQtd.dataset.cor = "pendente";
      celQtd.textContent = "—";
      celBitola.dataset.cor = "pendente";
      celBitola.textContent = "—";
      status.textContent = "Lendo a foto…";
      contador.textContent = "0";
    }, t)
      .set(caixas, { autoAlpha: 0 }, t)
      .set(veredito, { autoAlpha: 0, y: 10 }, t)
      .to(cenas.filter((c) => c !== cena), { autoAlpha: 0, duration: 0.5 }, t)
      .fromTo(cena, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: false }, t)
      .fromTo(
        $("img", cena),
        { scale: 1.08 },
        { scale: 1, duration: CENA, ease: "none", immediateRender: false },
        t,
      )
      // a borda da varredura (1/4 da largura) vai de 0% a 125%: chega ao fim da foto em 80% do tempo
      .fromTo(
        varredura,
        { xPercent: -100, autoAlpha: 1 },
        { xPercent: 400, duration: VARRE, ease: "none", immediateRender: false },
        inicio,
      );

    // cada ponta acende quando a varredura passa por ela, e o contador sobe junto
    caixas.forEach((caixa, k) => {
      const cx = (Number(caixa.getAttribute("x")) + Number(caixa.getAttribute("width")) / 2) / LARGURA;
      const quando = inicio + VARRE * 0.8 * Math.min(1, Math.max(0, cx));
      tl.to(caixa, { autoAlpha: 1, duration: 0.15, ease: "none" }, quando).add(
        () => (contador.textContent = String(k + 1)),
        quando,
      );
    });

    const fim = inicio + VARRE;
    tl.to(varredura, { autoAlpha: 0, duration: 0.25 }, fim)
      .add(() => {
        status.textContent = "Comparando com o pedido e a nota fiscal";
        celQtd.textContent = d.contado!;
        celQtd.dataset.cor = d.estado!;
      }, fim + 0.2)
      .fromTo(celQtd, { scale: 0.7 }, { scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false }, fim + 0.2)
      .add(() => {
        celBitola.textContent = "igual ✓";
        celBitola.dataset.cor = "verde";
      }, fim + 0.7)
      .fromTo(celBitola, { scale: 0.7 }, { scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false }, fim + 0.7)
      .add(() => {
        veredito.dataset.estado = d.estado!;
        titulo.textContent = d.titulo!;
        texto.textContent = d.texto!;
        status.textContent = "Conferência pronta para a decisão";
      }, fim + 1.2)
      .to(veredito, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, fim + 1.2)
      .to({}, { duration: Math.max(0.01, t + CENA - (fim + 1.65)) }, fim + 1.65);
  });

  // Pausa: botão (acessibilidade) e fora da tela (bateria).
  let pausadoPeloUsuario = false;
  if (botao) {
    botao.hidden = false;
    botao.addEventListener("click", () => {
      pausadoPeloUsuario = !pausadoPeloUsuario;
      if (pausadoPeloUsuario) tl.pause();
      else tl.resume();
      botao.textContent = pausadoPeloUsuario ? "Continuar" : "Pausar";
    });
  }
  ScrollTrigger.create({
    trigger: raiz,
    start: "top bottom",
    end: "bottom top",
    onToggle: (st) => (st.isActive && !pausadoPeloUsuario ? tl.resume() : tl.pause()),
  });
}

/** Linha de luz que percorre pedido × nota × recebido e acende o resultado de cada linha. Repete. */
function scannerComparativo() {
  const card = $("[data-comparativo]");
  if (!card) return;
  const scan = $("[data-scan]", card);
  const linhas = $$("[data-linha]", card);
  const pills = linhas.map((l) => $("[data-pill]", l)!);
  const veredito = $("[data-veredito]", card);

  const DURACAO = 2.6;
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, defaults: { ease: "power2.out" } });

  tl.add(() => {
    pills.forEach((p) => {
      p.dataset.estado = "pendente";
      p.textContent = "lendo…";
    });
  }, 0.01)
    .set(veredito, { autoAlpha: 0, y: 14 }, 0)
    .fromTo(scan, { yPercent: 0, autoAlpha: 1 }, { yPercent: 100, duration: DURACAO, ease: "none" }, 0.2);

  // Cada selo acende quando a linha de luz passa pelo meio da sua linha.
  const altura = card.offsetHeight || 1;
  linhas.forEach((linha, i) => {
    const t = 0.2 + DURACAO * Math.min(0.95, (linha.offsetTop + linha.offsetHeight / 2) / altura);
    const p = pills[i];
    tl.add(() => {
      p.dataset.estado = p.dataset.final!;
      p.textContent = p.dataset.texto!;
    }, t)
      .fromTo(p, { scale: 0.6 }, { scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false }, t)
      .fromTo(
        linha,
        { backgroundColor: "rgba(255,106,19,0.18)" },
        { backgroundColor: "rgba(255,106,19,0)", duration: 0.7, immediateRender: false },
        t,
      );
  });

  tl.to(scan, { autoAlpha: 0, duration: 0.2 }, 0.2 + DURACAO)
    .to(veredito, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.3 + DURACAO)
    .to({}, { duration: 3 }); // tempo para ler o veredito

  pausarForaDaTela(card, tl);
}

/** Caixas de detecção aparecem conforme a varredura passa e o contador sobe. */
function contagemIA() {
  const sec = $("[data-contagem]");
  if (!sec) return;
  const foto = $("[data-foto]", sec)!;
  const caixas = $$<SVGRectElement>("[data-caixa]", sec).sort(
    (a, b) => Number(a.dataset.x) - Number(b.dataset.x),
  );
  const saida = $("[data-contador-ia]", sec)!;
  const resultado = $("[data-resultado]", sec);
  const total = caixas.length;
  const DURACAO = 2.2;
  const contagem = { n: 0 };

  saida.textContent = "0";
  gsap.set(caixas, { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%" });
  gsap.set(resultado, { autoAlpha: 0, y: 16 });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: foto, start: "top 70%", toggleActions: "play none none reverse" },
  });
  tl.fromTo("[data-varredura]", { x: 0, autoAlpha: 0.9 }, { x: 326, duration: DURACAO, ease: "none" }, 0)
    .to(caixas, { autoAlpha: 1, scale: 1, duration: 0.25, stagger: DURACAO / total, ease: "back.out(2)" }, 0.05)
    .fromTo(
      contagem,
      { n: 0 },
      {
        n: total,
        duration: DURACAO,
        ease: "none",
        onUpdate: () => (saida.textContent = String(Math.round(contagem.n))),
      },
      0.05,
    )
    .to("[data-varredura]", { autoAlpha: 0, duration: 0.2 })
    .to(resultado, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" });
}

/** A linha laranja do fluxo "enche" acompanhando a rolagem (scrub, sem pin). */
function linhaFluxo() {
  gsap.fromTo(
    "[data-linha-progresso]",
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger: "[data-fluxo-lista]", start: "top 65%", end: "bottom 65%", scrub: 0.4 },
    },
  );
}

/** Contadores de dinheiro: sobem de 0 até o valor quando aparecem. */
function contadores() {
  $$("[data-contador]").forEach((el) => {
    const alvo = Number(el.dataset.alvo);
    const casas = Number(el.dataset.casas ?? 0);
    const o = { v: 0 };
    el.textContent = numero(0, casas);
    gsap.to(o, {
      v: alvo,
      duration: 1.8,
      ease: "power2.out",
      onUpdate: () => (el.textContent = numero(o.v, casas)),
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
}

function revelarAoRolar() {
  // Itens dentro do hero já têm a própria entrada.
  const itens = $$("[data-revelar]");
  gsap.set(itens, { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch(itens, {
    // end "max": quem já passou do início continua "ativo" até o fim da página, então
    // abrir direto num link (#fluxo) ou pular a rolagem também revela o que ficou para trás.
    start: "clamp(top 90%)",
    end: "max",
    once: true,
    onEnter: (lote) =>
      gsap.to(lote, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        overwrite: true,
        // devolve o controle ao CSS (ex.: passo do fluxo esmaecido no desktop)
        clearProps: "opacity,visibility,transform",
      }),
  });
}

// ------------------------------------------------------------ sem animação

/** Passo ativo do fluxo + tela do celular (desktop). É estado, não movimento. */
function fluxoPassoAtivo() {
  const passos = $$("[data-passo]");
  const tela = $("[data-tela]");
  const animar = window.matchMedia(MQ_ANIMAR);
  let atual = -1;

  const ativar = (i: number) => {
    if (i === atual) return;
    atual = i;
    passos.forEach((p, j) => p.classList.toggle("ativo", j === i));
    const modelo = passos[i].querySelector<HTMLTemplateElement>("[data-tela-conteudo]");
    if (!tela || !modelo) return;
    tela.replaceChildren(modelo.content.cloneNode(true));
    if (animar.matches) {
      gsap.from(tela.children, { autoAlpha: 0, y: 14, duration: 0.35, stagger: 0.05, ease: "power2.out" });
    }
  };

  passos.forEach((p, i) =>
    ScrollTrigger.create({
      trigger: p,
      start: "top 60%",
      end: "bottom 60%",
      onToggle: (s) => s.isActive && ativar(i),
    }),
  );
}

/** No celular, mostra o CTA fixo entre o fim do hero e o CTA final. */
function barraCtaCelular() {
  const barra = $("[data-barra-cta]");
  if (!barra) return;
  ScrollTrigger.create({
    trigger: "[data-hero]",
    start: "bottom 20%",
    endTrigger: "[data-cta-final]",
    end: "top bottom",
    onToggle: (s) => barra.classList.toggle("visivel", s.isActive),
  });
}

/** Calculadora de ROI. O CTA leva os números da simulação para o WhatsApp. */
function calculadora() {
  const form = $<HTMLFormElement>("[data-calc]");
  if (!form) return;
  const campo = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  const saida = (n: string) => $(`[data-saida="${n}"]`, form)!;
  const cta = $<HTMLAnchorElement>("[data-cta-calc]", form);

  const atualizar = () => {
    const t = Number(campo("toneladas").value);
    const preco = Number(campo("preco").value);
    const div = Number(campo("divergencia").value);
    const kg = t * 1000 * (div / 100);
    const perda = kg * preco;

    saida("toneladas").textContent = `${numero(t)} t`;
    saida("preco").textContent = `R$ ${numero(preco, 2)}/kg`;
    saida("divergencia").textContent = `${numero(div, 1).replace(",0", "")}%`;
    saida("perda").textContent = reais(perda);
    saida("kg").textContent = `${numero(kg)} kg`;
    if (cta) {
      cta.href = linkWhatsApp(
        `Olá! Simulei no site do SteelSpy: ${numero(t)} t de aço, ${numero(div, 1).replace(",0", "")}% de divergência = ${reais(perda)} em risco. Quero agendar uma demonstração.`,
      );
    }
  };

  form.addEventListener("input", atualizar);
  atualizar();
}
