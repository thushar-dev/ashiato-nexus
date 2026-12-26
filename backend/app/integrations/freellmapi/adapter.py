# FreeLLMAPI integration.
"""Server-side FreeLLMAPI adapter (OpenAI-compatible) with timeout, retry, and fallback."""

from __future__ import annotations

import os
import time
import uuid
from dataclasses import dataclass
import httpx


@dataclass
class AdapterResult:
    content: str
    model: str
    latency_ms: int
    provider_mode: str  # "freellmapi_live" | "deterministic_fallback"
    request_id: str
    error: str | None = None


class FreeLLMAdapter:
    def __init__(self) -> None:
        self.base_url = os.getenv("FREELLMAPI_BASE_URL", "http://localhost:3001/v1").rstrip("/")
        self.api_key = os.getenv("FREELLMAPI_API_KEY", "replace_me")
        self.configured_model = os.getenv("FREELLMAPI_MODEL", "auto")
        self.timeout_seconds = float(os.getenv("FREELLMAPI_TIMEOUT_SECONDS", "4.0"))

    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key != "replace_me")

    def inspect_models(self) -> dict:
        if not self.is_configured():
            return {
                "reachable": False,
                "mode": "deterministic_fallback",
                "base_url": self.base_url,
                "configured_model": self.configured_model,
                "models": [],
                "note": "FREELLMAPI_API_KEY is not configured; using deterministic fallback.",
            }
        try:
            with httpx.Client(timeout=2.5) as client:
                res = client.get(
                    f"{self.base_url}/models",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                )
                res.raise_for_status()
                data = res.json()
                models = [m.get("id") for m in data.get("data", []) if isinstance(m, dict) and m.get("id")]
                return {
                    "reachable": True,
                    "mode": "freellmapi_live",
                    "base_url": self.base_url,
                    "configured_model": self.configured_model,
                    "models": models[:15],
                    "note": "FreeLLMAPI model catalog reachable.",
                }
        except Exception as exc:
            return {
                "reachable": False,
                "mode": "deterministic_fallback",
                "base_url": self.base_url,
                "configured_model": self.configured_model,
                "models": [],
                "note": f"Provider unreachable ({type(exc).__name__}); using deterministic fallback.",
            }

    def chat_completion(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        fallback_content: str,
        max_retries: int = 1,
    ) -> AdapterResult:
        req_id = f"ai-{uuid.uuid4().hex[:10]}"
        start = time.perf_counter()

        if not self.is_configured():
            return AdapterResult(
                content=fallback_content,
                model="deterministic-campus-engine",
                latency_ms=int((time.perf_counter() - start) * 1000),
                provider_mode="deterministic_fallback",
                request_id=req_id,
            )

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "X-Request-ID": req_id,
        }
        payload = {
            "model": self.configured_model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.2,
        }

        last_err: str | None = None
        for attempt in range(max_retries + 1):
            try:
                with httpx.Client(timeout=self.timeout_seconds) as client:
                    res = client.post(
                        f"{self.base_url}/chat/completions",
                        headers=headers,
                        json=payload,
                    )
                    res.raise_for_status()
                    body = res.json()
                    choices = body.get("choices") or []
                    text = choices[0]["message"]["content"] if choices else ""
                    if not text.strip():
                        raise ValueError("Empty model response")
                    return AdapterResult(
                        content=text.strip(),
                        model=body.get("model", self.configured_model),
                        latency_ms=int((time.perf_counter() - start) * 1000),
                        provider_mode="freellmapi_live",
                        request_id=req_id,
                    )
            except Exception as exc:
                last_err = f"{type(exc).__name__}: {exc}"
                if attempt < max_retries:
                    time.sleep(0.25 * (attempt + 1))

        return AdapterResult(
            content=fallback_content,
            model="deterministic-campus-engine",
            latency_ms=int((time.perf_counter() - start) * 1000),
            provider_mode="deterministic_fallback",
            request_id=req_id,
            error=last_err,
        )


freellm_adapter = FreeLLMAdapter()
