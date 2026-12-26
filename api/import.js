import { importJournal } from "../journal-api.mjs";

export async function POST(request) {
  return importJournal(request);
}
