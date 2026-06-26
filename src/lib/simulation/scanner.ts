import { createServerFn } from "@tanstack/react-start";
import * as fs from "fs/promises";
import * as path from "path";
import * as os from "os";

// Match scaffolder: use /tmp on serverless (Vercel), ./arena locally.
function getArenaDir(templateId: string): string {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "arena", templateId);
  }
  return path.resolve(".", "arena", templateId);
}

export interface ScanResult {
  nodeId: string;
  filePath: string;
  secured: boolean;
  vulnerability: string;
  fixGuide: string;
  fileContent: string;
}

const FILE_MAP: Record<string, string> = {
  internet: "network_config.json",
  fw: "firewall.json",
  lb: "nginx.conf",
  web1: "client_app_1.jsx",
  web2: "client_app_2.jsx",
  api: "server.js",
  auth: "auth.js",
  db1: "mongo.conf",
  db2: "replica.js",
  intsvc: "upload.js",
  emp: "employee.json",
};

// Check if a file's content is secure based on rule definitions
function evaluateSecurity(
  nodeId: string,
  content: string,
): { secured: boolean; vulnerability: string; fixGuide: string } {
  const norm = content.replace(/\s+/g, " ");

  switch (nodeId) {
    case "internet": {
      const isVulnerable = norm.includes("0.0.0.0/0") && norm.includes("ALLOW");
      return {
        secured: !isVulnerable,
        vulnerability: "Public internal network access",
        fixGuide:
          "Change the ingress source rules from '0.0.0.0/0' to an administrative VPN subnet (e.g. '192.168.1.0/24') or remove general ALLOW permissions.",
      };
    }
    case "fw": {
      const isVulnerable =
        norm.includes("port 22") || norm.includes('ssh_access":"0.0.0.0/0') || norm.includes("22");
      // If they removed 22 or changed IP, it's secure
      const clean = !content.includes("22") || !content.includes("0.0.0.0/0");
      return {
        secured: clean,
        vulnerability: "Open SSH Port (Port 22)",
        fixGuide:
          "Restrict Port 22 access in firewall rules to specific developer desks or admin IP range, or remove 22 from general public allowed ports.",
      };
    }
    case "lb": {
      const hasRateLimit =
        content.includes("limit_req") ||
        content.includes("limit_req_zone") ||
        content.includes("rate_limit");
      return {
        secured: hasRateLimit,
        vulnerability: "Missing Rate Limiting",
        fixGuide:
          "Configure nginx rate-limiting rules using 'limit_req_zone' and include 'limit_req' inside the server location directive to throttle scanners.",
      };
    }
    case "web1": {
      const hasDanger =
        content.includes("dangerouslySetInnerHTML") || content.includes("document.write");
      return {
        secured: !hasDanger,
        vulnerability: "Cross-Site Scripting (XSS)",
        fixGuide:
          "Remove the 'dangerouslySetInnerHTML' or raw DOM 'document.write' directives. Use React's standard bracket binding ({content}) to escape input tags automatically.",
      };
    }
    case "web2": {
      const isPermissive =
        content.includes("Access-Control-Allow-Origin', '*'") ||
        content.includes('Access-Control-Allow-Origin", "*"') ||
        content.includes("CORS_ALLOW_ALL_ORIGINS = True");
      return {
        secured: !isPermissive,
        vulnerability: "Permissive CORS Policy (*)",
        fixGuide:
          "Restict CORS origins by replacing the '*' wildcard with a specific domain string like 'https://cyberarena.live' to block browser asset hijacking.",
      };
    }
    case "api": {
      const hasRawQuery =
        content.includes("+ req.params") ||
        content.includes("+ req.query") ||
        content.includes("+ name") ||
        content.includes("%s");
      return {
        secured: !hasRawQuery,
        vulnerability: "SQL Injection",
        fixGuide:
          "Deploy prepared statements. Bind query parameters via array hooks (e.g. 'WHERE id = ?', [id] or ORM parameter bindings) instead of string concatenation.",
      };
    }
    case "auth": {
      const hasHardcodedKey =
        content.includes("super_secret_jwt_key") || content.includes("django-insecure-leaked");
      const hasPlainPassword = content.includes("input === stored");

      let vulnerability = "Hardcoded Secret Keys";
      let fixGuide =
        "Extract the hardcoded cryptographic token into a local environment file loaded securely via 'process.env.JWT_SECRET' or 'os.getenv()'.";

      if (hasPlainPassword) {
        vulnerability = "Weak Passwords Check";
        fixGuide =
          "Replace direct password string comparisons (===) with secure cryptographic hashing algorithms such as 'bcrypt.compare()'.";
      }

      return {
        secured: !hasHardcodedKey && !hasPlainPassword,
        vulnerability,
        fixGuide,
      };
    }
    case "db1": {
      const isVulnerable =
        content.includes("authorization: disabled") ||
        content.includes("DISABLE ROW LEVEL SECURITY") ||
        content.includes("trust");
      return {
        secured: !isVulnerable,
        vulnerability: "Disabled Authentication Access",
        fixGuide:
          "Activate DB credentials controls: set 'authorization: enabled' in mongo.conf, enable Row Level Security, or enforce password auth (md5/scram).",
      };
    }
    case "db2": {
      const isVulnerable =
        content.includes("ssl: false") ||
        content.includes("ssl = false") ||
        content.includes("sslmode=disable");
      return {
        secured: !isVulnerable,
        vulnerability: "Unencrypted Database Replication",
        fixGuide:
          "Secure replication streams by enabling SSL/TLS certificate handshakes (e.g., set 'ssl: true' or 'sslmode=require').",
      };
    }
    case "intsvc": {
      const hasRce =
        content.includes("file.name") &&
        !content.includes("ext") &&
        !content.includes("png") &&
        !content.includes("jpg");
      return {
        secured: !hasRce,
        vulnerability: "Unrestricted File Upload (RCE)",
        fixGuide:
          "Validate uploaded file extensions against an allowlist (e.g. checking if extension matches '.png', '.jpg', or '.jpeg' only) before saving.",
      };
    }
    case "emp": {
      const hasPlainKeys =
        content.includes("AKIAIOS") ||
        content.includes("wJalrXUtn") ||
        content.includes("vercel_token") ||
        content.includes("ssh-rsa");
      return {
        secured: !hasPlainKeys,
        vulnerability: "Plaintext Credential Leak",
        fixGuide:
          "Remove hardcoded credentials from the configuration files. Load keys dynamically from an encrypted vaults helper or keystore.",
      };
    }
    default:
      return { secured: true, vulnerability: "None", fixGuide: "No active vulnerabilities found." };
  }
}

// Server function to scan the directory
export const scanWorkspaceFiles = createServerFn({ method: "POST" })
  .validator((templateId: "mern" | "next-supabase" | "django-postgres") => templateId)
  .handler(async ({ data: templateId }) => {
    const baseDir = getArenaDir(templateId);
    const results: ScanResult[] = [];

    for (const [nodeId, filename] of Object.entries(FILE_MAP)) {
      const filePath = path.join(baseDir, filename);
      const relativePath = `arena/${templateId}/${filename}`;

      try {
        const content = await fs.readFile(filePath, "utf-8");
        const security = evaluateSecurity(nodeId, content);
        results.push({
          nodeId,
          filePath: relativePath,
          secured: security.secured,
          vulnerability: security.vulnerability,
          fixGuide: security.fixGuide,
          fileContent: content,
        });
      } catch (err) {
        // If file is missing, treat it as vulnerable
        results.push({
          nodeId,
          filePath: relativePath,
          secured: false,
          vulnerability: "Asset configuration file missing",
          fixGuide:
            "The files for this digital twin node were deleted. Re-run onboarding selection wizard to restore challenges.",
          fileContent: "",
        });
      }
    }

    return results;
  });
