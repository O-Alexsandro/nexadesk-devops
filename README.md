# NexaDesk – Proposta DevOps (GitHub Actions + GitOps) com rollback seguro

Este repositório entrega uma arquitetura DevOps ponta a ponta para a NexaDesk, com foco em:
- **Automação** (build, testes, artefatos e deploy)
- **Ambientes versionados** (staging e prod)
- **Rollback seguro** (via Git)
- **Operação consistente Dev–Ops** com observabilidade e runbook

> **Premissa**: o cluster Kubernetes já existe e o banco é gerenciado fora do cluster.

---

## Componentes
- **API**: Node.js (Express) – `/health`, `/ready`, `/api/ping`
- **Worker**: Node.js – loop assíncrono (placeholder)
- **Frontend**: SPA placeholder servida por Nginx, com proxy `/api` para a API

---

## Estrutura do repositório

- `app/` – código e Dockerfiles (api/worker/frontend)
- `.github/workflows/` – pipelines CI/CD declarativos (GitHub Actions)
- `k8s/base/` – manifests base (Kustomize)
- `environments/staging/` – overlay de staging (versionado)
- `environments/prod/` – overlay de produção (versionado)
- `RUNBOOK.md` – runbook técnico (1 página)
- `observability/` – orientação mínima de observabilidade

---

## Como funciona (visão de arquitetura)

### CI (GitHub Actions)
Para **PRs** e **push na main**:
1. Instala dependências e roda testes (api/worker/frontend)
2. Em `push` na `main`, **builda e publica imagens** no GHCR (GitHub Container Registry)
3. Tags publicadas:
   - `${GITHUB_SHA}` (imutável, usada para promoção/rollback)
   - `latest` (conveniência)

### CD (GitOps)
A entrega por ambiente é **declarativa via Git**:
- `environments/staging/kustomization.yaml`
- `environments/prod/kustomization.yaml`

> Um controlador GitOps (ex.: **Argo CD** ou **Flux**) observa o repositório e sincroniza o cluster.

**Staging**
- Ao finalizar o workflow de CI com sucesso, o workflow `deploy-staging.yml` atualiza `newTag` (kustomize) para o SHA do build e faz commit.
- O Argo CD aplica automaticamente.

**Produção**
- Promoção é **manual** via `workflow_dispatch` (`deploy-prod.yml`) informando o SHA aprovado.
- O Argo CD aplica automaticamente.

---

## Rollback seguro (padrão)
Rollback não depende de acesso manual ao cluster:

1. Identifique o commit de promoção (ex.: `chore(prod): promote images to <sha>`)
2. Execute:
   - `git revert <commit>`
3. O controlador GitOps aplica o estado anterior.

---

## Pré-requisitos para uso real
1. Criar o repositório no GitHub e habilitar GHCR (Packages).
2. Ajustar `alexsandro-owner` nos manifests/kustomizations para o **owner** correto:
   - `ghcr.io/<SEU_OWNER>/nexadesk-api`
   - `ghcr.io/<SEU_OWNER>/nexadesk-worker`
   - `ghcr.io/<SEU_OWNER>/nexadesk-frontend`
3. Instalar e configurar **Argo CD** (ou Flux) apontando para:
   - `environments/staging`
   - `environments/prod`

---

## Fluxo de deploy (resumo operacional)
1. Abrir PR → CI roda testes
2. Merge na `main` → imagens são publicadas no GHCR
3. Staging atualiza automaticamente via GitOps (commit gerado pelo workflow)
4. Produção: rodar workflow manual `CD - Deploy Production` e informar o SHA desejado

---

## Métricas DORA (como evidência)
- **Lead time for changes**: merge → commit de promoção em prod → sync concluído
- **Deployment frequency**: quantidade de promoções em prod (commits / período)
- **Change failure rate**: % promoções que exigiram rollback/hotfix
- **MTTR**: tempo do alerta até serviço restaurado (rollback via Git)

Consulte `RUNBOOK.md` para resposta a incidentes.
