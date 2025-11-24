const { users } = require("../data");

const typeDefs = `#graphql
  type User {
    _id: ID
    name: String
    username: String!
    email: String!
    password: String!
  }

  type Query {
    users: [User]
  }

  type Mutation {
    createUser( name: String, username: String!, email: String!, password: String!): User
  }
`;

const resolvers = {
  Query: {
    users: () => users,
  },
  Mutation: {
    createUser: (_, args) => {
      const { name, username, email, password } = args;
      console.log("🚀 ~ args:", args);
      if (users.some((u) => u.username === username)) {
        throw new Error("Username already exists");
      }
      if (users.some((u) => u.email === email)) {
        throw new Error("Email already exists");
      }
      // Sederhana: langsung simpan password (sebaiknya di-hash, contoh: bcrypt)
      const newUser = {
        _id: Date.now().toString(),
        name,
        username,
        email,
        password,
      };
      users.push(newUser);
      return newUser;
    },
  },
};

module.exports = {
  userTypeDefs: typeDefs,
  userResolvers: resolvers,
};
