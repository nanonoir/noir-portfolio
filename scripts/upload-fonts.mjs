// Maintenance script: uploads the files listed in fonts.lock.json from the
// local, git-ignored font directory to the private Vercel Blob store.
// Run only when the font files change:
//   node --env-file=.env.local scripts/upload-fonts.mjs
// Each file must already match its checksum in fonts.lock.json.

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { put } from "@vercel/blob";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(await readFile(path.join(root, "fonts.lock.json"), "utf8"));
const token = process.env.BLOB_READ_WRITE_TOKEN;

if (!token) {
  console.error("[upload-fonts] BLOB_READ_WRITE_TOKEN is not set.");
  process.exit(1);
}

for (const file of lock.files) {
  const body = await readFile(path.join(root, lock.directory, file.name));
  const digest = createHash("sha256").update(body).digest("hex");
  if (digest !== file.sha256) {
    console.error(`[upload-fonts] ${file.name} does not match fonts.lock.json; nothing uploaded for it.`);
    process.exit(1);
  }

  const blob = await put(`${lock.blobPrefix}/${file.name}`, body, {
    access: "private",
    token,
    contentType: "font/otf",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  console.log(`[upload-fonts] uploaded ${blob.pathname}`);
}
