import { API_BASE_URL, apiRequest } from "@/services/api/http";

export type DotnetHealthResponse = {
  success: boolean;
  message: string;
  timestamp: string;
};

export const DOTNET_TEST_ENDPOINT = `${API_BASE_URL}/testing`;

export async function testDotnetEndpoint(signal?: AbortSignal): Promise<DotnetHealthResponse> {
  const response = await apiRequest<unknown>("testing", { signal }, 60000);
  if (typeof response !== "object" || response === null || !("success" in response) || typeof response.success !== "boolean" || !("message" in response) || typeof response.message !== "string" || !("timestamp" in response) || typeof response.timestamp !== "string") {
    throw new Error("The endpoint responded, but its JSON did not match the expected health-check format.");
  }
  return response as DotnetHealthResponse;
}
