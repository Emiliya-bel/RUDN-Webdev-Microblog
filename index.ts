import express from "express";
import { usersRouter } from "./routes/users.routes.ts";
import { handleError, notFound } from "./middleware/errors.ts";

const app = express();
app.use(express.json());
app.use("/users", usersRouter);
app.use(notFound);
app.use(handleError);
app.listen(Number(process.env.PORT ?? 3001));
