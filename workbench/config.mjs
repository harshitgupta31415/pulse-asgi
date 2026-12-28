export const config={
  "slug": "pulse-asgi",
  "fields": [
    {
      "id": "log",
      "label": "Access log",
      "value": "{\"event\":\"access\",\"protocol\":\"http\",\"worker_pid\":120,\"status\":200,\"duration_ms\":12,\"outcome\":\"complete\",\"response_bytes\":80}\n{\"event\":\"access\",\"protocol\":\"http\",\"worker_pid\":120,\"status\":200,\"duration_ms\":28,\"outcome\":\"complete\",\"response_bytes\":40}\n{\"event\":\"access\",\"protocol\":\"http\",\"worker_pid\":121,\"status\":500,\"duration_ms\":311,\"outcome\":\"error\",\"response_bytes\":0}\n{\"event\":\"access\",\"protocol\":\"http\",\"worker_pid\":121,\"status\":null,\"duration_ms\":7,\"outcome\":\"disconnect\",\"response_bytes\":0}\n{\"event\":\"access\",\"protocol\":\"http\",\"worker_pid\":121,\"status\":200,\"duration_ms\":120,\"outcome\":\"complete\",\"response_bytes\":512}",
      "kind": "text",
      "rows": 10
    },
    {
      "id": "slow",
      "label": "Slow request threshold (ms)",
      "value": 100,
      "kind": "number",
      "min": 0,
      "max": 86400000,
      "step": 1
    }
  ]
}
