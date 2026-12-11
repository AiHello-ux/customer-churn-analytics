const TOKEN_STORAGE_KEY = 'keeploop_auth_token';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function requestUrl<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(detail.detail || `API error ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const apiGet = <T,>(path: string) => requestUrl<T>(`/api/keeploop/${path}`);

export const apiPost = <T,>(path: string, body: unknown) =>
  requestUrl<T>(`/api/keeploop/${path}`, { method: 'POST', body: JSON.stringify(body) });

export const apiRootGet = <T,>(path: string) => requestUrl<T>(`/api/${path}`);

export const apiRootPost = <T,>(path: string, body: unknown) =>
  requestUrl<T>(`/api/${path}`, { method: 'POST', body: JSON.stringify(body) });
