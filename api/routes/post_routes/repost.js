const { verifyJWT } = require("../../helpers/tokens");
const Post = require("../../models/Post.js")
const User = require("../../models/User.js");

module.exports = function (router) {
    router.post("/repost", verifyJWT, repost)
}

async function repost(req, res){
	console.log("Repost requested for "+ res.locals.clientId);
	const clientID = res.locals.clientId;
	const postID = req.body.postID;
	try {
		//find original post
		const post = await Post.findById(postID).lean();
		const client = await User.findOne({ _id: clientID }).lean();
		//if original post was made by the client, do not repost it.
		//only update the nftPDA
		if (clientID == post.poster.toString()) {
			console.log("Post was made by client. Will not be reposted");
			post.nftPDA = "shiestier";
			await post.save();
			return res.status(200).json({ m: "Client is original poster" });
		}
		//duplicate it but only change the pubkey of who posted it
		await Post.create({
            poster: post.poster,
            repostedBy: client,
			pubkey: post.pubkey,
			displayName: post.displayName,
			replyTo: post.replyTo,
			userIsPremium: post.userIsPremium,
			pfp: post.pfp,
			content: post.content,
			images: post.images,
			nftPDA: "shiest",
			replys: post.replys,
			likes: post.likes,
			originalPostID: post._id,
		});

		post.nftPDA = "shiest2";
		await post.save();
		client.premiumPostCredits--;
		await client.save();
		return res.status(201).json({ m: "Reposted successfully" });
	} catch (e) {
		return res.status(400).json({ e: e });
	}
}