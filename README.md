# FuturoVest

Aplicação React + Vite para painel financeiro, e-commerce, folha de pagamento e portfólio institucional.

## Stack
- React 19
- Vite
- Styled Components
- React Router
- Firebase Auth + Firestore
- Recharts
- localStorage para cache/offline

## Scripts
- `npm install`
- `npm run dev` — inicia a API SQLite local e o Vite juntos
- `npm run api` — inicia somente a API local
- `npm run admin:grant email@exemplo.com` — promove uma conta local já cadastrada
- `npm run build`
- `npm run lint`

## Banco e autenticação local

O projeto usa SQLite persistente em `server/data/futurovest.sqlite` e sessões por cookie HttpOnly. Senhas são armazenadas com hash `scrypt`, não em texto puro.

1. Execute `npm run dev`.
2. Crie uma conta em `/register`.
3. Promova o cadastro em outro terminal com `npm run admin:grant email@exemplo.com`.
4. Saia e entre novamente para abrir `/admin/login` e acessar `/admin`.

A integração Firebase anterior ficou isolada em `firebase/`; o código ativo não depende dela nem das variáveis `VITE_FIREBASE_*`.

## Deploy na Vercel

1. Faça push do projeto para o GitHub.
2. Acesse o painel da Vercel e importe o repositório.
3. Configure as variáveis de ambiente com base em [.env.example](.env.example).
4. Use os valores padrão de build:
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
5. Publicação final: clique em Deploy.

### Observação importante
O arquivo [vercel.json](vercel.json) já está configurado para redirecionar todas as rotas para o `index.html`, garantindo navegação SPA correta no Vercel.

## Variáveis de ambiente
Copie [.env.example](.env.example) para `.env` e preencha os valores do Firebase antes de rodar localmente.

## Cadastro e administração

O cadastro exige nome, e-mail, senha, idade, CPF e CNPJ. CPF/CNPJ são normalizados e mantêm validação básica de formato; a conferência de dígitos verificadores foi desativada temporariamente. A área administrativa lista os perfis e permite banir, reabilitar ou excluir todos os cadastros associados a um CNPJ.

Antes de usar a área administrativa:

1. No Firebase Console, crie ou selecione um projeto, registre um app Web e copie os seis valores da configuração para o arquivo `.env` na raiz do projeto. Use [.env.example](.env.example) como referência e substitua todos os valores `your_...`.
2. No mesmo projeto, habilite **Authentication → Método de login → E-mail/senha** e crie o **Firestore Database**.
3. No PowerShell, na pasta do projeto, autentique o Firebase CLI, selecione o projeto e publique regras e funções: `npx firebase-tools login`, `npx firebase-tools use --add` e `npx firebase-tools deploy --only firestore:rules,functions`. O deploy de Cloud Functions pode exigir o plano Blaze e faturamento habilitado.
4. Inicie o site com `npm run dev`, abra `/register` e crie `PedroAdmin@gmail.com` com uma senha privada nova. Não reutilize uma senha compartilhada em chats.
5. Instale o Google Cloud CLI e autentique uma conta Google autorizada a administrar Firebase Authentication, usando `gcloud auth application-default login`.
6. Promova a conta com `node --env-file=.env functions/scripts/grant-admin.mjs PedroAdmin@gmail.com`.
7. Saia e entre novamente na conta; então abra `/admin` ou use o atalho no dashboard.

O script de promoção usa Application Default Credentials localmente e exige permissão para atualizar custom claims. Não coloque chaves de conta de serviço no frontend, em variáveis `VITE_` ou no controle de versão. Banimentos desabilitam contas vinculadas ao CNPJ; exclusões removem a conta do Authentication e o perfil no Firestore e não podem ser desfeitas.
