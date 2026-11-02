import { writeFile } from "node:fs/promises";

// The generated types import `../../cloudflare.config` without an extension,
// which ESM resolution under NodeNext (required for native type stripping)
// cannot resolve. With `skipLibCheck` that failure is silent and every binding
// on `Env` becomes `any`. Marking the folder CommonJS lets the import resolve,
// and survives `cf dev` regenerating `index.d.ts`.
await writeFile(
  ".cloudflare/types/package.json",
  `${JSON.stringify({ type: "commonjs" })}\n`
);
