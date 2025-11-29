const FollowModel = require("../models/FollowModel");
const redis = require("../config/redis");

const typeDefs = `#graphql
  type Follow {
    _id: ID
    followingId: ID
    followerId: ID
    createdAt: String
    updatedAt: String
    FollowingDetail: [User]
    FollowerDetail: [User]
  }

  type Query {
    allFollows: [Follow]  
    }
  type Mutation {
		addFollow(followingId: ID!): Follow
	}
`;

const resolvers = {
  Query: {
    allFollows: async () => {
      return FollowModel.getAllFollows();
    },
  },
  Mutation: {
    addFollow: async (_, { followingId }, { auth }) => {
      const user = await auth();
      const followerId = user._id;
      if (String(followerId) === String(followingId)) {
        throw new Error("Tidak bisa mengikuti diri sendiri");
      }
      const result = await FollowModel.create(followingId, followerId);
      await redis.del("posts:all");
      return result;
    },
  },
};

module.exports = {
  followTypeDefs: typeDefs,
  followResolvers: resolvers,
};
