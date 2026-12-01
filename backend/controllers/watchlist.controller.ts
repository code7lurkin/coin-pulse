
import type { RequestHandler } from 'express';
import { db } from '../db';

export const addToWatchlist: RequestHandler = async (req, res, next) => {
    const session = await db.connect();

    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
            return;
        }

        const coinId =
            typeof req.body.coin_id === 'string'
                ? req.body.coin_id.trim()
                : '';

        if (!coinId) {
            res.status(400).json({
                success: false,
                message: 'Coin ID is required'
            });
            return;
        }

        await session.query('BEGIN');

        const result = await session.query(
            `INSERT INTO watchlist (user_id, coin_id)
             VALUES ($1, $2)
             RETURNING *`,
            [userId, coinId]
        );

        await session.query('COMMIT');

        res.status(201).json({
            success: true,
            message: `${coinId} added to watchlist`,
            watchlist: result.rows[0]
        });

    } catch (err) {
        await session.query('ROLLBACK').catch(() => {});
        next(err);
    } finally {
        session.release();
    }
};


export const getWatchlist: RequestHandler = async (req, res, next) => {
    const session = await db.connect();

    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
            return;
        }

        const result = await session.query(
            `SELECT * FROM watchlist
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
            );

        res.status(200).json({
            success: true,
            watchlist: result.rows
        });

    } catch (err) {
        next(err);
    } finally {
        session.release();
    }
};


export const deleteFromWatchlist: RequestHandler = async (req, res, next) =>    {
    const session = await db.connect();

    try {
        const userId = req.user?.id;
        const coinId = req.params.coinId;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
            return;
        }

        if (!coinId) {
            res.status(400).json({
                success: false,
                message: 'Coin ID is required'
            });
            return;
        }

        const result = await session.query(
            `DELETE FROM watchlist
             WHERE user_id = $1 AND coin_id = $2
             RETURNING *`,
            [userId, coinId]
        );

        if (result.rowCount === 0) {
            res.status(404).json({
                success: false,
                message: `${coinId} not found in your watchlist`
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: `${coinId} removed from watchlist`,
            deletedCoin: result.rows[0]
        });

    } catch (err) {
        next(err);
    } finally {
        session.release();
    }
};
