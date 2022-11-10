const User = require("../../models/User.js");
const Post = require("../../models/Post.js");
const Comment = require("../../models/Comment.js");
const { verifyJWT, parseJWT } = require("../../helpers/tokens");
const { ObjectId } = require("mongodb");

// '/one/:postID'
async function fetchOnePost(req, res) {
  console.log("Single post query for: " + req.params.postID);
  const postID = req.params.postID;
  const clientID = res.locals.clientId;

  try {
    if (postID === undefined) throw "No Post ID in route";
    const post = await Post.findById(
      postID,
      "+likers +comments"
    )
      .populate("poster")
      .lean();
    console.log(post.comments);
    const comments = await Comment.find({
      _id: { $in: post.comments },
    })
      .populate("user")
      .lean();

    if (clientID === undefined)
      return res
        .status(200)
        .json({ post: post, comments: comments });

    //check if main post was liked by client
    if (post.likers.some((e) => e.toString() === clientID))
      post.clientLiked = true;

    return res
      .status(200)
      .json({ post: post, comments: comments });
  } catch (err) {
    console.log(err);
    res.status(401).json({ e: err });
  }
}
module.exports = function (router) {
  router.get("/one/:postID", parseJWT, fetchOnePost);
};
