import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { STATIC_ANALYTICS } from "./analyticsData";
import type { AnalyticsData, RangeId } from "./types";

// The one place that knows WHERE the analytics data comes from.
// The components only receive `data` as props, so they don't change.
export function useAnalytics(range: RangeId, accessToken: string) {
    // The data the server sent, kept per range ("1m", "3m", "6m").
    // Coming back to a range you already opened shows its data at once.
    const [received, setReceived] = useState<Partial<Record<RangeId, AnalyticsData>>>({});
    const [connected, setConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // useRef = a box whose value survives re-renders without causing one.
    const socketRef = useRef<Socket | null>(null);
    const rangeRef = useRef(range); // the range chosen *now*, readable inside the socket listeners

    // ── Effect 1: open ONE connection when the page opens ─────────────
    useEffect(() => {
        if (!accessToken)
            return;

        // io() with no URL = same address as the page (https://localhost).
        // Caddy sends /socket.io/* to the api-gateway (see proxy/Caddyfile).
        // The token goes in the handshake: the gateway checks it in websocket.auth.ts.
        const socket = io({ auth: { token: accessToken } });
        socketRef.current = socket;

        // Connected (also after an automatic reconnect): ask for the current range.
        socket.on("connect", () => {
            setConnected(true);
            setError(null);
            socket.emit("analytics:get", { range: rangeRef.current });
        });

        socket.on("disconnect", () => setConnected(false));

        // The gateway refused us (bad/expired token) or is unreachable.
        socket.on("connect_error", (err) => {
            setConnected(false);
            setError(err.message);
        });

        // The answer to "analytics:get": store it under its own range.
        socket.on("analytics:data", (incoming: AnalyticsData) => {
            setReceived((prev) => ({ ...prev, [incoming.range]: incoming }));
        });

        socket.on("analytics:error", (e: { message: string }) => setError(e.message));

        // A payment was just processed: the numbers changed, ask again.
        socket.on("analytics:payment", () => {
            socket.emit("analytics:get", { range: rangeRef.current });
        });

        // Cleanup: the user leaves the page → close the connection.
        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [accessToken]);

    // ── Effect 2: the user clicked another range button ───────────────
    useEffect(() => {
        rangeRef.current = range;
        const socket = socketRef.current;
        if (socket?.connected) {
            socket.emit("analytics:get", { range });
        }
    }, [range]);

    // Real data if we have it for this range, otherwise the sample data.
    const serverData = received[range];
    return {
        data: serverData ?? STATIC_ANALYTICS[range],
        live: connected && serverData !== undefined,
        error,
    };
}