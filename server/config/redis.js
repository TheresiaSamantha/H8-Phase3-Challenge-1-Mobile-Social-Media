// require("dotenv").config();
const Redis = require("ioredis");
const redis = new Redis(process.env.REDIS_URL);

// async function listAllKeys(pattern = "*") {
//   let cursor = "0";
//   const all = [];
//   do {
//     const [nextCursor, batch] = await redis.scan(
//       cursor,
//       "MATCH",
//       pattern,
//       "COUNT",
//       100
//     );
//     all.push(...batch);
//     cursor = nextCursor;
//   } while (cursor !== "0");
//   return all;
// }

// async function inspectKey(key) {
//   const type = await redis.type(key);
//   let value;
//   switch (type) {
//     case "string":
//       value = await redis.get(key);
//       break;
//     case "hash":
//       value = await redis.hgetall(key);
//       break;
//     case "list":
//       value = await redis.lrange(key, 0, -1);
//       break;
//     case "set":
//       value = await redis.smembers(key);
//       break;
//     case "zset":
//       value = await redis.zrange(key, 0, -1, "WITHSCORES");
//       break;
//     case "none":
//       value = null;
//       break;
//     default:
//       value = null;
//   }
//   return { key, type, value };
// }

// (async function inspectAllKeys(pattern = "*") {
//   const keys = await listAllKeys(pattern);
//   const results = [];
//   for (const k of keys) {
//     try {
//       results.push(await inspectKey(k));
//     } catch (e) {
//       results.push({ key: k, type: "error", value: e.message });
//     }
//   }
//   return results;
// });

// (async () => {
//   try {
//     const inspected = await (async () => {
//       const keys = await listAllKeys("*");
//       const arr = [];
//       for (const k of keys) arr.push(await inspectKey(k));
//       return arr;
//     })();
//     console.log("Inspect all keys:", inspected);
//   } catch (err) {
//     console.error("SCAN error:", err.message);
//   }
// })();

module.exports = redis;
