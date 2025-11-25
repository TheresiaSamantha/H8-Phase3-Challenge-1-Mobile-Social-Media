// const dotenv = require("dotenv");
// dotenv.config();
const { MongoClient, ServerApiVersion } = require("mongodb");
const uri = process.env.MONGODB_URI || "your_default_mongodb_uri_here";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri);
const database = client.db("GC01-SocialMediaApp");

module.exports = { database, client };
