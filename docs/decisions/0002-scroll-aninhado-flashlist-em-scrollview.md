# ADR-002: Contrato de Rolagem Aninhada para FlashList Dentro de ScrollView

## TL;DR
Documenta a decisao de manter `ScrollView` pai + `FlashList` nas telas com formulario/filtros e listagem na mesma pagina (`ClientesScreen`, `ImoveisScreen` e `AtendimentosScreen`), exigindo um `<View>` delimitador com `height` explicito, `maxHeight` e `overflow: 'hidden'` (reduzido quando vazio), alem de `nestedScrollEnabled` no `ScrollView` pai e na `FlashList`, `showsVerticalScrollIndicator` e `keyboardShouldPersistTaps="handled"`. Essa escolha preserva o wireframe do MVP sem refatoracao arquitetural.

---

## Status
Accepted

## Data
2026-11-29

---

## Fluxo de Gestos e Renderizacao

```mermaid
flowchart TD
    PSV["ScrollView Pai (RefreshControl + nestedScrollEnabled)"] --> WRAP["View Delimitadora (height + maxHeight + overflow hidden)"]
    WRAP --> FL["FlashList (sem style direto, preenche View)"]
    FL -->|"nestedScrollEnabled + keyboardShouldPersistTaps='handled'"| CS["CompatScrollView interno (@shopify/flash-list)"]
    CS -->|"Arraste dentro da janela"| SCROLL["Rolagem interna funcional no Android"]
    CS -. "Arraste para baixo no topo (y = 0)" .-> PSV
```

---

## Contexto

As telas de cadastro do modulo `mobile/` (`ClientesScreen`, `ImoveisScreen` e `AtendimentosScreen`) combinam um formulario de entrada no topo com uma listagem virtualizada (`@shopify/flash-list`) logo abaixo, dentro de um `ScrollView` vertical unico com `RefreshControl`.

Durante o refinamento de UI da tela de clientes (`T5.6` em [tasks.md](../../tasks.md)), a lista de `Clientes Cadastrados` recebeu `maxHeight: 420` diretamente na `<FlashList>` (`ClientesScreen.tsx`). Mesmo apos adicionar `nestedScrollEnabled` na `FlashList` (PR #59), a rolagem interna continuou travada no Android com `@shopify/flash-list@2.3.2`, porque `props.style` é aplicada ao `<CompatView>` interno que ja define `{ flex: 1, overflow: 'hidden' }` em volta do `<CompatScrollView>`. Dentro de um `ScrollView` pai sem altura limitada, `{ flex: 1, maxHeight: 420 }` sem `height` explicito nao restringe a viewport do `CompatScrollView` no Yoga/Android.

Em paralelo, `ImoveisScreen.tsx` adotou um `<View>` delimitador externo com `height` fixo + `maxHeight` + `overflow: 'hidden'` (e `height: 96` no estado vazio), removendo `style` direto da `<FlashList>`, resolvendo o travamento.

---

## Decisao

1. **Preservar a arquitetura atual (Formulario no `ScrollView` pai + `FlashList` abaixo):** Manter a estrutura visual fiel ao wireframe sem quebrar o layout nem alterar outras rotas.
2. **Invariante obrigatorio para qualquer `FlashList` com altura limitada dentro de `ScrollView`:**
   - Envolver a `<FlashList>` em um `<View>` delimitador com `height` explicito, `maxHeight` e `overflow: 'hidden'` quando houver itens, e altura reduzida (ex.: `height: 96`) quando a lista estiver vazia.
   - Nao aplicar `maxHeight` diretamente na prop `style` da `<FlashList>`, deixando o `<CompatView style={{ flex: 1 }}>` preencher o `<View>` delimitador.
   - Passar `nestedScrollEnabled` tanto no `<ScrollView>` pai quanto na `<FlashList>` para delegar o gesto vertical ao `CompatScrollView` interno no Android.
   - Passar `showsVerticalScrollIndicator` para feedback visual de rolagem.
   - Passar `keyboardShouldPersistTaps="handled"` para permitir selecao/toque nos cards mesmo com o teclado aberto.
3. **Cobertura minima em teste unitario:** Como o mock de `@shopify/flash-list` em Jest nao executa layout nativo Yoga nem interceptacao de gestos, os testes em `mobile/src/__tests__/` devem validar o `<View>` delimitador (`height`, `maxHeight`, `overflow: 'hidden'` e altura vazia), `nestedScrollEnabled === true` no `ScrollView` pai e na `FlashList`, `showsVerticalScrollIndicator === true` e `keyboardShouldPersistTaps === 'handled'`, alem da validacao manual em dispositivo Android fisico.

---

## Alternativas Descartadas

| Alternativa | Motivo da Recusa neste Momento |
| :--- | :--- |
| Mover formulario e busca para `ListHeaderComponent` da `FlashList` | Elimina o scroll aninhado, mas exige reestruturar `ClientesScreen` (e alinhar `ImoveisScreen` e `AtendimentosScreen`) e refazer testes de layout; fica como melhoria pos-MVP. |
| Separar Cadastro e Listagem em sub-abas dentro de cada tela | Altera o wireframe aprovado e o fluxo de demonstracao academica do app. |
| Voltar para `ScrollView` + `.map()` na listagem principal | Quebra a virtualizacao da **Decisao 4** ([MOBILE_SYSTEM_DESIGN.md](../MOBILE_SYSTEM_DESIGN.md)) e degrada performance com crescimento do banco. |

---

## Consequencias e Invariantes

- **Positivas:** Correcao cirurgica (`two-way door`), aplicada de forma uniforme em `ImoveisScreen`, `ClientesScreen` e `AtendimentosScreen`, garantindo viewport com altura deterministica para o `measureParentSize` do `@shopify/flash-list@2.3.2` no Android e mantendo 60 FPS na reciclagem de itens.
- **Negativas / Trade-offs:**
  - Quando a lista estiver no topo (`scrollOffset = 0`), arrastar para baixo pode acionar o `RefreshControl` do `ScrollView` pai.
  - Em `@shopify/flash-list@2.3.2`, aplicar `maxHeight` direto na `FlashList` sem `<View>` delimitador com `height` explicito falhou no Android e passa a ser proibido por este contrato.
- **Divida tecnica mapeada:** `AtendimentosScreen` (`T5.7`) ja adota este invariante na listagem limitada; permanece apenas a eventual migracao unificada das tres telas para `ListHeaderComponent` como melhoria pos-MVP.
