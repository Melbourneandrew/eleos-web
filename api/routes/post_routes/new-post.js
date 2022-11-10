const { verifyJWT } = require("../../helpers/tokens");
const {
  uploadImagesCloudflare,
} = require("../../helpers/image-upload");
const Post = require("../../models/Post.js");
const User = require("../../models/User.js");
const MulterUpload = require("../../helpers/upload-midware");
const { ObjectId } = require("mongodb");

module.exports = function (router) {
  router.post(
    "/new",
    verifyJWT,
    MulterUpload.array("images", 4),
    createPost
  );
};

async function createPost(req, res) {
  const clientID = res.locals.clientId;
  const postText = req.body.text;
  var postImages = [];
  console.log("Create post request for: " + clientID);
  try {
    if (
      postText === undefined &&
      req.files["images"].length != 0
    )
      throw "No post content";
    let user = await User.findOne({ _id: clientID });
    if (user === null) throw "No user registered with that key";

    //prepare images array if there are images in the post
    if (req.files.length != 0) {
      const imageName =
        `${user.name}` + "_" + Math.floor(Math.random() * 1000);
      postImages = await uploadImagesCloudflare(
        req.files,
        imageName
      );
    }
    const post = {
      poster: user,
    };
    if (postText !== undefined) post.content = postText;
    if (postImages.length != 0) post.images = postImages;
    Post.create(post);
    return res.status(201).json({ m: "Success", user: user.handle });
  } catch (e) {
    console.log(e);
    return res.status(400).json({ e: e });
  }
}
