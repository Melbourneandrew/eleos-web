const Post = require("../../models/Post.js");
const { verifyJWT } = require("../../helpers/tokens");
const { ObjectId } = require("mongodb");

module.exports = function (router) {
  router.post("/delete-post", verifyJWT, deletePost);
};

async function deletePost(req, res) {
  console.log("Delete post: " + req.body.postID);
  const postID = req.body.postID;
  const clientID = res.locals.clientId;

  try {
    if (postID == null) throw "No post id on delete request";
    if (clientID == null)
      throw "No client id on delete request";

    const post = await Post.findById(postID).lean();
    if (post == null)
      throw "Post with that ID cannot be found. Delete failed";
    const posterID = String(post.poster);
    if (posterID != clientID)
      throw "Client is not authorized to delete that post";

    const postDeleteResult = await Post.deleteOne({
      _id: ObjectId(postID),
    });
    if (postDeleteResult.deletedCount < 1)
      throw "Post delete failed";

    return res.status(200).json({ m: "post deleted" });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ e: error });
  }
}
