import express from "express";
import http from "http";
import { fileURLToPath } from "url";
import path from "path";
import { Server } from "socket.io";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

const server = http.createServer(app);
const io = new Server(server);
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
const userLocations = {};

io.on("connection", (socket) => {
  console.log("a user connected", socket.id);

  // Send all existing user locations to the newly connected client
  Object.entries(userLocations).forEach(([id, data]) => {
    socket.emit("receive-location", { id, ...data });
  });

  socket.on("send-location", (data) => {
    userLocations[socket.id] = data;
    io.emit("receive-location", { id: socket.id, ...data });
  });

  socket.on("disconnect", () => {
    delete userLocations[socket.id];
    io.emit("user-disconnected", socket.id);
  });
});

app.get("/", (req, res) => {
  res.render("index");
});

server.listen(3000, () => {
  console.log(`backend is running on on port 3000`);
});
