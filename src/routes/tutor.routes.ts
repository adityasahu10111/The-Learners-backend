import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireRole("tutor"));

// TODO: GET /api/tutor/stats
router.get("/stats", async (req, res) => {
  res.json({ message: "TODO: return tutor stats" });
});

// TODO: GET /api/tutor/courses
router.get("/courses", async (req, res) => {
  res.json({ message: "TODO: return tutor courses" });
});

export default router;
