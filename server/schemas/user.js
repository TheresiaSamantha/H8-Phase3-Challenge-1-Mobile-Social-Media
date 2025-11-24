const { dataUsers } = require("../data");

const typeDefs = `#graphql
  type User {
    _id: ID!
    name: String
    username: String!
    email: String!
    password: String!
  }

  type Query {
    users: [User]
  }
`;

const resolvers = {
  Query: {
    users: () => dataUsers,
  },
};

module.exports = {
  userTypeDefs: typeDefs,
  userResolvers: resolvers,
};
