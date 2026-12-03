import type { Server } from "socket.io";
import { subscriber  } from "./clients.js";

export async function listenForAiResponses(io: Server) {
    await subscriber.pSubscribe("ai:responses:*", (message, channel) => {
        const userId = channel.split(":")[2];
        const event = JSON.parse(message); // { type: "token" | "done" | "error", requestId, ... }
        io.to(`user:${userId}`).emit(`ai:${event.type}`, event);
    });
}

export async function listenForAnalytics(io: Server) {

    // 1. Answers to "analytics:get", computed by FastAPI
    await subscriber.subscribe("analytics:responses", (message) => {
        const { socketId, range, data, error } = JSON.parse(message);

        if (error) {
            io.to(socketId).emit("analytics:error", { range, message: error });
        } else {
            io.to(socketId).emit("analytics:data", data);
        }
    });

    // 2. Live payments: FastAPI already publishes them on "events:user:<id>"
    await subscriber.pSubscribe("events:user:*", (message, channel) => {
        const userId = channel.split(":")[2];
        io.to(`user:${userId}`).emit("analytics:payment", JSON.parse(message));
    });

}