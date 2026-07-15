import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { asyncHandler } from "../middlewares/error.middleware.js";
import { getIO, onlineUsers } from "../socket/socket.js";

// Finds an existing 1:1 conversation between two users, or creates one
const findOrCreateConversation = async (userA, userB) => {
  let conversation = await Conversation.findOne({
    participants: { $all: [userA, userB], $size: 2 },
  });
  if (!conversation) {
    conversation = await Conversation.create({ participants: [userA, userB] });
  }
  return conversation;
};

// @route GET /api/messages/conversations
export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate("participants", "name username avatar isOnline lastSeen")
    .populate("lastMessage")
    .sort({ updatedAt: -1 });

  res.json({ conversations });
});

// @route GET /api/messages/:userId?page=1&limit=30
export const getMessages = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 30;

  const conversation = await findOrCreateConversation(req.user._id, userId);

  const messages = await Message.find({ conversation: conversation._id, deleted: false })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate("sender", "name username avatar")
    .populate("replyTo");

  // Mark messages sent to the current user as seen
  await Message.updateMany(
    { conversation: conversation._id, receiver: req.user._id, seen: false },
    { seen: true, seenAt: new Date() }
  );

  res.json({
    conversationId: conversation._id,
    messages: messages.reverse(),
    page,
    hasMore: messages.length === limit,
  });
});

// @route POST /api/messages/:userId
export const sendMessage = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { message, replyTo } = req.body;

  if (!message && !req.file) {
    return res.status(400).json({ message: "Message text or attachment is required" });
  }

  const conversation = await findOrCreateConversation(req.user._id, userId);

  const newMessage = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    receiver: userId,
    message: message || "",
    image: req.file ? `/uploads/${req.file.filename}` : "",
    replyTo: replyTo || null,
    delivered: onlineUsers.has(userId),
  });

  conversation.lastMessage = newMessage._id;
  const currentUnread = conversation.unreadCount.get(userId) || 0;
  conversation.unreadCount.set(userId, currentUnread + 1);
  await conversation.save();

  const populated = await newMessage.populate("sender", "name username avatar");

  // Emit to the receiver in real time if they're connected
  const io = getIO();
  const receiverSocketId = onlineUsers.get(userId);
  if (io && receiverSocketId) {
    io.to(receiverSocketId).emit("newMessage", populated);
  }

  res.status(201).json({ message: populated });
});

// @route PUT /api/messages/:id
export const editMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  const message = await Message.findById(req.params.id);

  if (!message) return res.status(404).json({ message: "Message not found" });
  if (message.sender.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only edit your own messages" });
  }

  message.message = text;
  message.edited = true;
  await message.save();

  const io = getIO();
  const receiverSocketId = onlineUsers.get(message.receiver.toString());
  if (io && receiverSocketId) io.to(receiverSocketId).emit("messageEdited", message);

  res.json({ message });
});

// @route DELETE /api/messages/:id
export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);

  if (!message) return res.status(404).json({ message: "Message not found" });
  if (message.sender.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only delete your own messages" });
  }

  message.deleted = true;
  message.message = "";
  message.image = "";
  await message.save();

  const io = getIO();
  const receiverSocketId = onlineUsers.get(message.receiver.toString());
  if (io && receiverSocketId) io.to(receiverSocketId).emit("messageDeleted", { id: message._id });

  res.json({ message: "Message deleted" });
});

// @route PUT /api/messages/:id/react
export const reactToMessage = asyncHandler(async (req, res) => {
  const { emoji } = req.body;
  const message = await Message.findById(req.params.id);
  if (!message) return res.status(404).json({ message: "Message not found" });

  const existingIndex = message.reactions.findIndex(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (existingIndex >= 0) {
    if (message.reactions[existingIndex].emoji === emoji) {
      message.reactions.splice(existingIndex, 1); // toggle off
    } else {
      message.reactions[existingIndex].emoji = emoji;
    }
  } else {
    message.reactions.push({ user: req.user._id, emoji });
  }

  await message.save();

  const io = getIO();
  const otherUserId =
    message.sender.toString() === req.user._id.toString()
      ? message.receiver.toString()
      : message.sender.toString();
  const otherSocketId = onlineUsers.get(otherUserId);
  if (io && otherSocketId) io.to(otherSocketId).emit("messageReaction", message);

  res.json({ message });
});
