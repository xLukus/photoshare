import express from "express";
import cookieParser from "cookie-parser";
import "dotenv/config.js";
import authRoutes from "./routes/auth.js";
import { errorHandler } from "./middleware/errors.js";
import { resolveActor } from "./middleware/actor.js";
import auditRoutes from "./routes/audit.js";
import photoRoutes from "./routes/photos.js";
import accessRoutes from "./routes/access.js";
import galleryRoutes from "./routes/galleries.js";
import clientRoutes from "./routes/client.js";
import commentRoutes from "./routes/comments.js";
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(resolveActor);
const port = process.env.PORT;
app.use("/api/client", clientRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/galleries", galleryRoutes);
app.use("/api/access", accessRoutes);
app.use("/api", photoRoutes);
app.use("/api", commentRoutes);
app.use("/api/audit", auditRoutes);
app.use(errorHandler);

app.listen(port, () => {
  console.log("Listening to port");
});
