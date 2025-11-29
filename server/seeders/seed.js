/*
  Seeder Script
  --------------------------------------------------
  Ketentuan:
  - Hapus semua data (users, posts, follow)
  - Tambah 3 user
  - Tambah 5 post (relasi ke user via authorId)
  - Tambah data follow (berdasarkan id user)
  - Hapus cache redis untuk key posts:all
  - Referensi pola mirip file seeders/order.js (tidak tersedia di workspace)
*/

require("dotenv").config();
const { client, database } = require("../config/mongoDb");
const redis = require("../config/redis");
const UserModel = require("../models/UserModel");
const PostModel = require("../models/PostModel");
const FollowModel = require("../models/FollowModel");

async function run() {
  console.log("[Seeder] Starting seeding process...");
  try {
    await client.connect();
    console.log("[Seeder] Connected to MongoDB");

    // Collections
    const usersCol = database.collection("users");
    const postsCol = database.collection("posts");
    const followCol = database.collection("follow");

    // 1. Hapus semua data
    await Promise.all([
      usersCol.deleteMany({}),
      postsCol.deleteMany({}),
      followCol.deleteMany({}),
    ]);
    console.log("[Seeder] Cleared users, posts, follow collections");

    // 2. Tambah 3 user
    const rawUsers = [
      {
        username: "alice",
        email: "alice@example.com",
        name: "Alice Wonder",
        password: "alicepass",
      },
      {
        username: "bob",
        email: "bob@example.com",
        name: "Bob Builder",
        password: "bobpass",
      },
      {
        username: "charlie",
        email: "charlie@example.com",
        name: "Charlie Star",
        password: "charliepass",
      },
    ];

    const userInsertResults = [];
    for (const u of rawUsers) {
      const res = await UserModel.create({ ...u });
      userInsertResults.push(res.insertedId);
    }
    console.log("[Seeder] Inserted users:", userInsertResults);

    const [aliceId, bobId, charlieId] = userInsertResults;

    // 3. Tambah 5 post
    const postPayloads = [
      {
        authorId: aliceId,
        content: "Halo dari Alice!",
        imageUrl: "https://placehold.co/600x400.png?text=Alice",
      },
      { authorId: bobId, content: "Post pertama Bob" },
      {
        authorId: charlieId,
        content: "Charlie hadir di sini",
        imageUrl: "https://placehold.co/600x400.png?text=Charlie",
      },
      { authorId: aliceId, content: "Alice lagi ngetes fitur." },
      { authorId: bobId, content: "Bob kedua kalinya posting" },
      {
        authorId: charlieId,
        content: "Charlie posting tambahan",
        imageUrl: "https://placehold.co/600x400.png?text=Extra1",
      },
      { authorId: aliceId, content: "Alice post ketujuh" },
    ];

    const postIds = [];
    for (const p of postPayloads) {
      const res = await PostModel.create({
        content: p.content,
        authorId: p.authorId,
        imageUrl: p.imageUrl,
      });
      postIds.push(res.insertedId);
    }
    console.log("[Seeder] Inserted posts:", postIds);

    // 4. Tambah data follow (contoh relasi):
    // alice mengikuti bob & charlie
    // bob mengikuti alice
    // charlie mengikuti alice
    const followPairs = [
      [bobId, aliceId], // follower: alice, following: bob (order in FollowModel.create is followingId, followerId)
      [charlieId, aliceId],
      [aliceId, bobId],
      [aliceId, charlieId],
    ];

    for (const [followingId, followerId] of followPairs) {
      await FollowModel.create(followingId.toString(), followerId.toString());
    }
    console.log("[Seeder] Follow relationships created");

    // 3b. Tambahkan contoh komentar dan likes ke beberapa postingan
    const now = new Date();
    const commentsAndLikesPlan = [
      {
        id: postIds[0],
        comments: [
          {
            content: "Selamat datang Alice!",
            username: "bob",
            createdAt: now,
            updatedAt: now,
          },
          {
            content: "Halo semuanya",
            username: "alice",
            createdAt: now,
            updatedAt: now,
          },
        ],
        likes: [
          { username: "charlie", createdAt: now, updatedAt: now },
          { username: "bob", createdAt: now, updatedAt: now },
        ],
      },
      {
        id: postIds[2],
        comments: [
          {
            content: "Mantap Charlie!",
            username: "alice",
            createdAt: now,
            updatedAt: now,
          },
        ],
        likes: [
          { username: "alice", createdAt: now, updatedAt: now },
          { username: "bob", createdAt: now, updatedAt: now },
        ],
      },
      {
        id: postIds[4],
        comments: [
          {
            content: "Post kedua bagus Bob!",
            username: "charlie",
            createdAt: now,
            updatedAt: now,
          },
        ],
        likes: [{ username: "alice", createdAt: now, updatedAt: now }],
      },
    ];

    for (const plan of commentsAndLikesPlan) {
      await postsCol.updateOne(
        { _id: plan.id },
        {
          $push: {
            comments: { $each: plan.comments },
            likes: { $each: plan.likes },
          },
          $set: { updatedAt: new Date() },
        }
      );
    }
    // 5. Hapus cache redis posts
    await redis.del("posts:all");
    console.log("[Seeder] Redis key posts:all cleared");
    console.log("[Seeder] Added sample comments & likes to selected posts");
    console.log("[Seeder] Seeding completed successfully.");
  } catch (err) {
    console.error("[Seeder] Error:", err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
    redis.disconnect();
    console.log("[Seeder] Connections closed.");
  }
}

if (require.main === module) {
  run();
}

module.exports = { run };
