# MDEstoque

Sistema de gestão e controle de estoque com cadastro de produtos e categorias, registro de entradas e saídas, gerenciamento de usuários e dashboard gerencial com indicadores de estoque e movimentação.

**Acesso ao sistema:** https://estoque-md.vercel.app

## Arquitetura

| Componente | Diretório | Tecnologia | Hospedagem |
|---|---|---|---|
| Frontend | `b7estoque-frontend` | Next.js | Vercel |
| Backend/API | `b7estoque-backend` | Node.js 22, Express, Drizzle ORM | Vercel |
| Banco de dados | — | PostgreSQL | Supabase (`estoque_md`) |

## Variáveis de ambiente

Não publique arquivos `.env`, senhas, tokens ou credenciais no GitHub.

| Aplicação | Variável | Finalidade |
|---|---|---|
| Frontend | `NEXT_PUBLIC_API_BASE_URL` | Endereço base da API, sem `/api` e sem barra no final |
| Backend | `DATABASE_URL` | Conexão com o PostgreSQL do Supabase, utilizando o Transaction Pooler na porta 6543 |
| Backend | `BASE_URL` | URL pública da API |

## Execução local

**Requisitos:** Node.js 22 e Docker Desktop.

### 1. Backend e banco de dados

No primeiro terminal, na raiz do projeto:

```powershell
cd b7estoque-backend
docker compose up -d --build
```

### 2. Frontend

No segundo terminal:

```powershell
cd b7estoque-frontend
npm install
npm run dev
```

### 3. Configuração local

No arquivo `b7estoque-frontend/.env`, configure:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3001
```

Essa configuração direciona as movimentações para a API local e o banco executado no Docker.

**Atenção:** quando configurado com o endereço da API de produção, o frontend local poderá realizar operações no banco real do Supabase.

## Publicação de alterações

O projeto está conectado ao GitHub e configurado para deploy automático na Vercel pela branch `main`.

Para publicar alterações:

```powershell
git pull
git status
git add .
git commit -m "Descricao das alteracoes"
git push
```

Após o envio, a Vercel inicia automaticamente o processo de deploy, desde que a integração com o GitHub esteja ativa e configurada para a branch `main`.

## Banco de dados e migrações

Alterações na estrutura do banco de dados, especialmente nos arquivos de schema em `b7estoque-backend/src/db/schema`, podem exigir migrações no Supabase.

O deploy da aplicação não garante que a estrutura do banco será atualizada automaticamente.

Antes de alterações estruturais, recomenda-se realizar backup e validar a migração.

## Regras do dashboard

- Períodos de análise: últimos 7 dias, últimos 30 dias, mês atual e mês anterior.
- O saldo e o valor total do estoque representam a posição atual.
- A cobertura e os itens parados utilizam o histórico de movimentações dos últimos 30 dias.
- **Crítico:** estoque zerado ou cobertura inferior a 7 dias.
- **Atenção:** estoque próximo do mínimo, cobertura inferior a 15 dias ou saldo acima do máximo.
- A cobertura é calculada somente quando existe histórico suficiente para uma estimativa confiável.

## Limitações conhecidas

- O envio de fotos de usuários ainda não está adaptado ao armazenamento persistente em produção.
- A edição direta do saldo no cadastro do produto não gera uma movimentação no histórico.

---

**Projeto elaborado por Manoel Armenteiro Diger Neto**
