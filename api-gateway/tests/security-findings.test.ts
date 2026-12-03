/**
 * Acceptance tests for the api-gateway security scan — HTTP surface.
 *
 * History: the original file also pinned G1/G2 (cookie-based upgrade auth and
 * the raw-`ws` origin check). The WebSocket stack was rewritten to socket.io:
 * auth now travels in `handshake.auth.token` and origins are governed by the
 * socket.io CORS config (FRONTEND_ORIGIN, default http://localhost:5173).
 * Those two findings are therefore closed-by-rewrite; the socket.io contract
 * is pinned in tests/websocket.test.ts. The HTTP findings below still apply.
 *
 * Convention: `it.fails` tests assert DESIRED behavior that fails today; they
 * flip RED (expected fail but passed) when the fix lands and are then
 * converted to plain pins.
 */
import { describe, it, expect } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import { SECRET } from "./setup.js";

function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}

describe("gateway security findings (HTTP, G3-G4)", () => {
  // ----- G3: the HTTP middleware must reject incomplete tokens, not crash -----

  it.fails("G3: a valid-signature token without sub/role answers 401, not 500", async () => {
    console.info(
      "xfail G3 (owner: helfatih): a signed token without sub/role must answer 401 — today the middleware crashes 500 (authenticate.ts non-null assertions). Fix: typeof checks, like socket.io's authenticateSocket."
    );
    const token = jwt.sign({}, SECRET);

    const res = await request(app)
      .post("/api/authorize")
      .set(bearer(token))
      .send({ permission: "client:access" });

    expect(res.status).toBe(401);
  });

  it.fails("G3: a valid-signature token missing only the role answers 401, not 500", async () => {
    console.info(
      "xfail G3 (owner: helfatih): a signed token missing only role must answer 401 — today the middleware crashes 500. Fix: typeof checks."
    );
    const token = jwt.sign({}, SECRET, { subject: "user-1" });

    const res = await request(app)
      .post("/api/authorize")
      .set(bearer(token))
      .send({ permission: "client:access" });

    expect(res.status).toBe(401);
  });

  // ----- G4: only the pinned algorithm may verify -----

  it.fails("G4: an HS512-signed token is rejected with 401", async () => {
    console.info(
      "xfail G4 (gateway owners): only HS256 may verify — today an HS512 token is accepted. Fix: jwt.verify(..., { algorithms: [\"HS256\"] })."
    );
    const token = jwt.sign({ role: "USER" }, SECRET, { subject: "user-1", algorithm: "HS512" });

    const res = await request(app)
      .post("/api/authorize")
      .set(bearer(token))
      .send({ permission: "client:access" });

    expect(res.status).toBe(401);
  });
});
