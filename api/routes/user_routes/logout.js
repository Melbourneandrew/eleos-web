module.exports = function (router) {
  router.get("/logout", logout);
};

async function logout(req, res) {
  try {
    console.log("Logout")
    return res
      .status(200)
      .clearCookie("token")
      .json({ m: "success" });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ e: error });
  }
}
