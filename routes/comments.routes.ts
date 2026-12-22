import { Router } from "express";
import * as controller from "../controllers/comments.controller.ts";
import { validatePathId } from "../controllers/params.ts";
import { validateCreateComment, validateUpdateComment } from "../middleware/comments.validation.ts";

export const commentsRouter = Router();

commentsRouter.get("/posts/:postId/comments", controller.list);
commentsRouter.post("/posts/:postId/comments", validatePathId("postId"), validateCreateComment, controller.create);
commentsRouter.patch("/comments/:id", validatePathId("id"), validateUpdateComment, controller.update);
commentsRouter.delete("/comments/:id", controller.remove);
