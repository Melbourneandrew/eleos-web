const { ObjectId } = require("mongodb");
const Notification = require("../models/Notification.js");

module.exports = async function issueNotification(notified, notifier, content, relevantPost) {
  try {
    //check that notified is of Object ID type
    if (typeof notified !== "object")
      throw "Notified parameter is not an ObjectId";
    //check that notifier is of Object ID type
    if (typeof notifier !== "object")
      throw "Notifier parameter is not an ObjectId";

    await Notification.create({
      notified: notified,
      notifier: notifier,
      content: content,
      relevantPost: relevantPost,
    });

    return;
  } catch (err) {
    return console.log(err);
  }
}