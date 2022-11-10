const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    //user recieving the notification
    notified: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
    },
    //user causing the notification
    notifier: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
    },
    content: {
      type: String,
    },
    //if the notification is about a post interaction
    relevantPost:{
        type: mongoose.Schema.ObjectId,
        ref: "Post",
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model("Notification", NotificationSchema);
