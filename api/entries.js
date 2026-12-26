import { createEntry, listJournal } from "../journal-api.mjs";

export async function GET(request) {
  return listJournal(request);
}

export async function POST(request) {
  return createEntry(request);
}
