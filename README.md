# Bora Treinar

App gamificado de treino em família: o grupo coopera para derrubar o **chefão da semana**.

**Endereço do app:** https://dimitrecopy-hash.github.io/bora-treinar/

## Como o app é montado (para aprender)

| Parte | Arquivo | O que faz |
|---|---|---|
| A tela | `index.html` | Cada `<section class="tela">` é uma tela. O `<style>` no topo é a aparência. |
| O comportamento | `js/app.js` | Login, lê e grava no banco, redesenha as telas. Ciclo: **dado muda → tela redesenha**. |
| As regras do jogo | `js/jogo.js` | XP, calorias, vida do chefão, poderes, corrente, provocações. Só cálculo. |
| Os monstros | `js/chefoes.js` | Desenho, humores, poderes e falas de cada chefão. |
| Bioimpedância | `js/bio.js`, `vendor/pdfjs/` | Lê os números do PDF no próprio celular (o PDF não é enviado) e compara a evolução conforme o objetivo. |
| Conteúdo | `js/conteudo.js` | As 5 rotinas do treino rápido de 10 min e as mensagens de domingo. Edite aqui para trocar exercícios ou textos. |
| Conexão com o banco | `js/firebase-config.js` | Endereço público do projeto Firebase (não é senha). |
| App instalável | `manifest.webmanifest`, `sw.js`, `icons/` | Ícone, tela cheia e notificações. |
| Segurança do banco | `firestore.rules` | Quem pode ler e gravar o quê. Cópia do que está publicado no Firebase. |
| Rotina automática | `scripts/lembrete.mjs`, `.github/workflows/lembrete.yml` | Roda no GitHub a cada 30 min: lembrete do chefão, cutucadas, aviso de quem voltou, resumo de domingo, pesagem de segunda e troféus. |

## Onde ficam os dados (Firestore)

- `users/{uid}`: perfil privado (nome, foto, idade, peso, lembrete).
- `users/{uid}/privado/medidas`: pesagens, numeração da calça e bioimpedâncias (só a pessoa vê).
- `grupos/{id}`: nome, dono, código, data de início.
- `grupos/{id}/membros/{uid}`: o que o grupo vê de cada um (nome, foto, adesivo, XP).
- `grupos/{id}/treinos/{id}`: cada treino, com as reações.
- `codigos/{código}`: liga o código de convite ao grupo.

## Contas

- Firebase: projeto `bora-treinar-55311`, dono **boooratreinar@gmail.com**, plano Spark (grátis).
- GitHub: repositório público, publicado pelo GitHub Pages (ramo `main`, pasta raiz).
- Segredos do GitHub (Settings → Secrets → Actions): `FIREBASE_SA` (chave do Firebase) e `VAPID_PRIVATE` (chave das notificações).
