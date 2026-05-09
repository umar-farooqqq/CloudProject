const { app } = require("./app");
const { connectDb } = require("./config/db");
const { port } = require("./config/env");

const start = async () => {
  await connectDb();
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
};

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
