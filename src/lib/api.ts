import { toPaginatedProperties, toRoleResponse } from "./transform";
import type { PaginatedProperties, RoleResponse } from "../types";

const BASE = "";
const AUTH_TOKEN = "mock-auth-token";

function baseHeaders(propertyId?: string): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${AUTH_TOKEN}`,
  };
  if (propertyId !== undefined) {
    if (!propertyId) {
      throw new Error(
        "X-Property-ID is required for context-aware requests but was empty.",
      );
    }
    headers["X-Property-ID"] = propertyId;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res
      .json()
      .catch(() => ({ error: "Unknown error", code: res.status }));
    const err = new Error(body.error ?? "Request failed") as Error & {
      status: number;
    };
    err.status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

export async function fetchProperties(
  page: number = 1,
): Promise<PaginatedProperties> {
  const res = await fetch(`${BASE}/properties?page=${page}`, {
    headers: baseHeaders(),
  });
  const wire =
    await handleResponse<Parameters<typeof toPaginatedProperties>[0]>(res);
  return toPaginatedProperties(wire);
}

export async function fetchPropertyRole(
  propertyId: string,
): Promise<RoleResponse> {
  if (!propertyId) throw new Error("propertyId is required");
  const res = await fetch(`${BASE}/properties/${propertyId}/role`, {
    headers: baseHeaders(propertyId),
  });
  const wire = await handleResponse<Parameters<typeof toRoleResponse>[0]>(res);
  return toRoleResponse(wire);
}

export async function postAction(
  propertyId: string,
): Promise<{ message: string }> {
  if (!propertyId)
    throw new Error("Active property context is required for this action.");
  const res = await fetch(`${BASE}/action`, {
    method: "POST",
    headers: baseHeaders(propertyId),
  });
  return handleResponse<{ message: string }>(res);
}

export async function devDowngrade(propertyId: string): Promise<void> {
  const res = await fetch(`${BASE}/dev/downgrade`, {
    method: "POST",
    headers: baseHeaders(propertyId),
  });
  await handleResponse<unknown>(res);
}

export async function devUpgrade(propertyId: string): Promise<void> {
  const res = await fetch(`${BASE}/dev/upgrade`, {
    method: "POST",
    headers: baseHeaders(propertyId),
  });
  await handleResponse<unknown>(res);
}
