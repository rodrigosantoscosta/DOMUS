# ADR-002: Contrato de Rolagem Aninhada para FlashList Dentro de ScrollView

## TL;DR
Documenta a decisao de manter `ScrollView` pai + `FlashList` com `maxHeight` nas telas com formulario e listagem na mesma pagina (como `ClientesScreen`), exigindo `nestedScrollEnabled`, `showsVerticalScrollIndicator` e `keyboardShouldPersistTaps="handled"`. Essa escolha preserva o wireframe do MVP sem refatoracao arquitetural, aceitando como trade-off a competicao eventual de gesto com o `RefreshControl` no topo da lista.

---

## Status
Accepted

## Data
2026-11-29

---

## Fluxo de Gestos e Renderizacao

```mermaid
flowchart TD
    PSV["ScrollView Pai (RefreshControl + Formulario)"] --> FL["FlashList (maxHeight limitada)"]
    FL -->|"nestedScrollEnabled + keyboardShouldPersistTaps='handled'"| CS["CompatScrollView interno (@shopify/flash-list)"]
    CS -->|"Arraste dentro da janela"| SCROLL["Rolagem interna funcional no Android"]
    CS -. "Arraste para baixo no topo (y = 0)" .-> PSV
```

---

## Contexto

As telas de cadastro do modulo `mobile/` (`ClientesScreen`, `ImoveisScreen` e `AtendimentosScreen`) combinam um formulario de entrada no topo com uma listagem virtualizada (`@shopify/flash-list`) logo abaixo, dentro de um `ScrollView` vertical unico com `RefreshControl`.

Durante o refinamento de UI da tela de clientes (`T5.6` em [tasks.md](../../tasks.md)), a lista de `Clientes Cadastrados` recebeu `maxHeight: 420` diretamente na `<FlashList>` (`ClientesScreen.tsx`), mas sem a prop `nestedScrollEnabled`. No Android, o `ScrollView` pai intercepta o gesto vertical de rolagem quando a lista filha ultrapassa `420pt`, travando o scroll interno da `FlashList`.

---

## Decisao

1. **Preservar a arquitetura atual (Formulario no `ScrollView` pai + `FlashList` abaixo):** Manter a estrutura visual fiel ao wireframe sem quebrar o layout nem alterar outras rotas no escopo da correcao pontual (PR #59).
2. **Invariante obrigatorio para qualquer `FlashList` com altura limitada dentro de `ScrollView`:**
   - Passar `nestedScrollEnabled` para delegar o gesto vertical ao `CompatScrollView` interno do `@shopify/flash-list` no Android.
   - Passar `showsVerticalScrollIndicator` para feedback visual de rolagem.
   - Passar `keyboardShouldPersistTaps="handled"` para permitir selecao/toque nos cards mesmo com o teclado aberto.
3. **Cobertura minima em teste unitario:** Como o mock de `@shopify/flash-list` em Jest nao executa layout nativo Yoga nem interceptacao de gestos, os testes em `mobile/src/__tests__/` devem validar explicitamente `nestedScrollEnabled === true`, `showsVerticalScrollIndicator === true` e `keyboardShouldPersistTaps === 'handled'`, alem da validacao manual em dispositivo Android fisico.

---

## Alternativas Descartadas

| Alternativa | Motivo da Recusa neste Momento |
| :--- | :--- |
| Mover formulario e busca para `ListHeaderComponent` da `FlashList` | Elimina o scroll aninhado, mas exige reestruturar `ClientesScreen` (e alinhar `ImoveisScreen` e `AtendimentosScreen`) e refazer testes de layout; fica como melhoria pos-MVP. |
| Separar Cadastro e Listagem em sub-abas dentro de cada tela | Altera o wireframe aprovado e o fluxo de demonstracao academica do app. |
| Voltar para `ScrollView` + `.map()` na listagem principal | Quebra a virtualizacao da **Decisao 4** ([MOBILE_SYSTEM_DESIGN.md](../MOBILE_SYSTEM_DESIGN.md)) e degrada performance com crescimento do banco. |

---

## Consequencias e Invariantes

- **Positivas:** Correcao cirurgica (`two-way door`), com zero impacto em contratos de API, banco ou outras telas, mantendo 60 FPS na reciclagem de itens dentro da janela visivel.
- **Negativas / Trade-offs:**
  - Quando a lista estiver no topo (`scrollOffset = 0`), arrastar para baixo pode acionar o `RefreshControl` do `ScrollView` pai.
  - Em `@shopify/flash-list@2.3.2`, aplicar `maxHeight` direto na `FlashList` concorre com `flex: 1` interno do `CompatView`; caso aparecam avisos de layout em telas futuras, envolver a `FlashList` em um `<View>` delimitador com altura controlada.
- **Divida tecnica mapeada:** `ImoveisScreen` (PR #57) e `AtendimentosScreen` (`T5.7`) devem adotar o mesmo invariante ao limitar a altura de suas `FlashList`s, ou migrar em bloco para `ListHeaderComponent` apos a entrega.
