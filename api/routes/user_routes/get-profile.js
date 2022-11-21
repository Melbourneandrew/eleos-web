const User = require("../../models/User.js");
const Post = require("../../models/Post.js");
const { verifyJWT, parseJWT } = require("../../helpers/tokens");
const { ObjectId } = require("mongodb");

async function getUserProfile(req, res) {
  console.log("Profile request for: " + req.params.handle);
  const handle = req.params.handle;
  const clientID = res.locals.clientId;
  /*
		How many batches of x posts does the client need
		The number of batches is equivilant to the number of times the
		client has "loaded more posts"
		*/
  const batchSize = 35;
  const queryAmmount = req.params.batches * batchSize;
  try {
    if (handle === undefined) throw "No display name provided";
    let user = await User.findOne({ handle: handle }).lean();
    if (user == null) throw "No user with that name found";
    //Find the users posts. Not all posts should be sent at once.
    let posts = await Post.find({
      poster: user._id,
    })
      .populate("poster", "_id pubkey name pfp isPremium handle")
      .sort({ createdAt: -1 })
      .slice()
      .limit(queryAmmount)
      .lean();
    //send only the posts that have yet to be sent
    posts = posts.slice(queryAmmount - batchSize, queryAmmount);
    //add clientLiked key with true value to posts that the client has liked
    //so the frontend can display them as liked
    const clientLikedPostIDs = await Post.find(
      { likers: ObjectId(clientID) },
      "_id"
    ).lean();
    // console.log(clientLikedPostIDs);

    //mark posts that the client has liked
    for (let i = 0; i < posts.length; i++) {
      for (let j = clientLikedPostIDs.length - 1; j >= 0; j--) {
        if (
          String(posts[i]._id) ===
          String(clientLikedPostIDs[j]._id)
        ) {
          posts[i].clientLiked = true;
        }
      }
      console.log(posts[i].clientLiked);
    }
    const profile = {
      name: user.name,
      handle: user.handle,
      isPremium: user.isPremium,
      posts: posts,
      followerCount: user.followerCount,
      followingCount: user.followingCount,
      userID: user._id.toString(),
      clientIsUser: clientID == user._id.toString(),
      pfp: user.pfp,
    };
    //check if client is following the requested profile
    if (clientID !== undefined) {
      let client = await User.findOne(
        { _id: clientID },
        "+following"
      );
      if (client.following.includes(user._id))
        profile.clientIsFollowing = true;
      else profile.clientIsFollowing = false;
    }
    //check if client has pubkey associated
    if (user.pubkey !== undefined) {
      profile.isWalletUser = true;
      profile.pubkey = user.pubkey;
    } else profile.isWalletUser = false;
    return res.status(200).json({ profile });
  } catch (err) {
    console.log(err);
    return res.status(400).json({ e: err });
  }
}
module.exports = function (router) {
  router.get(
    "/profile/:handle/:batches",
    parseJWT,
    getUserProfile
  );
};
