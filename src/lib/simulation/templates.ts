import type { SimNode } from "./types";

export interface NodeOverride {
  hostname: string;
  os: string;
  services: string[];
  owner: string;
}

export interface FileMapping {
  path: string;
  nodeId: string;
  description: string;
}

export interface ArchTemplate {
  id: "mern" | "next-supabase" | "django-postgres";
  name: string;
  description: string;
  nodeOverrides: Record<string, NodeOverride>;
  files: FileMapping[];
}

export const ARCH_TEMPLATES: ArchTemplate[] = [
  {
    id: "mern",
    name: "MERN Stack Application",
    description:
      "Classic MongoDB, Express, React, Node.js architecture with separate client and server tiers.",
    nodeOverrides: {
      internet: {
        hostname: "public-internet",
        os: "—",
        services: ["HTTP/HTTPS Requests"],
        owner: "External",
      },
      fw: {
        hostname: "perimeter-firewall",
        os: "Palo Alto Networks",
        services: ["IPS", "Stateful Inspection"],
        owner: "SecOps",
      },
      lb: {
        hostname: "nginx-load-balancer",
        os: "Alpine Linux",
        services: ["Reverse Proxy", "SSL Offloading"],
        owner: "Platform",
      },
      web1: {
        hostname: "react-frontend-01",
        os: "Node v20 (Vite)",
        services: ["Static Assets", "HTTPS"],
        owner: "Frontend",
      },
      web2: {
        hostname: "react-frontend-02",
        os: "Node v20 (Vite)",
        services: ["Static Assets", "HTTPS"],
        owner: "Frontend",
      },
      api: {
        hostname: "express-api-server",
        os: "Ubuntu 22.04",
        services: ["REST API (Express)", "JWT Parser"],
        owner: "Backend",
      },
      auth: {
        hostname: "jwt-auth-microservice",
        os: "Ubuntu 22.04",
        services: ["Token Signer", "OAuth2"],
        owner: "IAM",
      },
      db1: {
        hostname: "mongodb-primary",
        os: "Rocky Linux 9",
        services: ["MongoDB 7.0 (Port 27017)", "Replica Sync"],
        owner: "Data",
      },
      db2: {
        hostname: "mongodb-secondary",
        os: "Rocky Linux 9",
        services: ["MongoDB 7.0 (Read-Replica)"],
        owner: "Data",
      },
      intsvc: {
        hostname: "admin-dashboard-backend",
        os: "Debian 12",
        services: ["Internal APIs", "File Upload"],
        owner: "ITOps",
      },
      emp: {
        hostname: "developer-endpoints",
        os: "macOS Sonoma",
        services: ["DHCP Client", "Git Credentials"],
        owner: "ITOps",
      },
    },
    files: [
      {
        path: "frontend/package.json",
        nodeId: "web1",
        description: "Node package configuration for React App",
      },
      {
        path: "frontend/src/App.tsx",
        nodeId: "web1",
        description: "Main React Frontend routing and components",
      },
      {
        path: "frontend/src/main.tsx",
        nodeId: "web2",
        description: "React application entry point",
      },
      { path: "frontend/vite.config.ts", nodeId: "web1", description: "Vite build configuration" },
      {
        path: "backend/package.json",
        nodeId: "api",
        description: "Dependencies and start scripts for Express API",
      },
      {
        path: "backend/src/server.ts",
        nodeId: "api",
        description: "Express Server startup and core middleware config",
      },
      {
        path: "backend/src/routes/api.ts",
        nodeId: "api",
        description: "Express routing and API endpoint controllers",
      },
      {
        path: "backend/src/middleware/auth.ts",
        nodeId: "auth",
        description: "JWT validation and role authorization middleware",
      },
      {
        path: "backend/src/controllers/authController.ts",
        nodeId: "auth",
        description: "Login, Registration, and Token Signing controller",
      },
      {
        path: "backend/src/models/User.ts",
        nodeId: "db1",
        description: "Mongoose model schema for Users data",
      },
      {
        path: "backend/src/models/Product.ts",
        nodeId: "db1",
        description: "Mongoose model schema for Products inventory",
      },
      {
        path: "backend/src/config/db.ts",
        nodeId: "db2",
        description: "MongoDB connection setup and replica options",
      },
    ],
  },
  {
    id: "next-supabase",
    name: "Serverless Next.js & Supabase",
    description:
      "Modern Jamstack architecture using Next.js Server Components, Server Actions, and Supabase BaaS.",
    nodeOverrides: {
      internet: {
        hostname: "cloudflare-edge",
        os: "Cloudflare",
        services: ["Anycast DNS", "WAF"],
        owner: "External",
      },
      fw: {
        hostname: "vercel-firewall",
        os: "Vercel Edge",
        services: ["DDOS Protection", "IP Rules"],
        owner: "DevOps",
      },
      lb: {
        hostname: "vercel-router",
        os: "Vercel Serverless Gateway",
        services: ["Edge Routing", "Server Actions Dispatcher"],
        owner: "DevOps",
      },
      web1: {
        hostname: "nextjs-client-pod-01",
        os: "Next.js 14 (Vercel)",
        services: ["Server-Side Rendering", "React Server Components"],
        owner: "Frontend",
      },
      web2: {
        hostname: "nextjs-client-pod-02",
        os: "Next.js 14 (Vercel)",
        services: ["Server-Side Rendering", "React Server Components"],
        owner: "Frontend",
      },
      api: {
        hostname: "nextjs-serverless-functions",
        os: "AWS Lambda (Vercel)",
        services: ["API Route Handlers", "Node Serverless runtime"],
        owner: "Backend",
      },
      auth: {
        hostname: "supabase-auth-gateway",
        os: "Go (Supabase Gotrue)",
        services: ["OAuth 2.0 Provider", "Session JWTs"],
        owner: "IAM",
      },
      db1: {
        hostname: "supabase-postgres-primary",
        os: "PostgreSQL 16",
        services: ["Database Engine", "Supabase Realtime"],
        owner: "Data",
      },
      db2: {
        hostname: "supabase-read-replica",
        os: "PostgreSQL 16",
        services: ["Read-Replica Engine"],
        owner: "Data",
      },
      intsvc: {
        hostname: "supabase-storage-bucket",
        os: "AWS S3 Compatibility",
        services: ["Object Storage (Assets/Uploads)"],
        owner: "ITOps",
      },
      emp: {
        hostname: "vercel-cli-developer-desks",
        os: "Windows 11 / WSL",
        services: ["Vercel CLI session", "Local SSL Keys"],
        owner: "ITOps",
      },
    },
    files: [
      { path: "package.json", nodeId: "web1", description: "Global dependencies for Next.js app" },
      {
        path: "src/app/layout.tsx",
        nodeId: "web1",
        description: "Next.js root page frame and context providers",
      },
      {
        path: "src/app/page.tsx",
        nodeId: "web2",
        description: "Landing page layout with client side hydration",
      },
      {
        path: "src/app/api/checkout/route.ts",
        nodeId: "api",
        description: "Serverless api handler for Stripe checkout",
      },
      {
        path: "src/app/api/webhooks/route.ts",
        nodeId: "api",
        description: "Webhook event processor for stripe callbacks",
      },
      {
        path: "src/middleware.ts",
        nodeId: "api",
        description: "Next.js routing middleware for path redirects and checks",
      },
      {
        path: "src/lib/supabase.ts",
        nodeId: "auth",
        description: "Client init SDK for Supabase authentication and queries",
      },
      {
        path: "src/hooks/useUser.ts",
        nodeId: "auth",
        description: "React hook querying active auth sessions",
      },
      {
        path: "supabase/migrations/20260627_init.sql",
        nodeId: "db1",
        description: "SQL migrations declaring user schemas and RLS policies",
      },
      {
        path: "supabase/config.toml",
        nodeId: "db2",
        description: "Supabase cloud deployment variables",
      },
    ],
  },
  {
    id: "django-postgres",
    name: "Python Django & Postgres (Monolithic)",
    description:
      "Classic enterprise architecture utilizing Django models/views, PostgreSQL, and a Redis Celery task queue.",
    nodeOverrides: {
      internet: {
        hostname: "public-internet-gateway",
        os: "—",
        services: ["HTTP/HTTPS Client traffic"],
        owner: "External",
      },
      fw: {
        hostname: "aws-security-group",
        os: "AWS VPC Firewall",
        services: ["Inbound Rule Filter", "Network ACLs"],
        owner: "SecOps",
      },
      lb: {
        hostname: "aws-alb",
        os: "AWS Load Balancer",
        services: ["Round-Robin Route", "Health Checks"],
        owner: "DevOps",
      },
      web1: {
        hostname: "django-uwsgi-node-01",
        os: "RHEL 9",
        services: ["Gunicorn/uWSGI WSGI Server", "Django Template View"],
        owner: "Backend",
      },
      web2: {
        hostname: "django-uwsgi-node-02",
        os: "RHEL 9",
        services: ["Gunicorn/uWSGI WSGI Server", "Django Template View"],
        owner: "Backend",
      },
      api: {
        hostname: "django-rest-framework-api",
        os: "RHEL 9",
        services: ["Django REST Framework", "Django Middleware"],
        owner: "Backend",
      },
      auth: {
        hostname: "django-oauth-toolkit",
        os: "Python OAuth2",
        services: ["Access Token Auth", "Session Signin"],
        owner: "IAM",
      },
      db1: {
        hostname: "postgresql-rds-primary",
        os: "Postgres RDS (AWS)",
        services: ["PostgreSQL 15 (Port 5432)"],
        owner: "Data",
      },
      db2: {
        hostname: "postgresql-rds-standby",
        os: "Postgres RDS (AWS)",
        services: ["Postgres replication standby"],
        owner: "Data",
      },
      intsvc: {
        hostname: "redis-celery-queue",
        os: "Redis v7.2",
        services: ["In-Memory Broker", "Celery Task Scheduler"],
        owner: "ITOps",
      },
      emp: {
        hostname: "internal-ssh-workstation",
        os: "Ubuntu Linux",
        services: ["Bastion Host Access", "Ansible client"],
        owner: "ITOps",
      },
    },
    files: [
      {
        path: "requirements.txt",
        nodeId: "web1",
        description: "Pip dependency list for Python modules",
      },
      {
        path: "manage.py",
        nodeId: "web1",
        description: "Django management command utility script",
      },
      {
        path: "myproject/settings.py",
        nodeId: "auth",
        description: "Django database setup, oauth secrets, configurations",
      },
      {
        path: "myproject/urls.py",
        nodeId: "api",
        description: "URL mappings and path selectors for the API",
      },
      {
        path: "myproject/views.py",
        nodeId: "web2",
        description: "Django standard controller views returning template HTML",
      },
      {
        path: "myproject/api.py",
        nodeId: "api",
        description: "DRF API viewsets and endpoint endpoints",
      },
      {
        path: "myproject/serializers.py",
        nodeId: "api",
        description: "Django REST serializers translating models to JSON",
      },
      {
        path: "myproject/models.py",
        nodeId: "db1",
        description: "ORM schema definitions for user records and products database",
      },
      {
        path: "myproject/tasks.py",
        nodeId: "intsvc",
        description: "Asynchronous celery worker task actions (e.g. email sending)",
      },
      {
        path: "myproject/celery.py",
        nodeId: "intsvc",
        description: "Celery task scheduler configuration",
      },
    ],
  },
];
