const Post = require("../../models/Post.js");
const User = require("../../models/User.js");
const { verifyJWT, parseJWT } = require("../../helpers/tokens");
const { ObjectId } = require("mongodb");

async function getTimeline(req, res) {
  console.log("Timeline request for: " + res.locals.clientId);
  /*
        How many batches of x posts does the client need
        The number of batches is equivilant to the number of times the
        client has "loaded more posts"
        */
  const batchSize = 35;
  let queryAmmount = req.params.batches * batchSize;
  try {
    const clientID = res.locals.clientId;
    const client = await User.findOne(
      { _id: clientID },
      "+following"
    );
    var timeline;
    if (!process.env.ALL_POSTS_ON_TIMELINE) {
      const clientFollowingPosts = await Promise.all(
        client.following.map((followerKey) => {
          return Post.find({ pubkey: followerKey })
            .populate("poster")
            .lean();
        })
      );
      const clientPosts = await Post.find({ pubkey: clientKey })
        .populate("poster")
        .lean();
      timeline = clientPosts.concat(...clientFollowingPosts);
    } else {
      timeline = await Post.find()
        .sort({ createdAt: -1 })
        .slice()
        .limit(queryAmmount)
        .populate("poster")
        .lean();
    }
    timeline = timeline.slice(
      queryAmmount - batchSize,
      queryAmmount
    );

    if (res.locals.clientId == undefined)
      return res.status(200).json({ timeline: timeline });
    //mark posts that the client has liked
    const clientLikedPostIDs = await Post.find(
      { likers: ObjectId(clientID) },
      "_id"
    ).lean();

    for (let i = 0; i < timeline.length; i++) {
      for (let j = clientLikedPostIDs.length - 1; j >= 0; j--) {
        if (
          String(timeline[i]._id) ===
          String(clientLikedPostIDs[j]._id)
        ) {
          timeline[i].clientLiked = true;
        }
      }
    }
    return res.status(200).json({ timeline: timeline });
  } catch (e) {
    console.log(e);
    res.status(401).json({ e: e });
  }
}

module.exports = function (router) {
  router.post("/timeline/:batches", parseJWT, getTimeline);
};
