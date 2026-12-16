// Talks to the PHP API in /api (same domain on Hostinger).
// For local dev against a separate PHP server set NEXT_PUBLIC_API_URL, e.g. http://127.0.0.1:8091/api
export const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");
const ASSET_BASE = API_BASE.replace(/\/api$/, "");

const TOKEN_KEY = "wl_admin_token";

export function getToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_KEY) || "";
}
export function setToken(t: string) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Query = Record<string, string | number | undefined | null>;

export function apiUrl(route: string, query: Query = {}) {
  const qs = new URLSearchParams({ r: route });
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  return `${API_BASE}/index.php?${qs.toString()}`;
}

export async function api<T = Record<string, unknown>>(
  route: string,
  opts: { body?: unknown; query?: Query; auth?: boolean; form?: FormData } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.auth !== false) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  const res = await fetch(apiUrl(route, opts.query), {
    method: body ? "POST" : "GET",
    headers,
    body,
    cache: "no-store",
  });
  let json: { ok?: boolean; error?: string } & Record<string, unknown>;
  try {
    json = await res.json();
  } catch {
    throw new ApiError("The server returned an unexpected response.", res.status);
  }
  if (!res.ok || json.ok === false) {
    if (res.status === 401 && typeof window !== "undefined" && window.location.pathname.startsWith("/admin") && !window.location.pathname.startsWith("/admin/login")) {
      setToken("");
      window.location.assign("/admin/login/");
    }
    throw new ApiError(json.error || "Request failed", res.status);
  }
  return json as T;
}

/** Download a CSV export using the admin token. */
export async function downloadCsv(route: string, query: Query, filename: string) {
  const res = await fetch(apiUrl(route, query), { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) throw new ApiError("Export failed", res.status);
  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Uploaded images live at /uploads on the API host. */
export function asset(src: string | undefined | null) {
  if (!src) return "";
  if (src.startsWith("/uploads/")) return ASSET_BASE + src;
  return src;
}

export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await api<{ url: string }>("upload", { form: fd });
  return r.url;
}
