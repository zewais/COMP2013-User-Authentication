// Libraries for HTTP routes, MongoDB access, password hashing, and JWT creation.
import express, { urlencoded, type Express } from "express";
import mongoose from "mongoose";
import User from "./models/user";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import "dotenv/config"; // Load variables from .env into process.env.
import { request } from "node:http";

// Create the Express app and read the database URI and JWT signing secret.
const server: Express = express();
const port: number = 3000;
const { MONGO_URI, JWT_SECRET } = process.env;

// Parse form submissions and JSON bodies so routes can read request.body.
server.use(urlencoded({ extended: true }));
server.use(express.json());
// Allow browser requests from other origins, such as the frontend dev server.
server.use(cors());

// Stop startup if either required environment variable is missing.
if (!MONGO_URI || !JWT_SECRET)
  throw new Error("Mongo URI nor JWT Secret do not exist in the .env file");

// Start accepting HTTP requests only after the database connection succeeds.
mongoose
  .connect(MONGO_URI)
  .then(() =>
    server.listen(port, () =>
      console.log(`Connected to DB\nServer listening on port ${port}`),
    ),
  )
  .catch((error) => console.log(error));

// GET /users: retrieve every user document. This route currently has no auth check.
server.get("/users", async (request, response) => {
  try {
    const users = await User.find();
    // Send the matching documents to the client as JSON.
    response.status(200).send(users);
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

// POST /register: hash the submitted password and store a new user.
server.post("/register", async (request, response) => {
  const { username, password } = request.body;
  try {
    // bcrypt generates a salt; 10 is the cost factor controlling hashing work.
    const hashedPassword = await bcrypt.hash(password, 10);
    // Store the hash rather than the original password.
    const newUser = new User({ username, password: hashedPassword });
    // Saving can fail if the username conflicts with the database's unique index.
    await newUser.save();
    response
      .status(200)
      .send({ message: `User ${username} is successfully created` });
  } catch (error) {
    // MongoDB code 11000 means a unique index rejected a duplicate value.
    // In this schema, username is the unique field supplied during registration.
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      // 409 Conflict lets the frontend show a useful registration error.
      return response.status(409).json({
        message: "That username already exists. Please choose another.",
      });
    }

    // Log unexpected failures on the server and send a generic message to the client.
    console.error(error);
    return response.status(500).json({
      message: "Unable to register. Please try again.",
    });
  }
});

// POST /login: check credentials and issue a signed token on success.
server.post("/login", async (request, response) => {
  const { username, password } = request.body;
  try {
    // Look up the account before attempting to compare its stored password hash.
    const loginUser = await User.findOne({ username });
    if (!loginUser) {
      return response.status(400).send({ message: "Username not found" });
    }

    // bcrypt checks the submitted password against the stored hash and salt.
    const matchPassword = await bcrypt.compare(password, loginUser.password);
    if (!matchPassword) {
      return response
        .status(400)
        .send({ message: "Incorrect username or password" });
    }

    // Sign the user's identity and set the token to expire in one hour.
    // Protected API routes must verify the signature and expiry before granting access.
    const jwtToken = jwt.sign({ id: loginUser._id, username }, JWT_SECRET, {
      expiresIn: "1h",
    });
    // Return the token as a string, matching the frontend's AuthResponse type.
    return response
      .status(200)
      .send({ message: "User authenticated", token: jwtToken });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});
