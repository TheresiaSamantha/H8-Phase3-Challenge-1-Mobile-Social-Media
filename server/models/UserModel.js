const { database } = require("../config/mongoDb");
const { hashPassword } = require("../helper/bcrypt");
const { ObjectId } = require("mongodb");

const aggFollower = [
  {
    $lookup: {
      from: "follow",
      localField: "_id",
      foreignField: "followingId",
      as: "follower",
    },
  },
  {
    $lookup: {
      from: "follow",
      localField: "_id",
      foreignField: "followerId",
      as: "following",
    },
  },
];

class UserModel {
  static collection() {
    return database.collection("users");
  }

  static async getAllUsers() {
    return this.collection().find({}).toArray();
  }

  static async create(newUser) {
    /*
      a. validasi
        - username, email, name, password wajib ada
        - email format harus valid
        - password length min 6
        - email dan username unik
      b. hash password
    */

    if (
      !newUser.username ||
      !newUser.email ||
      !newUser.name ||
      !newUser.password
    ) {
      throw new Error("All fields are required");
    }

    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailRegex.test(newUser.email)) {
      throw new Error("Invalid email format");
    }

    if (newUser.password.length < 6) {
      throw new Error("Password must be at least 6 characters long");
    }

    const existingUser = await this.collection().findOne({
      $or: [{ email: newUser.email }, { username: newUser.username }],
    });

    if (existingUser) {
      throw new Error("Email or username already in use");
    }

    newUser.password = hashPassword(newUser.password);

    const result = await this.collection().insertOne(newUser);
    return result;
  }

  // method to find user by name or username (for search purpose)
  // yang mengandung kata kunci identifier
  static async findByNameOrUsername(identifier) {
    const regex = new RegExp(identifier, "i");
    return this.collection().findOne({
      $or: [{ name: { $regex: regex } }, { username: { $regex: regex } }],
    });
  }

  static async findByEmail(email) {
    return this.collection().findOne({ email: email });
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) {
      // Kembalikan null agar GraphQL mengembalikan null, bukan network error
      return null;
    }
    // menambahkan detail follower dan following
    return this.collection()
      .aggregate([{ $match: { _id: new ObjectId(id) } }, ...aggFollower])
      .next();
  }
}

module.exports = UserModel;
