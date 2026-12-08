// Provisions the proprietary Neue Montreal files before `next dev` / `next build`.
//
// The files are never committed (public repository). Each file listed in
// fonts.lock.json is taken from the local, git-ignored font directory when its
// SHA-256 matches; otherwise it is downloaded from the private Vercel Blob
// store and verified. Any missing credential, missing blob or checksum
// mismatch stops the build: there is no fallback font.

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(await readFile(path.join(root, "fonts.lock.json"), "utf8"));
const directory = path.join(root, lock.directory);

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function fail(message) {
  console.error(`\n[fetch-fonts] ${message}\n`);
  process.exit(1);
}

async function readLocal(file) {
  try {
    return await readFile(path.join(directory, file.name));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

// Local development: pick the token up from .env.local (git-ignored) when the
// process environment does not already provide it. Vercel injects it directly.
function resolveToken() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      process.loadEnvFile(path.join(root, ".env.local"));
    } catch {
      // No .env.local: the caller reports the missing token.
    }
  }
  return process.env.BLOB_READ_WRITE_TOKEN;
}

async function download(file) {
  const token = resolveToken();
  if (!token) {
    fail(
      `${file.name} is not in ${lock.directory} and BLOB_READ_WRITE_TOKEN is not set.\n` +
        "Copy the licensed font files into that directory, or provide the token of the private font store.",
    );
  }

  const { get } = await import("@vercel/blob");
  const result = await get(`${lock.blobPrefix}/${file.name}`, { access: "private", token }).catch((error) =>
    fail(`Could not download ${file.name} from the private font store: ${error.message}`),
  );
  if (!result || result.statusCode !== 200) {
    fail(`${file.name} was not found in the private font store (${lock.blobPrefix}/${file.name}).`);
  }
  return Buffer.from(await new Response(result.stream).arrayBuffer());
}

let downloaded = 0;

for (const file of lock.files) {
  const local = await readLocal(file);
  if (local && sha256(local) === file.sha256) continue;
  if (local) {
    console.warn(`[fetch-fonts] ${file.name} does not match fonts.lock.json; replacing it from the private store.`);
  }

  const remote = await download(file);
  const digest = sha256(remote);
  if (digest !== file.sha256) {
    fail(`Checksum mismatch for ${file.name}: expected ${file.sha256}, received ${digest}.`);
  }

  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, file.name), remote);
  downloaded += 1;
}

console.log(
  `[fetch-fonts] ${lock.files.length} font file(s) verified` + (downloaded ? ` (${downloaded} downloaded).` : " (local)."),
);
