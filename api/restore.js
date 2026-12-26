import { restoreJournal } from "../journal-api.mjs";

export async function POST(request) {
  return restoreJournal(request);
}
