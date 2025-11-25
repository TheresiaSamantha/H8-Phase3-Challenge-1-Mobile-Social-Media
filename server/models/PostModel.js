const { database } = require("../config/mongoDb");
const { ObjectId } = require("mongodb");

class PostModel {
  static collection() {
    return database.collection("posts");
  }

  static async getAllPosts() {
    return this.collection().find({}).toArray();
  }

  static async findById(id) {
    return this.collection().findOne({ _id: new ObjectId(id) });
  }

  static async create(newPost) {
    /*
      Validasi dasar:
        - content wajib ada
        - tags (jika ada) harus array of string
        - imgUrl (jika ada) format sederhana URL (opsional ketat)
      Tambahan otomatis:
        - comments: []
        - likes: []
        - createdAt & updatedAt timestamp ISO string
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

    if (newPost.imgUrl) {
      const urlRegex =
        /^(https?:\/\/)?[\w.-]+(\.[\w\.-]+)+[\w\-\.~:\/?#\[\]@!$&'()*+,;=.]*$/;
      if (!urlRegex.test(newPost.imgUrl)) {
        throw new Error("Invalid imgUrl format");
      }
    }

    newPost.comments = [];
    newPost.likes = [];
    const now = new Date().toISOString();
    newPost.createdAt = now;
    newPost.updatedAt = now;

    const result = await this.collection().insertOne(newPost);
    return result;
  }

  static async addComment(postId, { content, username }) {
    if (!content || !username) {
      throw new Error("Comment content and username are required");
    }
    const comment = {
      _id: new ObjectId(),
      content,
      username,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const result = await this.collection().findOneAndUpdate(
      { _id: new ObjectId(postId) },
      {
        $push: { comments: comment },
        $set: { updatedAt: new Date().toISOString() },
      },
      { returnDocument: "after" }
    );
    return result.value;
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const result = await this.collection().findOneAndUpdate(
      { _id: new ObjectId(postId) },
      { $push: { likes: like }, $set: { updatedAt: new Date().toISOString() } },
      { returnDocument: "after" }
    );
    return result.value;
  }
}

module.exports = PostModel;
