const { verifyJWT } = require("../../helpers/tokens");
const Post = require("../../models/Post.js");
const issueNotification = require("../../helpers/issue-notification");
const { ObjectId } = require("mongodb");

module.exports = function (router) {
  router.post("/like/:postID", verifyJWT, likePost);
  router.post("/unlike/:postID", verifyJWT, unlikePost);
};

async function likePost(req, res) {
  var postID = req.params.postID;
  const clientID = res.locals.clientId;
  console.log(
    "Like request for Client " + clientID + " liking " + postID
  );
  try {
    //likes array will be maintained on the original post
    //all likes will originate from the original post and the total
    //will be updated for all repostsz
    const postBeingLiked = await Post.findById(postID);
    if (postBeingLiked.originalPostID != undefined) {
      console.log("Switching to original post ID");
      postID = postBeingLiked.originalPostID;
    }
    const likeOriginalPost = await Post.updateOne(
      { _id: postID },
      { $addToSet: { likers: ObjectId(clientID) } }
    );
    //check that like went through. This is to prevent duplicate likes
    if (likeOriginalPost.modifiedCount == 1) {
      await Post.updateOne(
        { _id: postID },
        { $inc: { likeCount: 1 } }
      );
    } else throw "Client already liked this post";

    await issueNotification(
      postBeingLiked.poster,
      new ObjectId(clientID),
      "liked your post",
      postBeingLiked._id
    );
    return res.status(200).json({ m: "Liked successfully" });
  } catch (e) {
    console.log(e);
    return res.status(400).json({ e: e });
  }
}

async function unlikePost(req, res) {
  var postID = req.params.postID;
  const clientID = res.locals.clientId;
  console.log(
    "Unlike request for Client " +
      clientID +
      " unliking " +
      postID
  );
  try {
    //likes array will be maintained on the original post
    //all likes will originate from the original post and the total
    //will be updated for all reposts
    const postBeingUnliked = await Post.findById(postID);
    if (postBeingUnliked.originalPostID != undefined) {
      postID = postBeingUnliked.originalPostID;
    }
    const likeOriginalPost = await Post.updateOne(
      { _id: postID },
      { $pull: { likers: ObjectId(clientID) } }
    );
    //check that like went through. This is to prevent duplicate unlikes
    if (likeOriginalPost.modifiedCount == 1) {
      await Post.updateOne(
        { _id: postID },
        { $inc: { likeCount: -1 } }
      );
    }
    return res.status(200).json({ m: "Unliked successfully" });
  } catch (e) {
    return res.status(400).json({ e: e });
  }
}
