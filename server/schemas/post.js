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
    likedByUsername: Boolean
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
      const user = await auth();
      // await redis.del("posts:all");
      const postsCache = await redis.get("posts:all");
      if (postsCache) {
        const cached = JSON.parse(postsCache);
        return cached.map((p) => ({
          ...p,
          likedByUsername: Array.isArray(p.likes)
            ? p.likes.some((l) => l?.username === user?.username)
            : false,
        }));
      }
      const posts = await PostModel.getAllPosts();
      await redis.set("posts:all", JSON.stringify(posts));
      return posts.map((p) => ({
        ...p,
        likedByUsername: Array.isArray(p.likes)
          ? p.likes.some((l) => l?.username === user?.username)
          : false,
      }));
    },
    postById: async (_, { id }, { auth }) => {
      const user = await auth();
      const post = await PostModel.findById(id);
      return {
        ...post,
        likedByUsername: Array.isArray(post?.likes)
          ? post.likes.some((l) => l?.username === user?.username)
          : false,
      };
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
