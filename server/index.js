const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");
const dotenv = require("dotenv");
dotenv.config();

const { postTypeDefs, postResolvers } = require("./schemas/post");
const { userTypeDefs, userResolvers } = require("./schemas/user");

const server = new ApolloServer({
  typeDefs: [userTypeDefs, postTypeDefs],
  resolvers: [userResolvers, postResolvers],
});

startStandaloneServer(server, { listen: { port: 4000 } }).then(({ url }) => {
  console.log(`🚀  Server ready at: ${url}`);
});
