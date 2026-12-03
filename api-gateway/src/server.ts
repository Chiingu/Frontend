import dotenv from "dotenv";
import app from "./app.js";
import http from "http";
import { setupSocketIO } from "./websocket/websocket.server.js";
import { connectRedis } from "./redis/clients.js";

dotenv.config();

const PORT = process.env.PORT || 3000;

export function createServer() {
    const server = http.createServer(app);

    setupSocketIO(server);

    return server;
}

export async function startServer() {

    await connectRedis();
    
    const server = createServer();

    server.listen(PORT, () => {
        console.log(`API gateway running on port ${PORT}`);
    });

    return server;
}

if (process.env.NODE_ENV !== "test") {
    startServer();
}
