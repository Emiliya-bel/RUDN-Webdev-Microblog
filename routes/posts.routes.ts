import { Router } from "express";
import * as controller from "../controllers/posts.controller.ts";
import { validatePathId } from "../controllers/params.ts";
import { validateCreatePost, validateUpdatePost } from "../middleware/posts.validation.ts";

export const postsRouter = Router();

postsRouter.get("/", controller.list);
postsRouter.get("/:id", controller.get);
postsRouter.post("/", validateCreatePost, controller.create);
postsRouter.patch("/:id", validatePathId("id"), validateUpdatePost, controller.update);
postsRouter.delete("/:id", controller.remove);
