import {Router} from 'express'
import fetcher from '../api'
import type { Trending } from '../types'


const router = Router();

router.get('/trending' , async (req, res) => {
    try {
    const response = await fetcher<Trending>(
        "search/trending",
        undefined
    );

    return res.status(200).json(response);

    } catch (err) {
        console.error("Trending API error:", err);

        return res.status(502).json({
        error: "Failed to fetch trending coins",
        });
    }
})

export default router;