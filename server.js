require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const routes = require("./routes/countriesRoute");

const PORT = process.env.PORT || 5000;
const server = express();
const prisma = new PrismaClient();

server.use(express.json());
server.use(cors());
server.set("prisma", prisma);

server.get("/", (req, res) => {
  res.json({ message: "Country Currency & Exchange API" });
});

server.use("/", routes);

async function main() {
  try {
    await prisma.$connect();
    console.log("✅ Connected to DB");

    server.listen(PORT, () => {
      console.log(`Server is running on ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to DB", err);
    process.exit(1);
  } finally {
    process.on("SIGINT", async () => {
      await prisma.$disconnect();
      console.log("Disconnected from DB");
      process.exit(0);
    });
  }
}

main();
