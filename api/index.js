const express = require("express");
var bodyParser = require("body-parser");
var cookieParser = require("cookie-parser");
var cors = require("cors");

const dotenv = require("dotenv");
var env_file_path = ".env";
console.log(process.env.ENV == "DEV")
if (process.env.ENV == "PROD") env_file_path = ".env.prod";
else if (process.env.ENV == "DEV") env_file_path = ".env.dev";
else if(process.env.ENV == "STAGE") env_file_path = ".env.stage"
console.log(env_file_path)
dotenv.config({
  path: __dirname + `/${env_file_path}`,
});

const mongoose = require("mongoose");
mongoose.connect(
  process.env.MONGO_URI,
  { useNewUrlParser: true, useUnifiedTopology: true },
  () => {
    console.log("Connected to MongoDB");
  }
);

const app = express();

var corsOptions = {
  origin: [
    "http://localhost:8080",
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "https://eleos.ai",
    "https://web-client-wxxd2b4cca-uc.a.run.app",
    "https://staging.eleos.ai"
  ],
  optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
  credentials: true,
};
app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use(cookieParser());
//routes included with index.js file in each directory
const UserRoutes = require("./routes/user_routes")(express);
const PostRoutes = require("./routes/post_routes")(express);
app.use("/user", UserRoutes);
app.use("/post", PostRoutes);

app.get("/", (req, res) => {
  console.log("Hello!");
  const token = req.cookies;
  console.log(token);
  return res.json({ message: "Hello Eleos ;)" });
});
const port = process.env.PORT;
app.listen(port, () => {
  console.log(
    `Reading environment variables from: ${process.env.ENV}`
  );
  console.log(`Listening on port ${port}`);
});
