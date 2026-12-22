import { Router } from "express";
import * as controller from "../controllers/users.controller.ts";
import { validatePathId } from "../controllers/params.ts";
import { validateCreateUser, validateUpdateUser } from "../middleware/users.validation.ts";

export const usersRouter = Router();

usersRouter.get("/", controller.list);
usersRouter.get("/:id", controller.get);
usersRouter.post("/", validateCreateUser, controller.create);
usersRouter.patch("/:id", validatePathId("id"), validateUpdateUser, controller.update);
usersRouter.delete("/:id", controller.remove);
