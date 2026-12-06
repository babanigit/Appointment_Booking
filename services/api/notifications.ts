import { apiRequest, unwrapList } from "@/services/api/http";
import type { EmailNotification } from "@/services/api/types";

export async function listNotifications(): Promise<EmailNotification[]> {
  const response = await apiRequest<unknown>("notifications");
  return unwrapList<EmailNotification>(response, ["notifications"])
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
