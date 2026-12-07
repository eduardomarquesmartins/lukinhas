# Configuração da Agenda com Firebase (Firestore + Hosting)

O painel administrativo já está pronto em `/agenda` (`agenda/index.html`) e o site principal já lê automaticamente as datas salvas no **Cloud Firestore**. Siga os passos abaixo uma única vez para conectar seu projeto Firebase.

---

## 1. Criar o projeto no Firebase

1. Acesse [https://console.firebase.google.com/](https://console.firebase.google.com/) e clique em **Criar projeto** (ou **Adicionar projeto**).
2. Dê um nome (ex.: `resenha-do-lukinhas`) e finalize a criação (pode desativar o Google Analytics se não precisar).

## 2. Ativar o banco de dados (Firestore)

1. No menu lateral esquerdo, vá em **Criação > Firestore Database** e clique em **Criar banco de dados**.
2. Escolha a região mais próxima (ex.: `southamerica-east1` — São Paulo) e inicie em **modo de produção**.
3. Revise o conteúdo de `firestore.rules`. Após cadastrar o administrador no passo 3, publique-o pela aba **Regras** ou pelo deploy:
   - Visitantes podem **ler** a coleção `agenda`.
   - Apenas usuários autenticados com autorização em `admins/{uid}` podem adicionar, editar ou excluir shows.
   - Os dados dos shows também são validados pelas regras.

## 3. Ativar o Login (Authentication) e criar seu usuário

1. No menu lateral, vá em **Criação > Authentication** e clique em **Vamos começar**.
2. Em **Método de login**, ative **E-mail/senha** (não precisa ativar link sem senha) e clique em **Salvar**.
3. Vá na aba **Usuários** e clique em **Adicionar usuário**.
4. Cadastre o e-mail e a senha que vocês vão usar para acessar `seudominio.com/agenda`.
5. Copie o **UID** desse usuário na aba **Usuários**.
6. Em **Firestore Database > Dados**, crie a coleção `admins` e um documento cujo **ID seja exatamente esse UID**. Adicione um campo `label` do tipo string para identificar o administrador.
7. Repita para cada administrador autorizado. Para revogar o acesso, exclua o documento correspondente de `admins`.

> **Importante:** Não ter tela de cadastro público não garante autorização. As regras exigem o documento `admins/{uid}`; usuários sem ele não podem alterar a agenda. Esses documentos só devem ser gerenciados pelo Console ou por um ambiente servidor confiável, nunca pelo site.
>
> **Antes de publicar as novas regras:** cadastre o UID do administrador em `admins`. Sem isso, até a conta já existente ficará sem permissão de edição.

## 4. Copiar as chaves para o projeto

1. No Firebase Console, clique na engrenagem **Configurações do projeto** (no topo do menu lateral).
2. Na seção **Seus aplicativos**, clique no ícone **Web (`</>`)**, registre um apelido (ex.: `Site Resenha`) e marque **Também configurar o Firebase Hosting** se quiser.
3. Copie o objeto `firebaseConfig` e cole os valores dentro do arquivo `js/firebase-config.js`:

```js
global.RESENHA_FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

## 5. Publicar no Firebase Hosting (incluindo `/agenda`)

No terminal (com [Node.js](https://nodejs.org/) instalado):

```bash
npm install -g firebase-tools
firebase login
firebase use --add
node --test
node scripts/build.mjs
firebase deploy
```

> Ao rodar `firebase use --add`, selecione o projeto que você criou no passo 1.
> O arquivo `firebase.json` usa `"cleanUrls": true` (para acessar direto em `seusite.web.app/agenda`) e publica somente `dist/`. O comando de preparação é executado automaticamente antes do deploy do Hosting.
>
> `scripts/build.mjs` recria `dist/` usando apenas `index.html`, `agenda/index.html`, `css/`, `js/` e `assets/`. Documentação, testes e `CONTEUDO/` não entram na publicação. Não coloque segredos nas pastas públicas; a configuração Web do Firebase não substitui as regras de autorização.
>
> Edite os arquivos de origem, não os arquivos dentro de `dist/`: eles serão substituídos na próxima preparação. Os PNG originais foram preservados; as páginas usam as versões WebP otimizadas das imagens principais.

## 6. Verificação local

```bash
node --test
node scripts/build.mjs
```

Os testes locais não acessam o Firebase. Antes de publicar, valide as regras no simulador do Firestore ou no Emulator Suite: leitura pública da agenda; escrita negada sem login; escrita negada para usuário sem documento `admins/{uid}`; escrita válida permitida para administrador; dados inválidos rejeitados; criação de administradores pelo cliente negada.

Quando o domínio definitivo estiver disponível, configure no `<head>` de `index.html` a URL canônica e as imagens Open Graph/Twitter com URLs HTTPS absolutas. Não use um domínio fictício. Os títulos e descrições de compartilhamento já estão preparados.

Para testar a página, use um servidor HTTP local apontando para `dist/` (não abra apenas por `file://`). Confira galeria e menu com Tab/Escape, player, telas pequenas e login autorizado. Falhas de rede devem aparecer no painel sem deixar controles de edição ativos.

### Importação de exemplos e registros antigos

- A importação usa IDs estáveis e não altera exemplos já importados, mesmo que tenham sido editados. É uma operação atômica: em caso de erro, a transação não grava uma lista parcial.
- Os exemplos sem data completa usam a temporada fixa dezembro/2026–janeiro/2027, não datas fictícias relativas ao dia da importação. Revise-os antes de usar a agenda em produção.
- Registros antigos precisam conter os campos exigidos em `firestore.rules`, incluindo `createdAt` e `updatedAt` do tipo timestamp, para serem editados sob as novas regras. Faça uma cópia dos dados antes de regularizar registros pelo Console ou por ferramenta administrativa confiável.
