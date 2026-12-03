import { createClient } from "redis";

export let publisher: ReturnType<typeof createClient>;
export let subscriber: ReturnType<typeof createClient>;

export async function connectRedis() {
    publisher = createClient({url: process.env.REDIS_URL });
    subscriber = publisher.duplicate();

    await publisher.connect();
    await subscriber.connect();
}