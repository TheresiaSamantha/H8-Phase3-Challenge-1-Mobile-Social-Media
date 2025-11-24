const dataUsers = [
  {
    _id: "u1",
    name: "Alice",
    username: "alice",
    email: "alice@example.com",
    password: "hashed_pw_alice",
  },
  {
    _id: "u2",
    name: "Bob",
    username: "bob",
    email: "bob@example.com",
    password: "hashed_pw_bob",
  },
  {
    _id: "u3",
    name: "Charlie",
    username: "charlie",
    email: "charlie@example.com",
    password: "hashed_pw_charlie",
  },
];

const now = () => new Date().toISOString();

const posts = [
  {
    _id: "p1",
    content: "Hello GraphQL world!",
    tags: ["intro", "graphql"],
    imgUrl: "https://placehold.co/400x200",
    authorId: "u1",
    comments: [
      {
        content: "Nice post!",
        username: "bob",
        createdAt: now(),
        updatedAt: now(),
      },
      {
        content: "Welcome!",
        username: "charlie",
        createdAt: now(),
        updatedAt: now(),
      },
    ],
    likes: [
      { username: "bob", createdAt: now(), updatedAt: now() },
      { username: "charlie", createdAt: now(), updatedAt: now() },
    ],
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: "p2",
    content: "Second post with image",
    tags: ["update"],
    imgUrl: "https://placehold.co/300x150",
    authorId: "u2",
    comments: [
      {
        content: "Looks good!",
        username: "alice",
        createdAt: now(),
        updatedAt: now(),
      },
    ],
    likes: [{ username: "alice", createdAt: now(), updatedAt: now() }],
    createdAt: now(),
    updatedAt: now(),
  },
];

module.exports = { dataUsers, posts };
