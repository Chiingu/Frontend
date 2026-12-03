import { describe, it, expect, afterEach } from "vitest";
import { io as ioClient, type Socket } from "socket.io-client";
import jwt from "jsonwebtoken";
import { createServer } from "../src/server.js";
import type { Server } from "http";
import { SECRET } from "./setup.js";

/** Pins for the socket.io WebSocket contract (rewritten from the raw `ws`
 * implementation): auth travels in the handshake `auth.token`, not a cookie. */
describe("WebSocket (socket.io)", () => {
    let server: Server;
    let client: Socket | null = null;

    afterEach(async () => {
        client?.close();
        client = null;
        if (server?.listening) {
            await new Promise<void>((resolve, reject) => {
                server.close((err) => (err ? reject(err) : resolve()));
            });
        }
    });

    async function listen(): Promise<string> {
        server = createServer();
        await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
        const address = server.address();
        if (!address || typeof address === "string") throw new Error("no server address");
        return `http://127.0.0.1:${address.port}`;
    }

    function connect(url: string, auth?: { token: string }): Socket {
        client = ioClient(url, { auth, transports: ["websocket"], reconnection: false });
        return client;
    }

    it("accepts a connection with a valid token in handshake.auth", async () => {
        const url = await listen();
        const token = jwt.sign({ role: "USER" }, SECRET, { subject: "test-user" });
        const socket = connect(url, { token });

        await new Promise<void>((resolve, reject) => {
            socket.once("connect", () => resolve());
            socket.once("connect_error", reject);
        });

        expect(socket.connected).toBe(true);
    });

    it("rejects a connection WITHOUT a token", async () => {
        const url = await listen();
        const socket = connect(url);

        const err = await new Promise<Error>((resolve) => socket.once("connect_error", resolve));
        expect(err.message).toContain("Authentication token missing");
    });

    it("rejects a GARBAGE token", async () => {
        const url = await listen();
        const socket = connect(url, { token: "not.a.jwt" });

        const err = await new Promise<Error>((resolve) => socket.once("connect_error", resolve));
        expect(err.message).toContain("Invalid or expired token");
    });

    it("rejects a valid-signature token missing sub/role", async () => {
        const url = await listen();
        const token = jwt.sign({}, SECRET); // signed, but no claims
        const socket = connect(url, { token });

        const err = await new Promise<Error>((resolve) => socket.once("connect_error", resolve));
        expect(err.message).toContain("invalid token payload");
    });
});
