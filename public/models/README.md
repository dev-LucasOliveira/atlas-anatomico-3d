# Modelos 3D (.glb) do Z-Anatomy

Esta pasta está pronta para receber os modelos anatômicos detalhados exportados do **Blender 5.3** (por exemplo, a partir do projeto gratuito **Z-Anatomy**).

## Nomes esperados por camada
O aplicativo detecta automaticamente os arquivos abaixo quando você os coloca aqui:

- `skeleton.glb` — Sistema Esquelético
- `muscles.glb` — Sistema Muscular
- `vessels.glb` — Sistema Vascular (Veias e Artérias)
- `organs.glb` — Órgãos Principais

## Dica de exportação no Blender
1. Selecione apenas a coleção da camada desejada (ex.: *Skeletal system*).
2. Use `File > Export > glTF 2.0 (.glb/.gltf)`.
3. Marque **Selected Objects** e ative **Compression (Draco)** para deixar o arquivo leve no celular.
4. Garanta que o nome de cada objeto/malha corresponda ao `id` no arquivo `src/data/anatomyCatalog.js` (ou adicione novos IDs ao catálogo).
