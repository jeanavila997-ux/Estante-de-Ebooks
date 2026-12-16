import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

/**
 * Configuração persistente da instalação (caminho do banco, pasta de ebooks,
 * segredo JWT). Vive em <userData>/config.json. Env vars sempre vencem, para
 * permitir rodar fora do Electron (ex.: futura API no VPS).
 */

export interface AppConfig {
  dbPath: string;
  ebooksDir: string;
  jwtSecret: string;
}

// Caminhos usados pelas primeiras versões — adotados se já existirem.
const LEGACY_DB_PATH = "D:\\DOWNLOADS\\BANCO DE DADOS\\estante.db";
const LEGACY_EBOOKS_DIR = "D:\\DOWNLOADS\\Ebooks";

let cached: AppConfig | null = null;
let localEnvLoaded = false;

function userDataDir(): string {
  if (process.env.ESTANTE_USER_DATA) return process.env.ESTANTE_USER_DATA;
  // require tardio: fora do Electron (testes/servidor) o módulo não existe.
  const { app } = require("electron");
  return app.getPath("userData");
}

function configFilePath(): string {
  return path.join(userDataDir(), "config.json");
}

export function userDataPath(): string {
  return userDataDir();
}

/**
 * Carrega pares KEY=VALUE de arquivos .env locais (não versionados) para
 * process.env, sem sobrescrever variáveis já definidas. Procurados:
 *   - <userData>/.env   (funciona também no app empacotado)
 *   - <cwd>/.env        (conveniência no modo dev)
 * Útil para fixar, por exemplo, ESTANTE_ADMIN_PASSWORD sem comitar segredos.
 */
export function loadLocalEnv(): void {
  if (localEnvLoaded) return;
  localEnvLoaded = true;
  const files = [
    path.join(userDataDir(), ".env"),
    path.join(process.cwd(), ".env"),
  ];
  for (const file of files) {
    try {
      if (!fs.existsSync(file)) continue;
      const raw = fs.readFileSync(file, "utf-8");
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq <= 0) continue;
        const key = trimmed.slice(0, eq).trim();
        let value = trimmed.slice(eq + 1).trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        if (key && process.env[key] === undefined) process.env[key] = value;
      }
    } catch {
      // Opcional — silencioso quando ausente ou ilegível.
    }
  }
}

function readConfigFile(): Partial<AppConfig> {
  try {
    const raw = fs.readFileSync(configFilePath(), "utf-8");
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed ? parsed : {};
  } catch {
    return {};
  }
}

function writeConfigFile(cfg: AppConfig) {
  try {
    fs.mkdirSync(path.dirname(configFilePath()), { recursive: true });
    fs.writeFileSync(configFilePath(), JSON.stringify(cfg, null, 2), "utf-8");
  } catch (err) {
    console.warn("[config] não foi possível gravar config.json:", err);
  }
}

export function getConfig(): AppConfig {
  if (cached) return cached;

  loadLocalEnv();
  const stored = readConfigFile();
  const base = userDataDir();

  let dbPath =
    process.env.ESTANTE_DB_PATH ||
    stored.dbPath ||
    (fs.existsSync(LEGACY_DB_PATH) ? LEGACY_DB_PATH : "") ||
    path.join(base, "estante.db");

  let ebooksDir =
    process.env.ESTANTE_EBOOKS_DIR ||
    stored.ebooksDir ||
    (fs.existsSync(LEGACY_EBOOKS_DIR) ? LEGACY_EBOOKS_DIR : "") ||
    path.join(base, "ebooks");

  const jwtSecret =
    process.env.ESTANTE_JWT_SECRET ||
    stored.jwtSecret ||
    crypto.randomBytes(32).toString("hex");

  cached = { dbPath, ebooksDir, jwtSecret };

  // Persiste apenas o que não veio de env, para o valor ficar estável entre boots.
  writeConfigFile({
    dbPath: process.env.ESTANTE_DB_PATH ? stored.dbPath || dbPath : dbPath,
    ebooksDir: process.env.ESTANTE_EBOOKS_DIR
      ? stored.ebooksDir || ebooksDir
      : ebooksDir,
    jwtSecret: process.env.ESTANTE_JWT_SECRET
      ? stored.jwtSecret || jwtSecret
      : jwtSecret,
  });

  return cached;
}

export function getDbPath(): string {
  const p = getConfig().dbPath;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  return p;
}

export function getEbooksDir(): string {
  const dir = getConfig().ebooksDir;
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getJwtSecret(): string {
  return getConfig().jwtSecret;
}
