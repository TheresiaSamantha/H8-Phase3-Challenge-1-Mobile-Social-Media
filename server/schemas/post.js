const PostModel = require("../models/PostModel");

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
    authorId: ID!
    createdAt: String
    updatedAt: String
    likes: [Like]
    comments: [Comment]
    
  }

  type Query {
    posts: [Post]
  }
  # Mutation untuk menambah post baru
  type Mutation {
    addPost(content: String!, tags: [String], imgUrl: String): Post
  }
`;

const resolvers = {
  Query: {
    posts: () => posts,
  },
  Mutation: {
    addPost: async (_, { content, tags, imgUrl }, { auth }) => {
      const user = await auth();
      const newPost = { content, authorId: user._id };
      // keterangan kondisi dibawah:
      // 1. jika tags ada isinya, maka tambahkan properti tags ke newPost
      // 2. jika imgUrl ada isinya, maka validasi formatnya harus URL gambar
      //    jika valid, tambahkan properti imgUrl ke newPost
      if (tags) newPost.tags = tags;
      if (imgUrl) {
        const urlPattern = /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|svg))$/i;
        if (!urlPattern.test(imgUrl)) {
          throw new Error("Invalid imgUrl format");
        }
        newPost.imgUrl = imgUrl;
      }
      await PostModel.create(newPost);
      return newPost;
    },
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
