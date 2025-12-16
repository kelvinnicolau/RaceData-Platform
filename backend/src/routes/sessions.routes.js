import express from "express";
import { getSessions } from "../controllers/sessions.controller.js";

const router = express.Router();

router.get("/", getSessions);

export default router;

