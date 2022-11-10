const User = require("../../models/User.js");
const { parseJWT } = require("../../helpers/tokens");

module.exports = function (router) {
  router.get("/following/:displayName", parseJWT, getUserFollowing);
  router.get("/followers/:displayName", parseJWT, getUserFollowers);
};

async function getUserFollowing(req, res) {
  const displayName = req.params.displayName;
  console.log("User following request for " + displayName);

  try {
    const followers = await User.findOne({ name: displayName }, "following")
      .populate("following", "_id name pubkey pfp")
      .lean();
    res.status(200).json({ userList: followers.following });
  } catch (error) {
    console.log(error);
    res.status(400).json({ e: error });
  }
}

async function getUserFollowers(req, res) {
  const displayName = req.params.displayName;
  console.log("User followers request for " + displayName);

  try {
    const followers = await User.findOne({ name: displayName }, "followers")
      .populate("followers", "_id name pubkey pfp")
      .lean();
    res.status(200).json({ userList: followers.followers });
  } catch (error) {
    console.log(error);
    res.status(400).json({ e: error });
  }
}
