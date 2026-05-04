# GeoNuvens

GeoNuvens e um aplicativo educacional interdisciplinar de Geografia + Programacao para identificacao basica de nuvens. O MVP funciona offline, usa Expo Router e registra observacoes em SQLite local.

## Objetivo

Permitir que estudantes fotografem ou escolham imagens do ceu, recebam um resultado provavel de genero de nuvem, consultem informacoes climatologicas e salvem um historico local de observacoes.

## Como instalar

```bash
npm install
```

As dependencias principais do MVP sao:

```bash
npx expo install expo-camera expo-image-picker expo-media-library expo-file-system expo-sqlite
npx expo install react-native-view-shot
npx expo install expo-sharing
```

## Como rodar

```bash
npx expo start
```

Depois, abra no Expo Go, em um simulador ou em um development build.

## Funcionalidades

- Navegacao por Expo Router usando a pasta `app/`.
- Tela inicial com acesso a camera, galeria, atlas e historico.
- Captura de foto com `expo-camera`.
- Selecao de imagem com `expo-image-picker`.
- Classificador educacional mock deterministico com suporte a uma ou mais nuvens provaveis por foto.
- Resultados provaveis com confianca, nivel atmosferico, descricao, caracteristicas visuais e relacao com o tempo.
- Conferencia humana para confirmar ou corrigir multiplas nuvens observadas.
- Marca d'agua visual capturada com `react-native-view-shot`.
- Salvamento na galeria com `expo-media-library`.
- Historico local offline em `expo-sqlite`.
- Base local rotulada com sugestoes da IA e validacao humana multirrotulo.
- Sincronizacao preparada para API online via `EXPO_PUBLIC_GEONUVENS_API_URL`.
- Atlas com os 10 generos principais de nuvens.

## Limitacoes do MVP

- A identificacao de nuvens ainda e um mock educativo, nao um modelo de IA treinado.
- A deteccao ainda nao localiza regioes da imagem; ela lista tipos provaveis presentes na foto.
- A sincronizacao online depende de uma API externa em `POST /observations`.
- A observacao meteorologica deve ser conferida por humanos, especialmente em contexto escolar.
- `expo-sharing` esta instalado para evolucao futura, mas nao e usado no fluxo principal deste MVP.

## Proximos passos

- Classificador por perguntas guiadas.
- Integracao com TensorFlow Lite.
- API online para receber observacoes corrigidas e treinar modelos melhores no servidor.
- Atualizacao de modelo local para o app baixar uma versao melhorada quando houver internet.
- Dashboard do professor para acompanhar turmas e atividades.

## Estrutura principal

```text
app/
  _layout.tsx
  index.tsx
  camera.tsx
  gallery.tsx
  result.tsx
  atlas.tsx
  history.tsx

src/
  data/clouds.ts
  database/database.ts
  services/cloudClassifier.ts
  services/observationService.ts
  services/watermarkService.ts
  types/cloud.ts
  utils/id.ts
```
# m_geonuvens
