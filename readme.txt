# Terminal 1 — server
cd server && npx ts-node-dev --respawn --transpile-only src/index.ts

# Terminal 2 — client
cd client && npx vite