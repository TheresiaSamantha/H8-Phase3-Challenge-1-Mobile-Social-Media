const { posts } = require("../data");

const typeDefs = `#graphql
  type Comment {
    _id: ID!
    content: String!
    username: String!
    createdAt: String
    updatedAt: String
  }

  type Like {
    username: String!
    createdAt: String
    updatedAt: String
  }

  type Post {
    content: String!
    tags: [String]
    imgUrl: String
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updatedAt: String
  }

  type Query {
    posts: [Post]
  }
`;

const resolvers = {
  Query: {
    posts: () => posts,
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
