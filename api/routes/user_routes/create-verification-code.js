const User = require("../../models/User.js");
const generateCode = require("../../helpers/generateCode.js");
const sendTextCode = require("../../helpers/sendTextCode.js");
module.exports = function (router) {
  router.post("/create-verification-code", createVerification);
};

async function createVerification(req, res) {
  console.log(
    "New phone # verification request: " + req.body.phone_number
  );
  try {
    const phone_number = req.body.phone_number;
    if (phone_number == null)
      throw "No phone number on request";

    let fullNumber = `+${phone_number.trim()}`;
    const code = generateCode();
    console.log("Generated code: " + code);
    const existingUser = await User.findOne({
      phoneNumber: fullNumber,
    });

    //for sending additional codes
    if (existingUser != null) {
      //check that number doesn't already exist as a user
      if (existingUser.handle != undefined)
        return res.status(400).json({
          e: "A user is already signed up with that phone number",
        });
      await sendTextCode(fullNumber, code);
      existingUser.verificationCode = code;
      await existingUser.save();
      return res
        .status(200)
        .json({ m: "success", userId: existingUser._id });
    }

    await sendTextCode(fullNumber, code);

    const user = await User.create({
      verificationCode: code,
      phoneNumber: fullNumber,
    });

    return res
      .status(200)
      .json({ m: "success", userId: user._id });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ e: error });
  }
}
