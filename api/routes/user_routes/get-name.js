const User = require("../../models/User.js");

module.exports = function (router) {
  router.get("/name/k/:pubkey", getName);
};

async function getName(req, res) {
  console.log("Name query for: " + req.params.pubkey);

  const pubkey = req.params.pubkey;
  try {
    let existingUser = await User.findOne({ pubkey: pubkey });
    if (pubkey === undefined) throw "No pubkey in route";
    if (existingUser === null) throw "No user with that key";
    if (existingUser.name == "")
      return res
        .status(400)
        .json({ err: "Key does not have a name associated" });
    return res.status(200).json({
      name: existingUser.name,
      followers: existingUser.followerCount,
      following: existingUser.followingCount,
      isPremium: existingUser.isPremium,
    });
  } catch (e) {
    console.log(e);
    res.status(400).json({ e: e });
  }
}
