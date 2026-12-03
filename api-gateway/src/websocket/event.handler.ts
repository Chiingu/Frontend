import { randomUUID } from "crypto";
import type {Socket } from "socket.io";
import { publisher } from "../redis/clients.js";

const RANGES = ["1m", "3m", "6m"];

export function registerChatEvents(socket: Socket) {

  socket.on("ai:message", async (payload: { message: string }) => {

    const requestBody = {
      requestId: randomUUID(),
      userId: socket.data.user.id,
      message: payload.message,
    }

    const listeners = await publisher.publish("ai:requests", JSON.stringify(requestBody));

    if (listeners === 0) {
      socket.emit("ai:error", {message: "The assistant is currently unavailable." });
    }
  });
}

export function registerAnalyticsEvents(socket: Socket) {   // ← new function, exported

  socket.on("analytics:get", async (payload: { range: string }) => {
    if (!RANGES.includes(payload?.range)) {
      socket.emit("analytics:error", { message: "Unknown range." });
      return;
    }

    const request = {
      socketId: socket.id,
      userId: socket.data.user.id,
      range: payload.range,
    };

    const listeners = await publisher.publish("analytics:requests", JSON.stringify(request));

    if (listeners === 0) {
      socket.emit("analytics:error", { range: payload.range, message: "Analytics are unavailable right now." });
    }
  });
}
