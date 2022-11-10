const jwt = require("jsonwebtoken");
const User = require("../../models/User.js");
const bcrypt = require("bcrypt");
const cookie = require("cookie");
const TOKEN_HASH = process.env.JWT_SECRET_KEY;
module.exports = function (router) {
  router.post("/request-token", async (req, res) => {
    console.log("Token request");
    const username = req.body.username;
    const password = req.body.password;
    console.log(TOKEN_HASH);
    console.log(password);
    try {
      const user = await User.findOne(
        { handle: username },
        "_id name password handle"
      ).lean();
      if(user == null) throw "That user does not exist"
      console.log(user.password);
      const passwordVerified = await bcrypt.compare(
        password,
        user.password
      );
      if (passwordVerified) {
        console.log("Password verified");
        const token = jwt.sign({ id: user._id }, TOKEN_HASH);
        return res
          .cookie("token", token, {
            secure: true,
            httpOnly: true,
            sameSite:
              process.env.ENV == "PROD" ? "Strict" : "None",
            maxAge: 1000 * 60 * 60 * 24 * 30,
          })
          .status(200)
          .json({ m: "Login successful", handle: user.handle });
      } else {
        return res
          .status(401)
          .json({ m: "Invalid credentials" });
      }
    } catch (err) {
      console.log(err);
      return res.status(400).json({ e: err });
    }
  });
};
