# Kubernetes (experimental / no soportado)

Los manifiestos en `k8s/base/` son un **borrador de aprendizaje**. No forman parte del contrato del starter kit.

Para desarrollo y demo usa Docker Compose:

```bash
make up        # desarrollo
make prod-up   # imagen lean (API + SPA)
```

Si experimentas con kind/kubectl, cambia los placeholders de `k8s/base/secret.yaml` y espera posibles roturas sin aviso.
