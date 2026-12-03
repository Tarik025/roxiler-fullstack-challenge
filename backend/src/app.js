import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { authRouter } from "./routes/auth.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { ownerRouter } from "./routes/owner.routes.js";
import { storeRouter } from "./routes/store.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { ApiError } from "./utils/api-error.js";

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  credentials: true,
}));

app.use((req, res, next) => {
  const hasBody = req.headers["content-length"] > 0;

  if (["POST", "PUT", "PATCH"].includes(req.method) && hasBody && !req.is("json")) {
    return next(new ApiError(415, "Request body must be JSON"));
  }

  next();
});

app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/owner", ownerRouter);
app.use("/api/stores", storeRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export { app };
