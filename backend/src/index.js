import express from "express";
import connectDB from "./utils/db.js";
import http from "http";
import cors from "cors";
import Poll from "./model/Poll.js";
import { Server } from "socket.io";
import pollRoutes from "./routes/polls.js";

import dotenv from "dotenv";
dotenv.config();

const app = express();
const server = http.createServer(app);
const isProduction = process.env.NODE_ENV === "production";

const io = new Server(server, {
  cors: {
    origin: isProduction ? false : "http://localhost:5173",
    method: ["GET", "POST"],
  },
});

app.use(cors({ origin: isProduction ? false : "http://localhost:5173" }));
app.use(express.json());

app.use("/api/polls", pollRoutes);

if (isProduction) {
  const buildPath = path.join(__dirname, "../client/build");
  app.use(express.static(buildPath));

  // Catch-all: serve index.html for any non-API route (SPA support)
  app.get("*", (req, res) => {
    res.sendFile(path.join(buildPath, "index.html"));
  });
} else {
  // Dev health check
  app.get("/", (req, res) => {
    res.json({ status: "LivePoll server is running 🚀" });
  });
}

//setting up socket.io connection

io.on("connection", (socket) => {
  console.log("Client connected", socket.id);

  //joining a room
  socket.on("joinPoll", (pollId) => {
    socket.join(pollId);
    console.log(`Client ${socket.id} joined poll ${pollId}`);
  });

  socket.on("submitVote", async ({ pollId, optionIndex }) => {
    try {
      const poll = await Poll.findById(pollId);
      if (!poll) {
        console.error("Poll not found");
        return;
      }
      if (optionIndex < 0 || optionIndex >= poll.options.length) {
        console.error("Invalid option index");
        return;
      }
      poll.options[optionIndex].votes += 1;
      poll.totalVotes += 1;
      await poll.save();

      io.to(pollId).emit("pollUpdated", poll);
    } catch (err) {
      console.error("Vote error:", err.message);
    }
  });
  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

app.get("/", (req, res) => {
  res.send("Hello ");
});

const startServer = async () => {
  try {
    await connectDB(); // Connect to database first

    server.listen(process.env.PORT, () => {
      console.log(`Server is running on port ${process.env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to database:", error);
    process.exit(1);
  }
};

startServer();
