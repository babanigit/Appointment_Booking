import { API_BASE_URL, apiRequest } from "@/services/api/http";

export type DotnetHealthResponse = {
  success: boolean;
  message: string;
  timestamp: string;
};

export const DOTNET_TEST_ENDPOINT = `${API_BASE_URL}/testing`;

export async function testDotnetEndpoint(): Promise<DotnetHealthResponse> {
  const response = await apiRequest<unknown>("testing");
  if (typeof response !== "object" || response === null || !("success" in response) || !("message" in response) || !("timestamp" in response)) {
    throw new Error("The endpoint responded, but its JSON did not match the expected health-check format.");
  }
  return response as DotnetHealthResponse;
}
