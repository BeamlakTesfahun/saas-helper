import express from "express";
import { runFollowUpCheck } from "../controllers/followUpController.js";

const router = express.Router();

router.post("/follow-up-check", runFollowUpCheck);

export default router;
