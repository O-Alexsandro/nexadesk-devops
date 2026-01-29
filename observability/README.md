# Observabilidade (mínimo viável)

## Objetivo
Garantir detecção e diagnóstico rápido de incidentes, com trilha clara:
- Métricas (Prometheus)
- Dashboards (Grafana)
- Logs (Loki)
- Tracing (OpenTelemetry)

## SLIs sugeridos
- API: taxa de erro 5xx, latência p95, disponibilidade do /health
- Frontend: disponibilidade HTTP 2xx
- Worker: taxa de processamento (eventos/min), erros no loop

## Alertas mínimos
- API 5xx > 2% por 5 minutos
- Latência p95 > 500ms por 10 minutos
- Pods em CrashLoopBackOff > 0 por 2 minutos
