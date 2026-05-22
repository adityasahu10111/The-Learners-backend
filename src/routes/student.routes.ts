import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();

// All student routes require auth + student role
router.use(authenticate, requireRole("student"));

// TODO: GET /api/student/stats
router.get("/stats", async (req, res) => {
  res.json({ message: "TODO: return student stats" });
});

// TODO: GET /api/student/courses/enrolled
router.get("/courses/enrolled", async (req, res) => {
  res.json({ message: "TODO: return enrolled courses" });
});

export default router;
