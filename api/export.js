import { exportJournal } from "../journal-api.mjs";

export async function GET(request) {
  return exportJournal(request);
}
