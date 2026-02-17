require("dotenv").config();

const express = require("express");
const cors = require("cors-origin");
const helmet = require("helmet");
const morgan = require("morgan");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const pollRoutes = require("./routes/pollRoutes");
const errorHandler = require("./middleware/errorMiddleware");

connectDB();

const app = express();

app.use(function(req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  next();
});

app.use(express.json());
app.use(helmet());
app.use(morgan("dev"));

app.use("/api/polls", pollRoutes);

app.use(errorHandler);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL
  }
});

io.on("connection", (socket) => {
  socket.on("joinPoll", (pollId) => {
    socket.join(pollId);
  });
});

app.set("io", io);

server.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);
