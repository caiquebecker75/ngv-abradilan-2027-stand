# NGV × 75 LAB · Stand Abradilan Conexão Farma 2027

Apresentação em HTML do stand da NGV Ecossistema (ilha de ponta 8 × 5 m) no motor de decks da 75 LAB, a partir do executivo R02, com a parede do fundo na opção preta aprovada pela cliente.

- Abrir: `index.html` (setas para navegar, **M** para o sumário, **N** para o roteiro de fala).
- Link: https://projetos.75lab.com.br/ngv-abradilan-2027-stand/
- PDF: `NGV-stand-Conexao-Farma-2027.pdf`. A página 1 é a capa com o link e o QR para a versão em HTML.
- 3D e RA: a tela 16 carrega o modelo de https://projetos.75lab.com.br/ar/ngv-stand-conexao-farma/ (repositório `ar-75lab`, luz assada) e mostra o QR dessa página.

## Editar

As telas ficam em `src/` (`s01-capa.html` … `s17-fim.html`; a tela 14 é a roleta de prêmios com os brindes). O CSS está em `base.css` e `layout.css` (motor 75 LAB), `ngv.css` (cores e telas da NGV) e `celular.css`; o JS em `deck.js` (motor) e `ngv.js` (planta, vistas e visualizador 3D).
Depois de editar, rode `python3 fonte/build.py`: ele gera `index.html`, `assets/deck.css` e `assets/deck.js` e confere travessão, texto provisório e imagens faltando.

## Imagens

Os renders saem do projeto (`../ferramentas`):

```
Blender -b referencias/NGV_ABRADILAN_CONEXAO-FARMA-2027_V7.blend -P ferramentas/render_apresentacao.py -- renders/apresentacao 1920 64
python3 ferramentas/compor_renders.py
python3 ferramentas/imagens_deck.py
```

## Gerar o PDF

```
PAGINA=index.html LINK=https://projetos.75lab.com.br/ngv-abradilan-2027-stand/ TITULO="NGV x 75 LAB · Stand Abradilan Conexão Farma 2027" node fonte/gerar-pdf.mjs "file://$PWD/" "$PWD/NGV-stand-Conexao-Farma-2027.pdf"
```
