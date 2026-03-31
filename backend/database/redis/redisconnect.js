const { createClient } = require("redis");

const client1 = createClient({
  url: "redis://127.0.0.1:6379"
});

const connectRedis = async () => {
  try {
    await client1.connect();
    console.log("✅ Redis connected");
  } catch (err) {
    console.error(err);
  }
};

module.exports = { client1, connectRedis };