import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireRole("brand_promoter"));

// TODO: GET /api/brand/stats
router.get("/stats", async (req, res) => {
  res.json({ message: "TODO: return brand stats" });
});

// TODO: GET /api/brand/campaigns
router.get("/campaigns", async (req, res) => {
  res.json({ message: "TODO: return campaigns" });
});

export default router;
