# Pastebin-Lite

A Pastebin-like application built with Next.js (TypeScript) and Upstash Redis.

## Run Locally
npm install
npm run dev

## Persistence Layer
Upstash Redis (serverless-safe).

## Design Decisions
- Atomic view counting
- Deterministic TTL testing
- No in-memory state
