const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");
const dotenv = require("dotenv");
dotenv.config();

const { verifyToken } = require("./helper/jwt");
const UserModel = require("./models/UserModel");

const { postTypeDefs, postResolvers } = require("./schemas/post");
const { userTypeDefs, userResolvers } = require("./schemas/user");
const { followTypeDefs, followResolvers } = require("./schemas/follow");

const server = new ApolloServer({
  typeDefs: [userTypeDefs, postTypeDefs, followTypeDefs],
  resolvers: [userResolvers, postResolvers, followResolvers],
  introspection: true,
});

startStandaloneServer(server, {
  listen: { port: process.env.PORT || 4000 },
  context: ({ req }) => {
    return {
      auth: async () => {
        const authHeader = req.headers.authorization || "";
        if (!authHeader) {
          throw new Error("please login first");
        }

        const [type, token] = authHeader.split(" ");
        if (type !== "Bearer") {
          throw new Error("invalid auth type");
        }

        const decoded = verifyToken(token);

        const user = await UserModel.findById(decoded.id);
        if (!user) {
          throw new Error("user not found");
        }

        return user;
      },
    };
  },
}).then(({ url }) => {
  console.log(`🚀  Server ready at: ${url}`);
});
