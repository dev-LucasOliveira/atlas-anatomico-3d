# Atlas Anatômico 3D

Visualizador web interativo de anatomia humana em 3D (React + Three.js / React Three Fiber + Tailwind CSS), pensado para funcionar em **notebooks, tablets e celulares**.

## Recursos
- **4 camadas anatômicas reais (Z-Anatomy em `.glb` com compressão Draco):**
  - Sistema Esquelético (`skeleton.glb`)
  - Sistema Muscular (`muscles.glb`)
  - Sistema Cardiovascular — Veias, Artérias e Coração (`vessels.glb`)
  - Órgãos Viscerais (`organs.glb`)
- **5 seções rápidas:** *Só Ossos*, *Só Músculos*, *Veias e Artérias*, *Só Órgãos* e *Tudo (sem pele)*, com carregamento sob demanda por camada.
- **Multilíngue na Web:** alternância instantânea entre **Português**, **Inglês** e **Latim** (Terminologia Anatômica), com busca sem acento.
- **Acidentes Anatômicos 3D:** pins interativos sobre os principais ossos com nome em PT/EN/Latim, descrição e foco automático da câmera.
- **Ferramentas de estudo:** isolamento de estrutura, controle de opacidade por camada, exibição opcional de fáscias/membranas e botões rápidos de câmera.

## Como rodar localmente

Requisitos: **Node.js (LTS)**.

```powershell
npm install
npm run dev -- --host
```

O comando `--host` libera o acesso pela rede Wi-Fi local para testar também no celular ou tablet.

### Scripts disponíveis
- `npm run dev` — servidor de desenvolvimento Vite
- `npm run lint` — verificação de código com `oxlint`
- `npm run build` — build de produção em `dist/`
- `npm run preview` — pré-visualização local do build de produção

## Fluxo de Git e Pull Requests
- Atualizações diretas do mantenedor podem ir direto para a branch `main`.
- Para novas funcionalidades maiores ou contribuições externas via **Pull Request**:
  1. Crie uma branch a partir da `main`:
     ```powershell
     git checkout -b feat/nome-da-funcionalidade
     ```
  2. Faça seus commits e envie a branch:
     ```powershell
     git push -u origin feat/nome-da-funcionalidade
     ```
  3. Abra o **Pull Request** no GitHub para `main` (o GitHub Actions executa `npm run lint` e `npm run build` automaticamente).

## Créditos e Licenças dos Modelos 3D
Os modelos 3D presentes em `public/models/` são derivados dos seguintes projetos abertos:
- **Z-Anatomy** (https://www.z-anatomy.com/ · https://github.com/Z-Anatomy/Models-of-human-anatomy), licenciado sob **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**.
- **BodyParts3D**, © The Database Center for Life Science (DBCLS) (http://lifesciencedb.jp/bp3d/), licenciado sob **Creative Commons Attribution-ShareAlike 2.1 Japan (CC BY-SA 2.1 JP)**.
