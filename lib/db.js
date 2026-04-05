import { createClient } from "@libsql/client";
import { copyFileSync, existsSync } from "fs";
import path from "path";

let _client = null;

function getClient() {
  if (_client) return _client;

  const sourcePath = path.join(process.cwd(), "shop.db");

  // On Vercel the project root is read-only; copy to /tmp so writes work too.
  let dbPath = sourcePath;
  try {
    const tmpPath = "/tmp/shop.db";
    if (!existsSync(tmpPath)) {
      copyFileSync(sourcePath, tmpPath);
    }
    dbPath = tmpPath;
  } catch {
    // Local dev — use the source file directly
  }

  _client = createClient({ url: `file:${dbPath}` });
  return _client;
}

export async function query(sql, params = []) {
  const result = await getClient().execute({ sql, args: params ?? [] });
  return result.rows;
}

export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] ?? null;
}

export async function run(sql, params = []) {
  return await getClient().execute({ sql, args: params ?? [] });
}

export function getClient_() {
  return getClient();
}
