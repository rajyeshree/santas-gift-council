import type {
  CouncilResponse,
  GiftRequest,
  HealthResponse,
  HistoryItem,
  SavedGiftRecord,
} from "../types/council";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export class ApiClientError extends Error {
  status: number;
  canUseDemoFallback: boolean;

  constructor(message: string, status = 500, canUseDemoFallback = false) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.canUseDemoFallback = canUseDemoFallback;
  }
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiClientError(
      "Could not reach Santa's Workshop backend. Ensure the FastAPI server is running on port 8000.",
      0,
      false
    );
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let canUseDemoFallback = false;
    try {
      const payload = await response.json();
      if (typeof payload?.detail === "string") {
        message = payload.detail;
      } else if (payload?.detail?.error) {
        message = payload.detail.error;
        canUseDemoFallback = Boolean(payload.detail.can_use_demo_fallback);
      } else if (Array.isArray(payload?.detail) && payload.detail[0]?.msg) {
        message = payload.detail[0].msg;
      }
    } catch {
      // keep default status text
    }
    throw new ApiClientError(message, response.status, canUseDemoFallback);
  }

  return (await response.json()) as T;
}

export function fetchHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>("/api/health");
}

export function conveneCouncil(payload: GiftRequest): Promise<CouncilResponse> {
  return requestJson<CouncilResponse>("/api/council/convene", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function reaskElves(payload: GiftRequest): Promise<CouncilResponse> {
  return requestJson<CouncilResponse>("/api/council/reask", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listSavedGifts(): Promise<SavedGiftRecord[]> {
  return requestJson<SavedGiftRecord[]>("/api/gifts");
}

export function saveGiftToDashboard(
  recipientLabel: string,
  councilResult: CouncilResponse
): Promise<SavedGiftRecord> {
  return requestJson<SavedGiftRecord>("/api/gifts", {
    method: "POST",
    body: JSON.stringify({
      recipient_label: recipientLabel,
      council_result: councilResult,
    }),
  });
}

export function deleteSavedGift(giftId: string): Promise<{ deleted: boolean }> {
  return requestJson<{ deleted: boolean }>(`/api/gifts/${encodeURIComponent(giftId)}`, {
    method: "DELETE",
  });
}

export function listHistory(): Promise<HistoryItem[]> {
  return requestJson<HistoryItem[]>("/api/history");
}

export function deleteHistoryItem(itemId: string): Promise<{ deleted: boolean }> {
  return requestJson<{ deleted: boolean }>(`/api/history/${encodeURIComponent(itemId)}`, {
    method: "DELETE",
  });
}
