import { deleteEntry, updateEntry } from "../../journal-api.mjs";

function entryId(request) {
  const url = new URL(request.url);
  const fromQuery = url.searchParams.get("id");
  if (fromQuery) return fromQuery;
  const parts = url.pathname.split("/").filter(Boolean);
  return decodeURIComponent(parts[parts.length - 1] || "");
}

export async function PUT(request) {
  return updateEntry(request, entryId(request));
}

export async function DELETE(request) {
  return deleteEntry(request, entryId(request));
}
