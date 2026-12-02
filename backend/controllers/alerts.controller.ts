
import type { Request, Response, NextFunction } from "express";
import { db } from "../db";

export const createPriceAlert = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    let session;

    try {
        const userId = req.user?.id;
        const { coin_id, target_price, condition } = req.body;

        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        if (!coin_id || target_price === undefined || !condition) {
            res.status(400).json({ message: "Missing required fields" });
            return;
        }

        const price = Number(target_price);

        if (!Number.isFinite(price) || price <= 0) {
            res.status(400).json({ message: "Invalid target price" });
            return;
        }

        if (!["above", "below"].includes(condition)) {
            res.status(400).json({ message: "Invalid condition" });
            return;
        }

        session = await db.connect();

        const result = await session.query(
            `INSERT INTO price_alerts (user_id, coin_id, target_price, condition)
             VALUES ($1, $2, $3, $4)
             RETURNING id, coin_id, target_price, condition, created_at`,
            [userId, coin_id, price, condition]
        );

        res.status(201).json({
            message: "Price alert created successfully",
            alert: result.rows[0],
        });
    } catch (error) {
        next(error);
    } finally {
        session?.release();
    }
};

export const getPriceAlerts = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    let session;

    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        session = await db.connect();

        const result = await session.query(
            `SELECT id, coin_id, target_price, condition, created_at,
            triggered_at, triggered_price
            FROM price_alerts
            WHERE user_id = $1
            ORDER BY created_at DESC`,
            [userId]
        );

        res.status(200).json(result.rows);
    } catch (error) {
        next(error);
    } finally {
        session?.release();
    }
};

export const deletePriceAlert = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    let session;

    try {
        const userId = req.user?.id;
        const { id } = req.params;

        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        session = await db.connect();

        const result = await session.query(
            `DELETE FROM price_alerts
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, userId]
        );

        if (result.rowCount === 0) {
            res.status(404).json({ message: "Price alert not found" });
            return;
        }

        res.status(200).json({ message: "Price alert deleted successfully" });
    } catch (error) {
        next(error);
    } finally {
        session?.release();
    }
};

export const triggerPriceAlert = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let session;

  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const currentPrice = Number(req.body.current_price);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
      return res.status(400).json({ message: "Invalid current price" });
    }

    session = await db.connect();

    const result = await session.query(
      `UPDATE price_alerts
       SET triggered_at = NOW(), triggered_price = $3
       WHERE id = $1 AND user_id = $2 AND triggered_at IS NULL
       RETURNING id, coin_id, target_price, condition, triggered_at, triggered_price`,
      [id, userId, currentPrice],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Alert not found or already triggered",
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    next(error);
  } finally {
    session?.release();
  }
};