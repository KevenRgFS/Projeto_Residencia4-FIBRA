# Backend FIBRA

API REST em Express e PostgreSQL para empresas, ações, participações, interações de CRM, engajamento, alertas e sincronização com HubSpot.

## Executar

1. Instale uma instância PostgreSQL e crie um banco vazio.
2. Copie `.env.example` para `.env` e preencha `DATABASE_URL` e `JWT_SECRET`. Para usar o Supabase, copie a connection string PostgreSQL em **Project Settings → Database → Connection string** para `DATABASE_URL` e defina `DATABASE_SSL=true`. Mantenha a senha apenas no `.env` local; não a envie ao repositório.
3. Na pasta `backend`, rode `npm install` e `npm run migrate`. A migration cria as tabelas no banco apontado por `DATABASE_URL`; com a URL do Supabase, elas serão criadas no projeto Supabase.
4. Crie o primeiro usuário definindo `USER_NAME`, `USER_EMAIL` e `USER_PASSWORD` no ambiente e rode `npm run create-user`. A senha precisa ter pelo menos 12 caracteres. Para perfil `empresa`, informe também `USER_COMPANY_ID`.
5. Rode `npm run dev`. A API fica em `http://localhost:3000`; `GET /health` verifica banco e serviço.

## Publicar a API no Render

O arquivo `render.yaml` na raiz do repositório configura um serviço web para esta API. No Render, crie um Blueprint conectado ao repositório e à branch `master`. Ao configurar o serviço:

1. Defina `DATABASE_URL` com a connection string PostgreSQL do projeto Supabase e mantenha `DATABASE_SSL=true`.
2. Defina `CORS_ORIGIN` com a origem exata do site publicado na Vercel, sem barra final (por exemplo, `https://projeto-residencia4-fibra.vercel.app`).
3. O Render gera `JWT_SECRET` automaticamente. Não compartilhe nem adicione valores secretos ao repositório.
4. Após o primeiro deploy, confirme que `https://<servico>.onrender.com/health` informa `status: ok` e `database: connected`. No Shell do serviço, rode `npm run migrate`.
5. Para criar a primeira conta, configure temporariamente `USER_NAME`, `USER_EMAIL` e `USER_PASSWORD` nas variáveis do serviço, rode `npm run create-user` no Shell e depois remova `USER_PASSWORD`.
6. Na Vercel, adicione `VITE_API_URL=https://<servico>.onrender.com/api/v1` às variáveis de ambiente de produção e faça um novo deploy. O login só aceita contas existentes com status `ativo`.

## Autenticação e perfis

`POST /api/v1/auth/login` recebe `email` e `password` e devolve um JWT Bearer com validade de 8 horas. Rotas de negócio exigem esse token. `GET /api/v1/auth/me` retorna o perfil vinculado ao token atual e `PATCH /api/v1/auth/me` atualiza nome, e-mail, telefone e cargo do próprio usuário. Os perfis `admin`, `gestor` e `analista` têm acesso conforme a operação; `empresa` só pode consultar a própria organização e não acessa painel consolidado.

## Rotas

- `GET /api/v1/empresas`: busca e filtros `search`, `sector`, `size`, `type`, `union`, `engagement`, `page`, `perPage`.
- `GET|POST /api/v1/empresas/:id`; `PATCH /api/v1/empresas/:id`.
- `GET /api/v1/empresas/duplicates` e `POST /api/v1/empresas/:id/merge` (admin).
- `GET|POST /api/v1/acoes` e `GET /api/v1/acoes/:id`.
- `GET|POST /api/v1/participacoes`, `POST /api/v1/participacoes/lote`, `GET /api/v1/participacoes/empresa/:empresaId`, `DELETE /api/v1/participacoes/:id`.
- `GET /api/v1/engajamento/:empresaId`, `PATCH|DELETE /api/v1/engajamento/empresas/:empresaId/override`.
- `GET /api/v1/interacoes` e `POST /api/v1/interacoes`.
- `GET /api/v1/dashboard/overview`, com filtros de data `inicio` e `fim`.
- `GET /api/v1/insights` devolve alertas de alto potencial sem participação nos últimos seis meses e pendências de qualidade de dados.
- `GET /api/v1/sincronizacao` e `POST /api/v1/sincronizacao/hubspot` (admin).
- `POST /api/v1/empresas/importacao` recebe planilha XLSX ou CSV e grava as empresas no PostgreSQL configurado em `DATABASE_URL` (incluindo Supabase).

Exemplo de participação:

```json
{
  "empresaId": 123,
  "acaoId": 45,
  "dataParticipacao": "2026-09-14",
  "status": "presente"
}
```

## HubSpot e engajamento

Configure `HUBSPOT_ACCESS_TOKEN` para habilitar a sincronização. `HUBSPOT_SYNC_CRON` usa a sintaxe cron do node-cron; o padrão do exemplo é diário à meia-noite. A sincronização importa organizações e endereços disponíveis na API, registra execução e isola dados sem nome ou que falharem na importação. O nome da propriedade customizada de CNPJ é opcional em `HUBSPOT_CNPJ_PROPERTY`.

O score atual é uma regra determinística inicial, não um modelo de IA validado: participação concluída, diversidade de tipos de ação e interações recentes formam a pontuação de 0 a 10; empresas de alto potencial sem participação por 180 dias recebem risco alto. Os pesos e limites devem ser validados com a FIBRA antes de uso decisório. A rota de insights informa que opera por regras, não por LLM. O documento não fornece token HubSpot, provedor/chave de IA, definição final de pesos nem regras de autorização por sindicato; esses itens não são inventados pelo backend.

## Verificação

Rode `npm test` na pasta `backend`. As migrations são idempotentes e podem ser aplicadas com `npm run migrate` após configurar o banco.
