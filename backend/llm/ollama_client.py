from __future__ import annotations

import os
import random
import re
from typing import Any

import requests


class OllamaClient:
    def __init__(self) -> None:
        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
        self.model = os.getenv("OLLAMA_MODEL", "mixtral:8x7b-instruct")
        self.fallback_model = os.getenv("OLLAMA_FALLBACK_MODEL", "mistral:7b-instruct")
        self.timeout = int(os.getenv("OLLAMA_TIMEOUT_SECONDS", "15"))
        self.temperature = float(os.getenv("OLLAMA_TEMPERATURE", "0.7"))
        self.top_p = float(os.getenv("OLLAMA_TOP_P", "0.9"))
        self.repeat_penalty = float(os.getenv("OLLAMA_REPEAT_PENALTY", "1.1"))
        self.enabled = os.getenv("AETHOS_ENABLE_OLLAMA", "true").lower() != "false"
        self._fallback = random.Random(42)

    def generate(self, system_prompt: str, user_prompt: str, max_tokens: int = 140) -> str:
        if not self.enabled:
            return self._fallback_response(user_prompt)

        primary = self._request_model(
            model=self.model,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            max_tokens=max_tokens,
        )
        if primary:
            return self._limit_sentences(primary, max_sentences=2)

        if self.fallback_model and self.fallback_model != self.model:
            secondary = self._request_model(
                model=self.fallback_model,
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                max_tokens=max_tokens,
            )
            if secondary:
                return self._limit_sentences(secondary, max_sentences=2)

        return self._limit_sentences(self._fallback_response(user_prompt), max_sentences=2)

    def _request_model(
        self,
        *,
        model: str,
        system_prompt: str,
        user_prompt: str,
        max_tokens: int,
    ) -> str:
        try:
            response = requests.post(
                f"{self.base_url}/api/generate",
                json={
                    "model": model,
                    "prompt": f"{system_prompt}\n\n{user_prompt}",
                    "stream": False,
                    "options": {
                        "temperature": self.temperature,
                        "top_p": self.top_p,
                        "repeat_penalty": self.repeat_penalty,
                        "num_predict": max_tokens,
                    },
                },
                timeout=self.timeout,
            )
            response.raise_for_status()
            data: dict[str, Any] = response.json()
            return str(data.get("response", "")).strip()
        except Exception:
            # Degrade gracefully when Ollama is unavailable or model is missing.
            return ""

    def _fallback_response(self, user_prompt: str) -> str:
        snippets = [
            "Good point. I can take this forward with a small, testable step today.",
            "I like that direction. We should keep scope tight and ship one concrete improvement first.",
            "That makes sense. I can connect it to the current Aethos_io project thread.",
            "I hear you. Let's validate quickly before we lock in a bigger decision.",
            "Interesting take. I can turn that into a practical action for this work cycle.",
        ]
        message_match = re.search(r"User message:\s*(.+)", user_prompt, re.DOTALL)
        if message_match:
            stem = message_match.group(1).strip().splitlines()[0][:110]
        else:
            stem = " ".join(user_prompt.split())[:110]
        project_match = re.search(r"Current project:\s*(.+)", user_prompt)
        project_name = project_match.group(1).strip() if project_match else "the active project"
        lowered = stem.lower()

        if "how are" in lowered or "how's" in lowered or "how is" in lowered:
            return f"We're doing well overall. I'm focused on {project_name} right now."
        if "working on" in lowered or "focus" in lowered or "building" in lowered:
            return f"Right now I'm focused on {project_name}. I'm trying to keep the next step practical."

        prefix = self._fallback.choice(snippets)
        if not stem:
            return prefix
        return f"{prefix} On your question: {stem}"

    def _limit_sentences(self, text: str, max_sentences: int = 2) -> str:
        compact = " ".join(text.split())
        if not compact:
            return compact
        parts = re.split(r"(?<=[.!?])\s+", compact)
        selected = [part for part in parts if part][:max_sentences]
        return " ".join(selected).strip()
