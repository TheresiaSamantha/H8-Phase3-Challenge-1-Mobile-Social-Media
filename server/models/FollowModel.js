const { database } = require("../config/mongoDb");
const { ObjectId } = require("mongodb");

const agg = [
  {
    $lookup: {
      from: "users",
      localField: "followingId",
      foreignField: "_id",
      as: "FollowingDetail",
    },
  },
  {
    $lookup: {
      from: "users",
      localField: "followerId",
      foreignField: "_id",
      as: "FollowerDetail",
    },
  },
];

class FollowModel {
  static collection() {
    return database.collection("follow");
  }

  // metode untuk menambah data follow baru berdasarkan
  // 1. followingId (input)
  // 2. followerId (user yang sedah login, input)
  static async create(followingId, followerId) {
    const now = new Date().toISOString();
    const newFollow = {
      followingId: new ObjectId(followingId),
      followerId: new ObjectId(followerId),
      createdAt: now,
      updatedAt: now,
    };
    const result = await this.collection().insertOne(newFollow);
    return { _id: result.insertedId, ...newFollow };
  }

  static async getAllFollows() {
    return this.collection().aggregate(agg).toArray();
  }
}

module.exports = FollowModel;
