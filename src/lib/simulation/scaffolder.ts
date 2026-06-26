import { createServerFn } from "@tanstack/react-start";
import * as fs from "fs/promises";
import * as path from "path";
import * as os from "os";

// Use /tmp on serverless (Vercel) where the project dir is read-only.
// Falls back to ./arena in local dev.
function getArenaDir(templateId: string): string {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "arena", templateId);
  }
  return path.resolve(".", "arena", templateId);
}

// Server-side code scaffolding handler
export const scaffoldWorkspaceFiles = createServerFn({ method: "POST" })
  .validator((templateId: "mern" | "next-supabase" | "django-postgres") => templateId)
  .handler(async ({ data: templateId }) => {
    const baseDir = getArenaDir(templateId);

    try {
      await fs.mkdir(baseDir, { recursive: true });

      if (templateId === "mern") {
        await scaffoldMern(baseDir);
      } else if (templateId === "next-supabase") {
        await scaffoldNextSupabase(baseDir);
      } else if (templateId === "django-postgres") {
        await scaffoldDjango(baseDir);
      }

      return { success: true, path: baseDir };
    } catch (err) {
      console.error("Scaffolding failed:", err);
      return { success: false, error: (err as Error).message };
    }
  });

async function scaffoldMern(dir: string) {
  // 1. internet
  await fs.writeFile(
    path.join(dir, "network_config.json"),
    JSON.stringify(
      {
        subnet: "10.0.1.0/24",
        ingress_rules: [{ source: "0.0.0.0/0", port: "any", action: "ALLOW" }],
        egress_rules: [{ destination: "10.0.5.0/24", port: "any", action: "ALLOW" }],
        comment:
          "VULNERABILITY: Internal subnet 10.0.5.0/24 is exposed to general public ingress routes.",
      },
      null,
      2,
    ),
  );

  // 2. fw
  await fs.writeFile(
    path.join(dir, "firewall.json"),
    JSON.stringify(
      {
        allow_ports: [80, 443, 22],
        ssh_access: "0.0.0.0/0",
        comment: "VULNERABILITY: Port 22 SSH is open globally to all external IPs.",
      },
      null,
      2,
    ),
  );

  // 3. lb
  await fs.writeFile(
    path.join(dir, "nginx.conf"),
    `events { worker_connections 1024; }
http {
    server {
        listen 80;
        server_name localhost;
        
        # VULNERABILITY: Rate limiting is completely disabled on this load balancer.
        location / {
            proxy_pass http://api-server;
        }
    }
}`,
  );

  // 4. web1
  await fs.writeFile(
    path.join(dir, "client_app_1.jsx"),
    `import React from 'react';

export function RenderBlog({ htmlContent }) {
  return (
    // VULNERABILITY: Renders unsanitized HTML data directly into React DOM.
    <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
  );
}`,
  );

  // 5. web2
  await fs.writeFile(
    path.join(dir, "client_app_2.jsx"),
    `const express = require('express');
const app = express();

// VULNERABILITY: CORS policy allows * origin, letting malicious sites steal assets.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});`,
  );

  // 6. api
  await fs.writeFile(
    path.join(dir, "server.js"),
    `const express = require('express');
const app = express();

// VULNERABILITY: SQL query is built using raw string concatenation.
app.get('/api/users/:id', (req, res) => {
  const query = "SELECT * FROM users WHERE id = " + req.params.id;
  db.query(query, (err, result) => {
    res.json(result);
  });
});`,
  );

  // 7. auth
  await fs.writeFile(
    path.join(dir, "auth.js"),
    `// VULNERABILITY: Hardcoded JWT secret key stored in code logic.
const JWT_SECRET = "super_secret_jwt_key_12345";

// VULNERABILITY: Weak hashing using plaintext password checks.
function checkPassword(input, stored) {
  return input === stored;
}`,
  );

  // 8. db1
  await fs.writeFile(
    path.join(dir, "mongo.conf"),
    `net:
  port: 27017
  bindIp: 0.0.0.0
# VULNERABILITY: Authentication is disabled for the database.
security:
  authorization: disabled`,
  );

  // 9. db2
  await fs.writeFile(
    path.join(dir, "replica.js"),
    `// VULNERABILITY: Secondary DB syncs over unencrypted channel.
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "mongodb-primary:27017", ssl: false },
    { _id: 1, host: "mongodb-secondary:27017", ssl: false }
  ]
});`,
  );

  // 10. intsvc
  await fs.writeFile(
    path.join(dir, "upload.js"),
    `const express = require('express');
const app = express();

// VULNERABILITY: Allows saving files without checking extension types (RCE).
app.post('/api/upload', (req, res) => {
  const file = req.files.avatar;
  file.mv('./uploads/' + file.name);
  res.send('Uploaded');
});`,
  );

  // 11. emp
  await fs.writeFile(
    path.join(dir, "employee.json"),
    JSON.stringify(
      {
        identity: "developer-01",
        cached_keys: {
          aws_access_key: "AKIAIOSFODNN7EXAMPLE",
          aws_secret_key: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
        },
        comment: "VULNERABILITY: AWS credentials leaked in plaintext on developer client disk.",
      },
      null,
      2,
    ),
  );
}

async function scaffoldNextSupabase(dir: string) {
  // 1. internet
  await fs.writeFile(
    path.join(dir, "network_config.json"),
    JSON.stringify(
      {
        comment: "VULNERABILITY: Edge CDN allows open access to dev admin portal.",
        rule: "ALLOW 0.0.0.0/0 to /admin",
      },
      null,
      2,
    ),
  );

  // 2. fw
  await fs.writeFile(
    path.join(dir, "firewall.json"),
    JSON.stringify(
      {
        comment: "VULNERABILITY: Vercel firewall rules do not restrict admin VPN endpoints.",
        rules: { "admin-portal": "ALLOW *" },
      },
      null,
      2,
    ),
  );

  // 3. lb
  await fs.writeFile(
    path.join(dir, "nginx.conf"),
    `# VULNERABILITY: Vercel routing lacks rate limits on API server actions.
server {
    listen 443;
    location /api/actions {
        # no rate limiting directives
    }
}`,
  );

  // 4. web1
  await fs.writeFile(
    path.join(dir, "client_app_1.jsx"),
    `// VULNERABILITY: Unescaped inputs rendering dangerously.
export default function Layout({ pageContent }) {
  return <div dangerouslySetInnerHTML={{ __html: pageContent }} />;
}`,
  );

  // 5. web2
  await fs.writeFile(
    path.join(dir, "client_app_2.jsx"),
    `// VULNERABILITY: Broad CORS policies setup.
res.setHeader('Access-Control-Allow-Origin', '*');`,
  );

  // 6. api
  await fs.writeFile(
    path.join(dir, "server.js"),
    `// VULNERABILITY: Concatenating input straight into API SQL.
const query = "SELECT * FROM users WHERE search = '" + req.query.q + "'";`,
  );

  // 7. auth
  await fs.writeFile(
    path.join(dir, "auth.js"),
    `// VULNERABILITY: Hardcoded Supabase Service Role Key.
const SUPABASE_SERVICE_ROLE_KEY = "eyJhYWNjZXNzX3Rva2VuIjoiaGFja2Vyd29ybGQiLCJleHBpcmVzQXQiOiI5OTk5LTEyLTMxIn0=";`,
  );

  // 8. db1
  await fs.writeFile(
    path.join(dir, "mongo.conf"),
    `# VULNERABILITY: Postgres RLS is completely disabled.
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;`,
  );

  // 9. db2
  await fs.writeFile(
    path.join(dir, "replica.js"),
    `# VULNERABILITY: Replica replication runs without SSL sync checks.
ssl = false`,
  );

  // 10. intsvc
  await fs.writeFile(
    path.join(dir, "upload.js"),
    `// VULNERABILITY: Arbitrary S3 bucket files writing (RCE).
s3.upload({ Key: req.query.fileName, Body: req.files.avatar.data });`,
  );

  // 11. emp
  await fs.writeFile(
    path.join(dir, "employee.json"),
    JSON.stringify(
      {
        comment: "VULNERABILITY: Vercel account auth tokens leaked in plain text.",
        vercel_token: "verc_tok_9918239abc",
      },
      null,
      2,
    ),
  );
}

async function scaffoldDjango(dir: string) {
  // 1. internet
  await fs.writeFile(
    path.join(dir, "network_config.json"),
    JSON.stringify(
      {
        comment: "VULNERABILITY: Public routing to redis port is open.",
        redis_route: "ALLOW 0.0.0.0/0 to port 6379",
      },
      null,
      2,
    ),
  );

  // 2. fw
  await fs.writeFile(
    path.join(dir, "firewall.json"),
    JSON.stringify(
      {
        comment: "VULNERABILITY: Port 22 SSH is open globally to all external IPs.",
        allow_ports: [80, 22],
      },
      null,
      2,
    ),
  );

  // 3. lb
  await fs.writeFile(
    path.join(dir, "nginx.conf"),
    `# VULNERABILITY: Nginx lacks rate limiting.
location /api/ {
    proxy_pass http://django-web;
}`,
  );

  // 4. web1
  await fs.writeFile(
    path.join(dir, "client_app_1.jsx"),
    `// VULNERABILITY: Safe html template rendering bypass.
document.write(content);`,
  );

  // 5. web2
  await fs.writeFile(
    path.join(dir, "client_app_2.jsx"),
    `// VULNERABILITY: Permissive CORS configuration.
CORS_ALLOW_ALL_ORIGINS = True`,
  );

  // 6. api
  await fs.writeFile(
    path.join(dir, "server.js"),
    `# VULNERABILITY: Django Raw query string interpolation.
User.objects.raw("SELECT * FROM users WHERE name = '%s'" % name)`,
  );

  // 7. auth
  await fs.writeFile(
    path.join(dir, "auth.js"),
    `# VULNERABILITY: Hardcoded Django secret key in logic.
SECRET_KEY = 'django-insecure-leaked-key-xyz'`,
  );

  // 8. db1
  await fs.writeFile(
    path.join(dir, "mongo.conf"),
    `# VULNERABILITY: Postgres local config allows trust auth.
host all all 0.0.0.0/0 trust`,
  );

  // 9. db2
  await fs.writeFile(
    path.join(dir, "replica.js"),
    `# VULNERABILITY: Standby db connects without SSL encryption.
sslmode=disable`,
  );

  // 10. intsvc
  await fs.writeFile(
    path.join(dir, "upload.js"),
    `# VULNERABILITY: Django file upload accepts arbitrary shell scripts.
with open('media/' + file.name, 'wb+') as destination:
    for chunk in file.chunks():
        destination.write(chunk)`,
  );

  // 11. emp
  await fs.writeFile(
    path.join(dir, "employee.json"),
    JSON.stringify(
      {
        comment: "VULNERABILITY: Plain text SSH bastion keys stored on workstation.",
        ssh_key: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQ...",
      },
      null,
      2,
    ),
  );
}
