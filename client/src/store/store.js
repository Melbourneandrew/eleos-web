import { createStore } from "vuex";

export default createStore({
	state: {
		clientName: "",
		clientID: "",
		addressHasName: true,
		nameHasAddress: true,
		token: String,
		isWalletUser: false,
		clientKey: String,
		cookie: Object,
		postToMint: Object,
		errorMsg: "",
	},
	mutations: {

		SET_CLIENT_NAME(state, u) {
			state.clientName = u;
		},
		SET_CLIENT_KEY(state, key) {
			state.clientKey = key;
		},
		SET_HAS_NAME(state, has) {
			state.addressHasName = has;
		},
		SET_HAS_ADDRESS(state, has) {
			state.nameHasAddress = has;
		},
		SET_WALLET_CONNECTED(state, s) {
			state.walletConnected = s;
		},
		SET_POSTS(state, posts) {
			state.posts = posts;
			state.postsFetched = true;
		},
		SET_POST_TO_MINT(state, id) {
			state.postToMint = id;
		},
		SET_TOKEN(state, token) {
			state.token = token;
		},
		SET_IS_WALLET_USER(state, isWalletUser) {
			state.isWalletUser = isWalletUser;
		},
	},
	actions: {
		async storeUserName({ commit }, u) {
			commit("SET_UNAME", u);
			commit("SET_HAS_NAME", true);
		},
		async storeHasName({ commit }, has) {
			commit("SET_HAS_NAME", has);
		},
		async storeHasAddress({ commit }, has) {
			commit("SET_HAS_ADDRESS", has);
		},
		async storePosts({ commit }, posts) {
			commit("SET_POSTS", posts);
		},
	},
	modules: {},
});
