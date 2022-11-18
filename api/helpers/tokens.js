const jwt = require("jsonwebtoken");
require("dotenv").config();
const TOKEN_HASH = process.env.JWT_SECRET_KEY;
const TOKEN_HASH_VERIFY = process.env.JWT_SECRET_KEY_SIGNUP;

const verifyJWT = async (req, res, next) => {
  const token = req.cookies.token;
  console.log(token);
  try {
    const verified = await jwt.verify(token, TOKEN_HASH);
    if (verified) {
      //save client pubkey to response locals
      console.log("Token verified");
      res.locals.clientId = verified.id;
      next();
    } else {
      return res.status(401).send("Bad token");
    }
  } catch (e) {
    console.log(e);
    return res.status(400).json({ e: e });
  }
};

const verifyPhoneNumberJWT = async (req, res, next) => {
  const token = req.cookies.verification_token;
  console.log(token);
  try {
    const verified = await jwt.verify(token, TOKEN_HASH_VERIFY);
    if (verified) {
      //save client pubkey to response locals
      console.log("Token verified");
      res.locals.newUserId = verified.id;
      next();
    } else {
      return res.status(401).send("Bad token");
    }
  } catch (e) {
    console.log(e);
    return res.status(400).json({ e: e });
  }
};

//some routes want to identify the client but can still be acessable without a token
const parseJWT = async function (req, res, next) {
  //Different ways tokens can be sent.
  const token = req.cookies.token;
  if (token === undefined) return next();
  try {
    const verified = await jwt.verify(token, TOKEN_HASH);
    if (verified) {
      //save client pubkey to response locals
      console.log("Token verified");
      res.locals.clientId = verified.id;
      next();
    } else {
      console.log(
        "Token could not be verified by parse funciton"
      );
      res.locals.clientId = undefined;
      next();
    }
  } catch (e) {
    return res.status(400).json({ e: e });
  }
};

module.exports = { verifyJWT, parseJWT, verifyPhoneNumberJWT };
