//Imports
import express, { urlencoded, type Express } from "express";
import mongoose from "mongoose";
import User from "./models/user";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import "dotenv/config";
import { request } from "node:http";

//Main Variables
const server: Express = express();
const port: number = 3000;
const { MONGO_URI, JWT_SECRET } = process.env;

//Middleware
server.use(urlencoded({ extended: true }));
server.use(express.json());
server.use(cors());

if (!MONGO_URI || !JWT_SECRET)
  throw new Error("Mongo URI nor JWT Secret do not exist in the .env file");

//Start Server
mongoose
  .connect(MONGO_URI)
  .then(() =>
    server.listen(port, () =>
      console.log(`Connected to DB\nServer listening on port ${port}`),
    ),
  )
  .catch((error) => console.log(error));

//Routes
//GET all users
server.get("/users", async (request, response) => {
  try {
    const users = await User.find();
    response.status(200).send(users);
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

//POST route to register one user
server.post("/register", async (request, response) => {
  const { username, password } = request.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();
    response
      .status(200)
      .send({ message: `User ${username} is successfully created` });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

//POST route to authenticate one user
server.post("/login", async (request, response) => {
  const { username, password } = request.body;
  try {
    const loginUser = await User.findOne({ username });
    if (!loginUser) {
      return response.status(400).send({ message: "Username not found" });
    }

    const matchPassword = await bcrypt.compare(password, loginUser.password);
    if (!matchPassword) {
      return response
        .status(400)
        .send({ message: "Incorrect username or password" });
    }

    const jwtToken = jwt.sign({ id: loginUser._id, username }, JWT_SECRET, {
      expiresIn: "1h",
    });
    return response
      .status(200)
      .send({ message: "User authenticated", token: jwtToken });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});
