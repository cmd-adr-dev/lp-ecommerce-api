// src/utils/paths.ts
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "../..");

export const paths = {
  root: rootDir,
  src: path.join(rootDir, "src"),
  /** Öffentliche Dateien – immer vom Projekt-Root (funktioniert mit tsx und node dist) */
  public: path.join(process.cwd(), "public"),
  controllers: path.join(rootDir, "src/controllers"),
  routes: path.join(rootDir, "src/routes"),
};

export { path };
