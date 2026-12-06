"use client";

import { useState } from "react";
import { DOTNET_TEST_ENDPOINT, testDotnetEndpoint, type DotnetHealthResponse } from "@/services/dotnetHealthCheck";

type TestState = "idle" | "checking" | "success" | "error";

export default function DotnetApiTestPanel() {
  const [status, setStatus] = useState<TestState>("idle");
  const [result, setResult] = useState<DotnetHealthResponse | null>(null);
  const [error, setError] = useState("");
  const [responseTime, setResponseTime] = useState<number | null>(null);

  const runTest = async () => {
    setStatus("checking");
    setResult(null);
    setError("");
    const startedAt = performance.now();
    try {
      const health = await testDotnetEndpoint();
      setResult(health);
      setResponseTime(Math.round(performance.now() - startedAt));
      setStatus(health.success ? "success" : "error");
      if (!health.success) setError(health.message || "The API reported an unsuccessful health check.");
    } catch (caught) {
      setStatus("error");
      setError(caught instanceof Error ? caught.message : "The API health check failed.");
      setResponseTime(Math.round(performance.now() - startedAt));
    }
  };

  return <section className={`api-test-panel api-test-${status}`} aria-labelledby="api-test-title">
    <div className="api-test-icon" aria-hidden="true">{status === "success" ? "✓" : status === "error" ? "!" : "↗"}</div>
    <div className="api-test-content">
      <div className="api-test-heading"><div><h2 id="api-test-title">.NET API connection</h2><p>Test the health endpoint before connecting the other API routes.</p></div><span className={`api-test-badge api-badge-${status}`}>{status === "checking" ? "Checking…" : status === "success" ? "Connected" : status === "error" ? "Connection failed" : "Not tested"}</span></div>
      <code className="api-endpoint">GET&nbsp; {DOTNET_TEST_ENDPOINT}</code>
      {status === "success" && result && <div className="api-result"><strong>{result.message}</strong><span>HTTP 200 · {responseTime} ms</span><small>API time: {new Date(result.timestamp).toLocaleString()}</small></div>}
      {status === "error" && <div className="api-error" role="alert"><strong>Health check failed</strong><span>{error}</span><small>For browser requests, the API must allow this site&apos;s origin in its CORS policy and present a trusted HTTPS certificate.</small></div>}
      <div className="api-test-footer"><span>{status === "success" ? "The test endpoint is ready." : "No appointment data is sent by this test."}</span><button className="button button-primary api-test-button" type="button" onClick={() => void runTest()} disabled={status === "checking"}>{status === "checking" ? <><span className="api-spinner"/>Testing endpoint…</> : status === "success" || status === "error" ? "Test again" : "Test connection"}</button></div>
    </div>
  </section>;
}
