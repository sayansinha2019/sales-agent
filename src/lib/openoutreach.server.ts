import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import {
  enrichOnboardJson,
  OPENOUTREACH_CONTAINER,
  OPENOUTREACH_DOCKER_RUN_DETACHED,
  OPENOUTREACH_DOCKER_RUN_INTERACTIVE,
  OPENOUTREACH_VOLUME,
  type OnboardJson,
} from "./openoutreach.shared";

export {
  enrichOnboardJson,
  OPENOUTREACH_CONTAINER,
  OPENOUTREACH_DOCKER_RUN_DETACHED,
  OPENOUTREACH_DOCKER_RUN_INTERACTIVE,
  OPENOUTREACH_VOLUME,
  type OnboardJson,
};

const execFileAsync = promisify(execFile);

export type OpenOutreachStatus = {
  running: boolean;
  dockerAvailable: boolean;
  containerRunning: boolean;
  containerName: string;
  vncUrl: string;
  adminUrl: string;
  reachable: {
    vnc_web: boolean;
    vnc: boolean;
    admin: boolean;
  };
  configPath: string;
  dockerRunCommand: string;
};

const DOCKER_PATHS = [
  process.env.DOCKER_BIN,
  "/usr/local/bin/docker",
  "/opt/homebrew/bin/docker",
  "/Applications/Docker.app/Contents/Resources/bin/docker",
  "docker",
].filter(Boolean) as string[];

export function getOpenOutreachDir(cwd = process.cwd()) {
  return path.join(cwd, ".openoutreach");
}

export function getOnboardJsonPath(cwd = process.cwd()) {
  return path.join(getOpenOutreachDir(cwd), "onboard.json");
}

async function findDocker(): Promise<string | null> {
  for (const bin of DOCKER_PATHS) {
    try {
      await execFileAsync(bin, ["--version"], { timeout: 5000 });
      return bin;
    } catch {
      /* try next */
    }
  }
  return null;
}

async function isContainerRunning(dockerBin: string): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync(
      dockerBin,
      ["ps", "--filter", `name=^/${OPENOUTREACH_CONTAINER}$`, "--format", "{{.Names}}"],
      { timeout: 5000 },
    );
    return stdout.trim() === OPENOUTREACH_CONTAINER;
  } catch {
    return false;
  }
}

async function probeUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(2500),
      redirect: "follow",
    });
    return res.status > 0 && res.status < 500;
  } catch {
    return false;
  }
}

export async function checkOpenOutreachStatus(
  cwd = process.cwd(),
): Promise<OpenOutreachStatus> {
  const dockerBin = await findDocker();
  const containerRunning = dockerBin
    ? await isContainerRunning(dockerBin)
    : false;

  const [vncWeb, vnc, admin] = await Promise.all([
    probeUrl("http://127.0.0.1:6080/vnc.html"),
    probeUrl("http://127.0.0.1:5900"),
    probeUrl("http://127.0.0.1:8000/admin/"),
  ]);

  return {
    running: containerRunning || vncWeb || vnc,
    dockerAvailable: !!dockerBin,
    containerRunning,
    containerName: OPENOUTREACH_CONTAINER,
    vncUrl: "http://localhost:6080/vnc.html",
    adminUrl: "http://localhost:8000/admin/",
    reachable: { vnc_web: vncWeb, vnc, admin },
    configPath: getOnboardJsonPath(cwd),
    dockerRunCommand: OPENOUTREACH_DOCKER_RUN_INTERACTIVE,
  };
}

export async function saveOnboardJsonToDisk(
  config: OnboardJson,
  cwd = process.cwd(),
): Promise<{ path: string }> {
  const dir = getOpenOutreachDir(cwd);
  await fs.mkdir(dir, { recursive: true });
  const filePath = getOnboardJsonPath(cwd);
  await fs.writeFile(filePath, JSON.stringify(config, null, 2), "utf8");
  return { path: filePath };
}

export async function copyOnboardJsonToContainer(
  localPath: string,
): Promise<{ copied: boolean; message: string }> {
  const dockerBin = await findDocker();
  if (!dockerBin) {
    return {
      copied: false,
      message:
        "Docker CLI not found. Install Docker Desktop, then run: docker cp .openoutreach/onboard.json openoutreach-atelier:/app/data/onboard.json",
    };
  }

  const running = await isContainerRunning(dockerBin);
  if (!running) {
    return {
      copied: false,
      message: `Container "${OPENOUTREACH_CONTAINER}" is not running. Start it with npm run openoutreach:start`,
    };
  }

  const targets = ["/app/data/onboard.json", "/app/onboard.json"];

  for (const target of targets) {
    try {
      await execFileAsync(dockerBin, [
        "cp",
        localPath,
        `${OPENOUTREACH_CONTAINER}:${target}`,
      ]);
      return {
        copied: true,
        message: `Config copied to ${OPENOUTREACH_CONTAINER}:${target}. Complete onboarding in the VNC view.`,
      };
    } catch {
      /* try next path */
    }
  }

  return {
    copied: false,
    message: "Could not copy config into container. Copy manually via docker cp.",
  };
}

export async function startOpenOutreachContainer(): Promise<{
  started: boolean;
  message: string;
  alreadyRunning?: boolean;
}> {
  const dockerBin = await findDocker();
  if (!dockerBin) {
    return {
      started: false,
      message:
        "Docker not found. Install Docker Desktop from https://www.docker.com/products/docker-desktop/",
    };
  }

  if (await isContainerRunning(dockerBin)) {
    return {
      started: true,
      alreadyRunning: true,
      message: `Container "${OPENOUTREACH_CONTAINER}" is already running. Open http://localhost:6080/vnc.html`,
    };
  }

  try {
    await execFileAsync(dockerBin, ["start", OPENOUTREACH_CONTAINER], {
      timeout: 30_000,
    });
    return {
      started: true,
      message: `Started existing container "${OPENOUTREACH_CONTAINER}". Open http://localhost:6080/vnc.html`,
    };
  } catch {
    /* create new */
  }

  try {
    await execFileAsync(
      dockerBin,
      [
        "run",
        "--pull",
        "always",
        "-d",
        "-p",
        "5900:5900",
        "-p",
        "6080:6080",
        "-v",
        `${OPENOUTREACH_VOLUME}:/app`,
        "--name",
        OPENOUTREACH_CONTAINER,
        "ghcr.io/eracle/openoutreach:latest",
      ],
      { timeout: 300_000 },
    );
    return {
      started: true,
      message: `OpenOutreach started. Open http://localhost:6080/vnc.html to complete LinkedIn onboarding.`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("Conflict") || msg.includes("already in use")) {
      return {
        started: false,
        message: `Name "${OPENOUTREACH_CONTAINER}" already exists. Run: docker start ${OPENOUTREACH_CONTAINER}`,
      };
    }
    return { started: false, message: `Docker run failed: ${msg}` };
  }
}

export function getHostHomeFallbackPath() {
  return path.join(os.homedir(), ".openoutreach", "onboard.json");
}
