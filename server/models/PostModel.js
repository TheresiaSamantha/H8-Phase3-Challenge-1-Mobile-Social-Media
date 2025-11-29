const { database } = require("../config/mongoDb");
const { ObjectId, MongoClient } = require("mongodb");

const agg = [
  {
    $lookup: {
      from: "users",
      localField: "authorId",
      foreignField: "_id",
      as: "detailAuthor",
    },
  },
  {
    $sort: {
      createdAt: -1,
    },
  },
];
class PostModel {
  static collection() {
    return database.collection("posts");
  }

  static async getAllPosts() {
    const docs = await this.collection().aggregate(agg).toArray();
    return docs.map((doc) => {
      if (Array.isArray(doc.detailAuthor)) {
        doc.detailAuthor = doc.detailAuthor[0] || null;
      }
      return doc;
    });
  }

  static async findById(id) {
    const doc = await this.collection()
      .aggregate([{ $match: { _id: new ObjectId(id) } }, ...agg])
      .next();
    if (doc && Array.isArray(doc.detailAuthor)) {
      doc.detailAuthor = doc.detailAuthor[0] || null;
    }
    return doc;
  }

  static async create(newPost) {
    /*
      Validasi dasar:
        - content wajib ada
        - tags harus array of string
        - imageUrl format sederhana URL (opsional ketat)
      Tambahan otomatis:
        - imageUrl: ""
        - authorId: ID dari user yang membuat post
        - tags: []
        - comments: []
        - likes: []
        - createdAt & updatedAt tipe date
    */
    if (!newPost.content) {
      throw new Error("Content is required");
    }

    if (newPost.tags && !Array.isArray(newPost.tags)) {
      throw new Error("Tags must be an array");
    }

    if (newPost.tags) {
      const allStrings = newPost.tags.every((t) => typeof t === "string");
      if (!allStrings) throw new Error("All tags must be strings");
    }

    if (newPost.imageUrl) {
      const urlRegex =
        /^(https?:\/\/)?[\w.-]+(\.[\w\.-]+)+[\w\-\.~:\/?#\[\]@!$&'()*+,;=.]*$/;
      if (!urlRegex.test(newPost.imageUrl)) {
        throw new Error("Invalid imageUrl format");
      }
    }
    if (!newPost.tags) {
      newPost.tags = [];
    }
    if (!newPost.imageUrl) {
      newPost.imageUrl = "";
    }

    const now = new Date();
    newPost.createdAt = now;
    newPost.updatedAt = now;
    newPost.likes = [];
    newPost.comments = [];

    const result = await this.collection().insertOne(newPost);
    return result;
  }

  // menambahkan komentar ke post berdasarkan postId tanpa id
  static async addComment(postId, { content, username }) {
    if (!content || !username) {
      throw new Error("Comment content and username are required");
    }
    const comment = {
      content,
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedDoc = await this.collection().findOneAndUpdate(
      { _id: new ObjectId(postId) },
      {
        $push: { comments: comment },
        $set: { updatedAt: new Date() },
      },
      { returnDocument: "after" }
    );
    if (!updatedDoc) throw new Error("Post not found");
    return updatedDoc;
  }

  static async addLike(postId, username) {
    if (!username) throw new Error("Username is required");

    // Prevent duplicate like by same username
    const existing = await this.collection().findOne({
      _id: new ObjectId(postId),
      "likes.username": username,
    });
    if (existing) {
      throw new Error("User already liked this post");
    }

    const like = {
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedDoc = await this.collection().findOneAndUpdate(
      { _id: new ObjectId(postId) },
      { $push: { likes: like }, $set: { updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!updatedDoc) throw new Error("Post not found");
    return updatedDoc;
  }
}

module.exports = PostModel;
