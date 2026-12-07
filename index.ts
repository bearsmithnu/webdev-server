import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import cors from "cors";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import session from "express-session";
import ModuleRoutes from "./Kambaz/Modules/routes";
import EnrollmentsRoutes from "./Kambaz/Enrollments/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import Lab6 from "./Lab6/routes";
import PazzaRoutes from "./Kambaz/PazzaPost/pazzaRoutes";

const CONNECTION_STRING = process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
await mongoose.connect(CONNECTION_STRING);

const app = express();

app.use(cors({
  credentials: true,
  origin: process.env.CLIENT_URL.split(","),
}));

const sessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  sessionOptions["proxy"] = true;
  sessionOptions["cookie"] = {
    sameSite: "none",
    secure: true
  };
}

app.use(session(sessionOptions));
app.use(express.json());
Lab5(app);
Hello(app);
UserRoutes(app);
CourseRoutes(app);
EnrollmentsRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
Lab6(app);
PazzaRoutes(app);
app.listen(process.env.PORT || 4000);