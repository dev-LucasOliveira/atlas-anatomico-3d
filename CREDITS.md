# Créditos e Licenças dos Modelos 3D

> **Aviso importante de licenciamento:**
> O **código-fonte** deste repositório é licenciado sob a **GNU Affero General Public License v3.0 (AGPL-3.0)** (consulte [LICENSE](./LICENSE)).
> Os **modelos 3D e ativos anatômicos de terceiros** listados abaixo **não** estão cobertos pela AGPL-3.0 — eles permanecem sob as licenças originais definidas por seus respectivos autores. Ao redistribuir, adaptar ou hospedar estes modelos, cumpra os termos de atribuição e compartilhamento (e eventuais restrições comerciais, quando aplicável) de cada licença abaixo.

---

## 1. Corpo Inteiro (`public/models/`)

Os modelos 3D das 5 camadas sistêmicas em `public/models/` foram exportados e otimizados (compressão Draco preservando a hierarquia anatômica individual de cada estrutura) a partir do **Z-Anatomy**, derivado do **BodyParts3D**:

| Arquivo | Camada anatômica | Origem / Autoria | Licença |
| :--- | :--- | :--- | :--- |
| `public/models/skeleton.glb` | Sistema Esquelético | Z-Anatomy (derivado de BodyParts3D / DBCLS) | CC BY-SA 4.0 / CC BY-SA 2.1 JP |
| `public/models/muscles.glb` | Sistema Muscular | Z-Anatomy (derivado de BodyParts3D / DBCLS) | CC BY-SA 4.0 / CC BY-SA 2.1 JP |
| `public/models/vessels.glb` | Sistema Cardiovascular | Z-Anatomy (derivado de BodyParts3D / DBCLS) | CC BY-SA 4.0 / CC BY-SA 2.1 JP |
| `public/models/nervous.glb` | Sistema Nervoso | Z-Anatomy (derivado de BodyParts3D / DBCLS) | CC BY-SA 4.0 / CC BY-SA 2.1 JP |
| `public/models/organs.glb` | Órgãos Viscerais | Z-Anatomy (derivado de BodyParts3D / DBCLS) | CC BY-SA 4.0 / CC BY-SA 2.1 JP |

### Atribuições obrigatórias
- **Z-Anatomy** — Open-source 3D human anatomy atlas
  - Site: https://www.z-anatomy.com/
  - Repositório: https://github.com/Z-Anatomy/Models-of-human-anatomy
  - Licença: [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/)
- **BodyParts3D**, © The Database Center for Life Science (DBCLS)
  - Site: http://lifesciencedb.jp/bp3d/
  - Licença: [Creative Commons Attribution-ShareAlike 2.1 Japan (CC BY-SA 2.1 JP)](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)

---

## 2. Laboratório Anatômico (`public/models/sections/` e `src/data/labSpecimens.js`)

As peças de dissecação/corte sagital do modo Laboratório têm origem e atribuição individuais:

| Arquivo | Peça no app | Obra original | Autor | Origem | Licença |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `public/models/sections/head-sagittal.glb` | Cabeça e Pescoço — Corte Sagital | *Man Hummus* | AnatomyNUIG | Sketchfab | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `public/models/sections/brain-midsagittal.glb` | Encéfalo — Corte Sagital Mediano | *Vascular Brain Model - Midsagittal Section* | larevalo | Sketchfab | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

---

## Nota sobre uso comercial e peças futuras
- Todos os modelos atualmente incluídos neste repositório utilizam licenças Creative Commons compatíveis com compartilhamento e atribuição (`CC BY 4.0`, `CC BY-SA 4.0` e `CC BY-SA 2.1 JP`).
- Caso futuras peças do Laboratório sejam adicionadas sob licenças **`CC BY-NC`** (Não Comercial), elas serão explicitamente marcadas nesta tabela e restritas exclusivamente a uso educacional/não comercial.
