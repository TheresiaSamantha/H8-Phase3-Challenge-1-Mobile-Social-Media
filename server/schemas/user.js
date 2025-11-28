const UserModel = require("../models/UserModel");
const { comparePassword } = require("../helper/bcrypt");
const { signToken } = require("../helper/jwt");

const typeDefs = `#graphql
  type User {
    _id: ID
    name: String
    username: String!
    email: String!
    password: String!
    follower: [Follow]
    following: [Follow]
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
      await auth();
      return await UserModel.getAllUsers();
    },
    userByID: async (_, { id }, { auth }) => {
      await auth();
      return await UserModel.findById(id);
    },
    userByNameOrUsername: async (_, { identifier }, { auth }) => {
      await auth();
      return await UserModel.findByNameOrUsername(identifier);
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
