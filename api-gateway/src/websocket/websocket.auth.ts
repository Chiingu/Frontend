import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import type { Socket } from "socket.io"



export function authenticateSocket(socket: Socket, next: (error?: Error) => void) {

  const token = socket.handshake.auth?.token;

  if (!token || typeof token !== "string") {
    return next(new Error("Authentication token missing"));
  }

  try {

    const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

    if (typeof payload.sub !== "string" || typeof payload.role !== "string") {
      return next(new Error("invalid token payload"));
    }

    socket.data.user = {
      id: payload.sub,
      role: payload.role,
    }

    next();

  } catch {
        next(new Error("Invalid or expired token"));
  }
}
