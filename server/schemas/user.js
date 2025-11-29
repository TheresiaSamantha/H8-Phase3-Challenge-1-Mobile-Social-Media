const UserModel = require("../models/UserModel");
const { comparePassword } = require("../helper/bcrypt");
const { signToken } = require("../helper/jwt");
const { database } = require("../config/mongoDb");

const typeDefs = `#graphql
  type User {
    _id: ID
    name: String
    username: String!
    email: String!
    password: String!
    follower: [Follow]
    following: [Follow]
    isFollowing: Boolean
  }

  type LoginResponse {
		token: String
	}

  type Query {
    users: [User]
    userByID(id: ID!): User
    userByNameOrUsername(identifier: String!): User
    userOwnProfile: User
  }

  type Mutation {
    register( name: String, username: String!, email: String!, password: String!): User
    login(email: String, password: String): LoginResponse
  }
`;

const resolvers = {
  Query: {
    users: async (_, __, { auth }) => {
      const me = await auth();
      const list = await UserModel.getAllUsers();
      const followCol = database.collection("follow");
      // Enhance each user with isFollowing (does current user follow them?)
      const followedIds = new Set(
        (
          await followCol
            .find({ followerId: me._id })
            .project({ followingId: 1 })
            .toArray()
        ).map((f) => String(f.followingId))
      );
      return list.map((u) => ({
        ...u,
        isFollowing: followedIds.has(String(u._id)),
      }));
    },
    userByID: async (_, { id }, { auth }) => {
      const me = await auth();
      const user = await UserModel.findById(id);
      if (!user) return null;
      const isFollowing = Array.isArray(user.follower)
        ? user.follower.some((f) => String(f.followerId) === String(me._id))
        : false;
      return { ...user, isFollowing };
    },
    userByNameOrUsername: async (_, { identifier }, { auth }) => {
      const me = await auth();
      const user = await UserModel.findByNameOrUsername(identifier);
      if (!user) return null;
      // direct lookup in follow collection since aggregation not used here
      const followCol = database.collection("follow");
      const existing = await followCol.findOne({
        followerId: me._id,
        followingId: user._id,
      });
      return { ...user, isFollowing: !!existing };
    },
    userOwnProfile: async (_, __, { auth }) => {
      const user = await auth();
      return user;
    },
  },
  Mutation: {
    register: async (_, { username, name, email, password }) => {
      const newUser = { username, name, email, password };
      const result = await UserModel.create(newUser);
      newUser._id = result.insertedId;
      return newUser;
    },
    login: async (_, { email, password }) => {
      if (!email || !password) {
        throw new Error("Email and password are required");
      }
      const user = await UserModel.findByEmail(email);
      if (!user) {
        throw new Error("Invalid email or password");
      }
      const isPasswordValid = comparePassword(password, user.password);
      if (!isPasswordValid) {
        throw new Error("Invalid email or password");
      }
      const token = signToken({
        id: user._id,
        email: user.email,
        username: user.username,
      });
      return { token };
    },
  },
};

module.exports = {
  userTypeDefs: typeDefs,
  userResolvers: resolvers,
};
