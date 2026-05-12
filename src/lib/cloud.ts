import type { AlbumState } from "./types";

export async function pullFromCloud(): Promise<AlbumState | null> {
  const res = await fetch("/api/state");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`pull failed: ${res.status}`);
  return res.json() as Promise<AlbumState>;
}

export async function pushToCloud(state: AlbumState): Promise<void> {
  const res = await fetch("/api/state", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state),
  });
  if (!res.ok) throw new Error(`push failed: ${res.status}`);
}
