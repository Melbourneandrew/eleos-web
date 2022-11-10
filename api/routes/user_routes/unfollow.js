const User = require("../../models/User.js");
const { verifyJWT } = require("../../helpers/tokens");
const { ObjectId } = require('mongodb');

module.exports = function(router){
    router.post("/unfollow/:userID", verifyJWT, unfollowUser)
}

async function unfollowUser(req,res){
	const userBeingUnfollowedID = req.params.userID;
	const clientID = res.locals.clientId;
	console.log("Unfollow request for: " + clientID + " unfollowing " + userBeingUnfollowedID)
	try {
		if (userBeingUnfollowedID === undefined) throw "No user id in request";

		const clientUnfollowing = await User.findById(clientID);
		let userBeingUnfollowed = await User.findById(userBeingUnfollowedID);

		//add user to clients following list
		const clientUnfollowAction = await User.updateOne(
			{ _id: clientID },
			{ $pull: { following: new ObjectId(userBeingUnfollowedID) } }
		);
		//if userID was successfully added to clients following array
		//incriment the following count
		if (clientUnfollowAction.modifiedCount == 1)
			await User.updateOne(
				{ _id: clientID },
				{ $inc: { followingCount: -1 } }
			);
		else throw "user was not on clients following list";
		//add client to users follower list
		const userUnfollowedAction = await User.updateOne(
			{ _id: userBeingUnfollowedID },
			{ $pull: { followers: new ObjectId(clientID) } }
		);
		//if client username was added successfully to user followers array
		//incriment the follower count
		if (userUnfollowedAction.modifiedCount == 1)
			await User.updateOne(
				{ _id: userBeingUnfollowedID },
				{ $inc: { followerCount: -1 } }
			);
		else throw "client was not on users follower list";
		return res.status(200).json({ m: "client unfollowed user" });
	} catch (e) {
		console.log(e);
		return res.status(400).json({ e: e });
	}
}