"use client";

import { useEffect, useState } from "react";
import { testDotnetEndpoint } from "@/services/dotnetHealthCheck";

const RETRY_DELAY_MS = 5000;

export default function ApiStartupGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    async function check() {
      try {
        const health = await testDotnetEndpoint(controller.signal);
        if (controller.signal.aborted) return;
        if (health.success) {
          setReady(true);
          return;
        }
      } catch {
        if (controller.signal.aborted) return;
      }
      setFailed(true);
      retryTimer = setTimeout(() => {
        setFailed(false);
        void check();
      }, RETRY_DELAY_MS);
    }

    void check();
    return () => {
      controller.abort();
      clearTimeout(retryTimer);
    };
  }, [attempt]);

  if (ready) return children;

  return <main className="api-startup" aria-busy={!failed}>
    <section className="api-startup-card" aria-live="polite" role="status">
      <div className="api-startup-mark" aria-hidden="true">✳</div>
      <div className="api-startup-spinner" aria-hidden="true" />
      <h1>{failed ? "Waiting for the clinic server" : "Starting the clinic server"}</h1>
      <p>{failed ? "The API is still unavailable. We’ll try again automatically in a few seconds." : "The server may take a little while to wake up. This page will open automatically when it is ready."}</p>
      {failed && <button className="button button-secondary" type="button" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>Try again now</button>}
    </section>
  </main>;
}
