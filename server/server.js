require("dotenv").config();
const mongoose = require("mongoose");
const createApp = require("./app");
const mongoStore = require("./stores/mongoStore");

const { MONGODB_URL, JWT_SECRET_KEY, PORT = 5000 } = process.env;

async function start() {
  if (!MONGODB_URL || !JWT_SECRET_KEY) {
    throw new Error(
      "MONGODB_URL and JWT_SECRET_KEY must be set. Copy .env.example to .env and fill them in."
    );
  }
  await mongoose.connect(MONGODB_URL, { serverSelectionTimeoutMS: 10000 });
  createApp({ store: mongoStore }).listen(PORT, () =>
    console.log(`Server is running on port ${PORT}`)
  );
}

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
