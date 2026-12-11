import http from "node:http";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { initSocket } from "./socket/index.js";

const app = createApp();
const server = http.createServer(app);

initSocket(server);

server.listen(env.port, () => {
  console.log(`[server] listening on http://localhost:${env.port}`);
  console.log(`[server] health → http://localhost:${env.port}/api/v1/health`);
  console.log(`[server] socket.io ready`);
});
