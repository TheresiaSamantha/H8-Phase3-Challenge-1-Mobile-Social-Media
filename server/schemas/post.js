const PostModel = require("../models/PostModel");
const redis = require("../config/redis");

const typeDefs = `#graphql
  type Comment {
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
    _id: ID
    content: String!
    tags: [String]
    imageUrl: String
    authorId: ID!
    createdAt: String
    updatedAt: String
    likes: [Like]
    comments: [Comment]
    detailAuthor: User
    
  }

  type Query {
    posts: [Post]
    postById(id: ID!): Post
  }
  
  type Mutation {
    addPost(content: String!, tags: [String], imageUrl: String): Post
    addComment(postId: ID!, content: String!): Post
    addLike(postId: ID!): Post 
    
  }
`;

const resolvers = {
  Query: {
    posts: async (_, __, { auth }) => {
      await auth();
      // await redis.del("posts:all");
      const postsCache = await redis.get("posts:all");
      if (postsCache) {
        // console.log("dari cache");
        return JSON.parse(postsCache);
      }
      const posts = await PostModel.getAllPosts();
      await redis.set("posts:all", JSON.stringify(posts));
      return posts;
    },
    postById: async (_, { id }, { auth }) => {
      await auth();
      return await PostModel.findById(id);
    },
  },
  Mutation: {
    addPost: async (_, { content, tags, imageUrl }, { auth }) => {
      const user = await auth();
      const newPost = { content, authorId: user._id };
      // keterangan kondisi dibawah:
      // 1. jika tags ada isinya, maka tambahkan properti tags ke newPost
      // 2. jika imgUrl ada isinya, maka validasi formatnya harus URL gambar
      //    jika valid, tambahkan properti imgUrl ke newPost
      if (tags) newPost.tags = tags;
      if (imageUrl) {
        const urlPattern = /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|svg))$/i;
        if (!urlPattern.test(imageUrl)) {
          throw new Error("Invalid imgUrl format");
        }
        newPost.imageUrl = imageUrl;
      }
      await PostModel.create(newPost);
      await redis.del("posts:all");
      return newPost;
    },
    addComment: async (_, { postId, content }, { auth }) => {
      const user = await auth();
      const commentData = {
        content: content,
        username: user.username,
      };
      const result = await PostModel.addComment(postId, commentData);
      await redis.del("posts:all");
      return await PostModel.findById(postId);
    },
    addLike: async (_, { postId }, { auth }) => {
      const user = await auth();
      const result = await PostModel.addLike(postId, user.username);
      await redis.del("posts:all");
      return await PostModel.findById(postId);
    },
  },
};

module.exports = {
  postTypeDefs: typeDefs,
  postResolvers: resolvers,
};
