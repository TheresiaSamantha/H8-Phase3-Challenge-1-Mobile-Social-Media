const FollowModel = require("../models/FollowModel");

const typeDefs = `#graphql
  type Follow {
    _id: ID
    followingId: ID
    followerId: ID
    createdAt: String
    updatedAt: String
  }

  type Query {
    test: String
    }
  type Mutation {
		addFollow(followingId: ID!): Follow
	}
`;

const resolvers = {
  Query: {
    test: async (_, __, { auth }) => {
      const user = await auth();
      // return isi semua properti user untuk memastikan auth berhasil
      return JSON.stringify(user);
    },
  },
  Mutation: {
    addFollow: async (_, { followingId }, { auth }) => {
      const user = await auth();
      const followerId = user._id;
      const result = await FollowModel.create(followingId, followerId);
      return result;
    },
  },
};

module.exports = {
  followTypeDefs: typeDefs,
  followResolvers: resolvers,
};
