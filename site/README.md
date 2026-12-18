# Site SteelSpy

Site institucional estático: Astro + Tailwind + GSAP (ScrollTrigger).

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

- Número comercial do WhatsApp: variável `PUBLIC_WHATSAPP_NUMERO` no build, só dígitos com DDI e DDD
  (ex.: `PUBLIC_WHATSAPP_NUMERO=5511999999999 npm run build`, ou num arquivo `.env`). Sem ela, os botões
  abrem o WhatsApp sem destinatário e o build mostra um aviso.
- Valores e premissas do simulador: `src/config.ts`.
- Telas do app em `public/telas/`: capturas reais do PWA com dados de demonstração. Ao trocar, mantenha
  585 × 1266 px e a legenda dizendo que os dados são de demonstração.
- Não anuncie como disponível um recurso que não esteja no `main` e testado: a seção de IA usa os selos
  Disponível, Em validação e Em desenvolvimento (`src/components/ContagemIA.astro`).
- Animações: `src/scripts/animacoes.ts`. O HTML já sai no estado final, então sem JS ou com
  "reduzir movimento" ligado no sistema o site fica legível e parado.
- Para revisar as animações num computador com "reduzir movimento" ligado (no Windows:
  Efeitos de animação desligados), abra com `?animar=1`.

- Vídeo do topo (`src/components/AnaliseIA.astro`): fotos em `public/analise/` e caixas em
  `src/data/analise.json` (viewBox 960 × 720, ordenadas da esquerda para a direita). Fotos do conjunto
  MACO, Rebar/HBB (Huang et al., Zenodo, doi:10.5281/zenodo.17165968), licença CC BY 4.0: manter a
  atribuição na legenda. Foram escolhidas fotos do teste em que o detector contou o número exato.
