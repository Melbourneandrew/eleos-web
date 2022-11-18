const User = require("../../models/User.js");
const bcrypt = require("bcrypt");
const {
  verifyPhoneNumberJWT,
} = require("../../helpers/tokens.js");

module.exports = function (router) {
  router.post("/signup", verifyPhoneNumberJWT, createUser);
};
async function createUser(req, res) {
  console.log("New signup: " + req.body.displayName);
  const displayName = req.body.displayName;
  const username = req.body.username;
  const password = req.body.password;
  const newUserId = res.locals.newUserId
  try {
    if (
      username == null ||
      password == null ||
      displayName == null
    )
      throw "Incomplete credentials";
    console.log(password);
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Successfully hashed password");

    //Check that handle is available
    const existingUser = await User.findOne({
      handle: username,
    });
    if (existingUser != null)
      throw "That handle is already in use";

    const user = await User.findById(newUserId);
    user.name = displayName;
    user.handle = username;
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({ m: "Signup successful!" });
  } catch (err) {
    console.log(err);
    return res.status(400).json({ e: err });
  }
}
