# GESC — Refatoração para Next.js

Branch de trabalho para reconstruir o site do **Grupo de Engenharia de Sistemas Complexos (GESC)** do zero em **Next.js** (App Router + TypeScript), bem componentizado e seguro, usando as API Routes e o roteamento do próprio Next.

O site atual (HTML/CSS/JS estático) está na branch `main` e serve como referência de conteúdo e layout.

## Frentes de trabalho

| Frente | Responsáveis | Objetivo |
| --- | --- | --- |
| Frontend | Daniel, João | Componentização, páginas, estilos e acessibilidade |
| Backend | Daniel, Mauricio | API Routes, camada de conteúdo, segurança e deploy |
| Conteúdo | Beatriz | Inserir textos, imagens e dados reais no site |
| Pesquisa de integrações | Cleo | Blog, e-mail/formulários, analytics e demais ferramentas |
| Testes | Vinicius | Verificar se está tudo certo e montar o relatório de erros |


## Backend (Supabase)

O conteúdo que muda (semestres, oficinas, publicações, bolsistas e colaboradores) e os formulários (inscrições, propostas de oficina e contato) ficam no **Supabase**. Os textos institucionais, os eixos de pesquisa, a coordenação e o mapa do campus continuam no código (`src/data`).

### Configurar

1. Copie `.env.example` para `.env.local` e preencha com as chaves do projeto (Supabase → Project Settings → API Keys).
2. Banco novo: rode `supabase/migrations/0001_inicial.sql` no SQL Editor do Supabase (uma vez).
3. Primeiro admin: `node --env-file=.env.local scripts/criar-admin.mjs voce@exemplo.com`. A senha provisória aparece no terminal; troque em `/admin/conta`. Os outros admins são adicionados pelo painel.
4. `npm run dev` e acesse `/admin`.

Na Vercel, cadastre as mesmas variáveis de ambiente. Sem elas o site continua no ar, mas as listas vindas do banco ficam vazias e os formulários avisam que estão indisponíveis (é assim que o CI roda).

### Como funciona

| Parte | Onde |
| --- | --- |
| Esquema, RLS e função de inscrição | `supabase/migrations/0001_inicial.sql` |
| Leitura pública (páginas, cache de 5 min) | `src/lib/data/publico.ts` |
| APIs dos formulários (validação, anti-spam, limite por IP) | `src/app/api/{inscricoes,propostas,contato}/route.ts` |
| Painel admin | `src/app/admin` (proteção em `src/proxy.ts` + `src/lib/admin/auth.ts`) |
| Clientes Supabase | `src/lib/supabase/` |

- **Semestres**: cada oficina pertence a um semestre (`2027/1`, `2027/2`…; o primeiro ano aceito é 2027). Um semestre só aparece no site quando está *publicado*; as inscrições de alunos e as propostas de oficina abrem e fecham por semestre, no admin.
- **Segurança**: o visitante só lê conteúdo publicado. Os formulários gravam pelo servidor do site com a chave secreta, que nunca vai ao navegador. Só quem está na tabela `admins` lê os dados pessoais.
- **Cache**: as páginas públicas se refazem a cada 5 minutos, e na hora quando algo é salvo no admin.
