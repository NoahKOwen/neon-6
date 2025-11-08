
import { Router } from "express";
import { COMPANY_WALLET } from "../constants";

const router = Router();

router.get("/instructions", (req, res) => {
  res.json({
    network: "BNB Smart Chain",
    token: "USDT / BNB",
    address: COMPANY_WALLET,
    note: "Send only BEP-20 tokens. Min deposit: 20 USDT equivalent."
  });
});

export default router;
