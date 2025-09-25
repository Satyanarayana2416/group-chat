const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// ===== LowDB Setup (with default data) =====
const adapter = new JSONFile(path.join(__dirname, "chat.json"));
const db = new Low(adapter, { messages: [] }); // <-- default data

(async () => {
  await db.read();
  await db.write(); // ensure default data exists
})();

// ===== REST Endpoint =====
app.post("/save-message", async (req, res) => {
  const { user, message } = req.body;
  if (!user || !message) return res.status(400).send("Missing fields");

  await db.read();
  const newMessage = { user, message, timestamp: new Date() };
  db.data.messages.push(newMessage);
  await db.write();

  res.status(201).send("✅ Message saved");
});

// ===== Socket.IO =====
io.on("connection", (socket) => {
  console.log("⚡ New user joined group chat");

  (async () => {
    await db.read();
    socket.emit("chat history", db.data.messages);
  })();

  socket.on("chat message", async (data) => {
    const newMessage = { user: data.user, message: data.message, timestamp: new Date() };
    await db.read();
    db.data.messages.push(newMessage);
    await db.write();
    io.emit("chat message", newMessage);
  });

  socket.on("disconnect", () => {
    console.log("❌ User left group chat");
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🚀 Group Chat running on http://localhost:${PORT}`);
});
