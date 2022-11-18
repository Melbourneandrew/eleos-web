const jwt = require("jsonwebtoken");
const User = require("../../models/User.js");
const TOKEN_HASH = process.env.JWT_SECRET_KEY_SIGNUP;

module.exports = function (router) {
  router.post("/verify-phone-num", verifyPhoneNum);
};

async function verifyPhoneNum(req, res) {
  console.log(
    "Verifying code: " +
      req.body.code +
      " for " +
      req.body.user_id
  );
  try {
    const code = req.body.code;
    if (code == null) throw "No verification code on request";
    const userID = req.body.user_id;
    if (userID == null) "No user id on request";

    const user = await User.findById(userID);
    console.log(
      "Comparing submitted code " +
        code +
        " to " +
        user.verificationCode
    );
    if (code != user.verificationCode)
      throw "Incorrect verification code";

    const token = jwt.sign({ id: user._id }, TOKEN_HASH);

    return res
      .cookie("verification_token", token, {
        secure: true,
        httpOnly: true,
        sameSite: process.env.ENV == "PROD" ? "Strict" : "None",
        maxAge: 1000 * 60 * 60,
      })
      .status(200)
      .json({ m: "Phone number verified" });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ e: error });
  }
}
