const User = require("../../models/User.js");
const { verifyJWT } = require("../../helpers/tokens");
const { ObjectId } = require('mongodb');

module.exports = function(router){
    router.post("/follow/:userID", verifyJWT, followUser)
}

async function followUser(req,res){
	const userBeingFollowedID = req.params.userID;
	const clientID = res.locals.clientId;
    console.log("Follow request for " + clientID + " following " + userBeingFollowedID)

	try {
		if (userBeingFollowedID === undefined) throw "No user ID in request";

		const clientFollowing = await User.findById(clientID);
		//check that client is under following limit
		if (clientFollowing.followingCount >= 999)
			throw "Client follow limit reached";
		let userBeingFollowed = await User.findById(userBeingFollowedID);

		//add user to clients following list
		const clientFollowingAction = await User.updateOne(
			{ _id: clientID },
			{ $addToSet: { following: new ObjectId(userBeingFollowed._id) } }
		);
		//if userID was successfully added to clients following array
		//incriment the following count
		if (clientFollowingAction.modifiedCount == 1)
			await User.updateOne(
				{ _id: clientID },
				{ $inc: { followingCount: 1 } }
			);
		else throw "client was already following user";
		//add client to users follower list
		const userFollowedAction = await User.updateOne(
			{ _id: userBeingFollowedID },
			{ $addToSet: { followers: new ObjectId(clientID) } }
		);
		//if client username was added successfully to user followers array
		//incriment the follower count
		if (userFollowedAction.modifiedCount == 1)
			await User.updateOne(
				{ _id: userBeingFollowedID },
				{ $inc: { followerCount: 1 } }
			);
		else throw "user was already following client";
		return res.status(200).json({ m: "client followed user" });
	} catch (e) {
		console.log(e);
		return res.status(400).json({ e: e });
	}
}