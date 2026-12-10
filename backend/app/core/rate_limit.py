from __future__ import annotations

import math
import threading
import time
from collections import defaultdict, deque

from fastapi import Request


class InMemoryRateLimiter:
    """Thread-safe sliding-window in-memory rate limiter keyed by client IP."""

    def __init__(
        self,
        max_requests: int = 5,
        window_seconds: int = 600,
        enabled: bool = True,
    ) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.enabled = enabled
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def configure(
        self,
        *,
        max_requests: int | None = None,
        window_seconds: int | None = None,
        enabled: bool | None = None,
    ) -> None:
        with self._lock:
            if max_requests is not None:
                self.max_requests = max_requests
            if window_seconds is not None:
                self.window_seconds = window_seconds
            if enabled is not None:
                self.enabled = enabled

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()

    def check(self, key: str) -> tuple[bool, int]:
        """Record a hit for `key` if allowed. Returns (allowed, retry_after_seconds)."""
        if not self.enabled:
            return True, 0

        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= self.max_requests:
                retry_after = max(1, math.ceil(bucket[0] + self.window_seconds - now))
                return False, retry_after

            bucket.append(now)
            return True, 0


_TRUSTED_PROXY_HOSTS = {"127.0.0.1", "::1", "localhost", "testclient"}


def extract_client_ip(request: Request) -> str:
    """
    Extract the real client IP address behind a reverse proxy (Caddy).

    When Uvicorn runs with `--proxy-headers --forwarded-allow-ips=127.0.0.1`,
    ASGI `request.client.host` is already rewritten to the real client IP.
    If `request.client.host` is still a local proxy/test address, fall back to
    `X-Real-IP` or `X-Forwarded-For` (rightmost non-proxy hop to resist spoofing).
    """
    client_host = (
        request.client.host if request.client and request.client.host else None
    )

    if client_host and client_host not in _TRUSTED_PROXY_HOSTS:
        return client_host

    real_ip = request.headers.get("x-real-ip", "").strip()
    if real_ip:
        return real_ip

    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        parts = [part.strip() for part in forwarded.split(",") if part.strip()]
        for candidate in reversed(parts):
            if candidate not in _TRUSTED_PROXY_HOSTS:
                return candidate
        if parts:
            return parts[0]

    return client_host or "unknown"


lead_rate_limiter = InMemoryRateLimiter()
