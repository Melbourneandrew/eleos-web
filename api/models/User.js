const mongoose = require("mongoose");
const default_pfp =
  "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/658a25ba-5b3a-4974-3920-f4adb05e2d00/public";
const generateCode = require("../helpers/generateCode.js");

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
  },
  handle: {
    type: String,
  },
  password: {
    type: String,
  },
  pfp: {
    type: String,
    defualt:
      "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/658a25ba-5b3a-4974-3920-f4adb05e2d00/public",
  },
  //mongodb document id's of the users
  following: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
    select: false,
  },
  followingCount: {
    type: Number,
    default: 0,
  },
  followers: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
    select: false,
  },
  followerCount: {
    type: Number,
    default: 0,
  },
  phoneNumber: {
    type: String,
  },
  verificationCode: {
    type: String,
    required: true,
    default: generateCode(),
  },
});

module.exports = mongoose.model("User", UserSchema);
