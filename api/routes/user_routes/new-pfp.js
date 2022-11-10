const User = require("../../models/User.js");
const MulterUpload = require("../../helpers/upload-midware");
const { verifyJWT } = require("../../helpers/tokens");
const { uploadImagesCloudflare } = require("../../helpers/image-upload");

module.exports = function(router){
    router.post("/new-pfp", verifyJWT, MulterUpload.single("pfp"), newPfp)
}
async function newPfp(req,res){
	const clientID = res.locals.clientId;
	const pfpFile = req.file;
	console.log("New pfp request for regular user " + clientID);
	try {
		if (pfpFile === null) throw "No file attached";
		let user = await User.findOne({ _id: clientID });
		if (user == null) throw "No user registered with that username";

		const imageName = `${user.name}_pfp_${Math.floor(Math.random() * 1000)}`;
		const pfpLink = await uploadImagesCloudflare([pfpFile], imageName);
		console.log("Images uploaded.");
		
		user.pfp = pfpLink[0];
		user.save();
		
		return res.status(200).json({ m: "New pfp uploaded successfully" });
	} catch (e) {
		console.log(e);
		return res.status(400).json({ e: e });
	}
}