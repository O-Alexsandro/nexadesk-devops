# Runbook Técnico (1 página) – NexaDesk

## Objetivo
Padronizar deploy e resposta a incidentes, reduzindo risco e tempo de recuperação (MTTR).

---

## Checklist de Deploy (Staging)
- [ ] Workflow **CI - Build, Test, Publish Images** concluiu com sucesso
- [ ] Workflow **CD - Deploy Staging (GitOps)** gerou commit com o SHA
- [ ] Argo CD sincronizou `environments/staging` sem erros
- [ ] Validar:
  - [ ] Frontend responde (HTTP 200)
  - [ ] API: `GET /health` e `GET /api/ping`
  - [ ] Worker em execução (pods Running)
- [ ] Monitorar por 15 minutos:
  - [ ] 5xx da API
  - [ ] latência p95
  - [ ] reinícios (CrashLoop)

## Checklist de Deploy (Produção)
- [ ] Staging aprovado (checks acima)
- [ ] Rodar workflow **CD - Deploy Production (manual promotion)** com `sha=<SHA aprovado>`
- [ ] Argo CD sincronizou `environments/prod` sem erros
- [ ] Monitorar por 30–60 minutos:
  - [ ] taxa de erro (5xx) e latência p95
  - [ ] pods reiniciando / recursos
  - [ ] erros no worker

---

## Resposta a incidente (passo a passo)
1. **Confirmar o impacto**
   - Qual serviço? API / Frontend / Worker
   - Qual sintoma? 5xx, latência, indisponibilidade, erros no loop

2. **Identificar o último deploy**
   - Verificar o último commit de promoção em `environments/prod`
   - Conferir no Argo CD: última sync e status

3. **Decidir rollback (critério mínimo)**
   Faça rollback se ocorrer qualquer um:
   - 5xx sustentado acima do normal (ex.: >2% por 5 min)
   - Aumento significativo de latência (ex.: p95 > 500ms por 10 min)
   - CrashLoopBackOff em pods críticos
   - Regressão funcional crítica reportada por cliente

4. **Executar rollback (GitOps)**
   - `git revert <commit_de_promocao>`
   - `git push`
   - Aguardar Argo CD aplicar automaticamente

5. **Validar restauração**
   - API `/health` e `/api/ping`
   - Frontend HTTP 200
   - Queda de erro/latência para patamar normal

---

## Comunicação (durante o incidente)
- Informar PO com:
  - o que foi afetado
  - horário de início
  - ação tomada (rollback ou mitigação)
  - status atual
- Se houver clientes críticos: enviar atualização curta a cada 30 minutos (ou conforme combinado)

---

## Pós-incidente (blameless)
- Registrar incidente e linha do tempo
- Identificar causa-raiz (técnica e de processo)
- Definir 1–3 ações de prevenção (ex.: testes, alertas, canary, feature flag)
- Atualizar este runbook se necessário
