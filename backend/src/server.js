import { verifyToken } from "@clerk/backend";
import { ENV } from "./config/env.js";
import { db } from "./config/db.js";
import { createApp } from "./app.js";

if (!ENV.CLERK_SECRET_KEY) throw new Error("CLERK_SECRET_KEY is missing in backend/.env");

const getUserId = async (token) =>
  (await verifyToken(token, { secretKey: ENV.CLERK_SECRET_KEY })).sub;

createApp({ db, getUserId }).listen(ENV.PORT, () => console.log("Server is running on PORT:", ENV.PORT));
