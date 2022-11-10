const { verifyJWT, parseJWT } = require("../../helpers/tokens");
const Comment = require("../../models/Comment.js");
const Post = require("../../models/Post.js");
const User = require("../../models/User.js");
const { ObjectId } = require("mongodb");
const MulterUpload = require("../../helpers/upload-midware");
module.exports = function (router) {
  router.post("/reply", verifyJWT, MulterUpload.none(), reply);
};

async function reply(req, res) {
  const replyText = req.body.replyText;
  const targetPostID = req.body.targetPost;
  const clientID = res.locals.clientId;
  console.log(targetPostID);
  console.log("Reply request for " + clientID);
  try {
    if (replyText === undefined || targetPostID === undefined)
      throw "Incomplete form data";
    const targetPost = await Post.findOne(
      { _id: targetPostID },
      "+comments"
    );
    if (targetPost == null) throw "Target post not found";
    targetPost.commentCount += 1;

    const clientReplying = await User.findById(clientID).lean();
    if (clientReplying === null)
      throw "Client record not found";
    const newComment = await Comment.create({
      user: clientReplying,
      content: replyText,
      post: targetPost,
    });

    targetPost.comments.push(newComment._id);
    await targetPost.save();
    return res.status(201).json({ m: "Replied successfully" });
  } catch (e) {
    console.log(e);
    return res.status(400).json({ e: e });
  }
}
