import { Server } from "socket.io";
import type { Server as HttpServer} from "http";
import { authenticateSocket } from "./websocket.auth.js";
import { registerChatEvents, registerAnalyticsEvents } from "./event.handler.js";
import { listenForAiResponses, listenForAnalytics } from "../redis/subscriber.js";

export function setupSocketIO(server: HttpServer ) {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.use(authenticateSocket);

  io.on("connection", (socket) => {
    
    const userId = socket.data.user.id;

    socket.join(`user:${userId}`);

    registerChatEvents(socket);
    registerAnalyticsEvents(socket);

    socket.on("disconnect", () => {
      console.log(`User ${userId} disconnected`);
    });
  })

  listenForAiResponses(io);
  listenForAnalytics(io);
  return io;
}