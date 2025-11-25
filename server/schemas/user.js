const UserModel = require("../models/UserModel");

const typeDefs = `#graphql
  type User {
    _id: ID
    name: String
    username: String!
    email: String!
    password: String!
  }

  type Query {
    users: [User]
  }

  type Mutation {
    register( name: String, username: String!, email: String!, password: String!): User
  }
`;

const resolvers = {
  Query: {
    users: async () => await UserModel.getAllUsers(),
  },
  Mutation: {
    register: async (_, { username, name, email, password }) => {
      const newUser = { username, name, email, password };
      const result = await UserModel.create(newUser);
      newUser._id = result.insertedId;
      return newUser;
    },
  },
};

module.exports = {
  userTypeDefs: typeDefs,
  userResolvers: resolvers,
};
