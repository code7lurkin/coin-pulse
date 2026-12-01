
import { Router } from 'express';
import { authMiddleware } from '../Middlewares/auth.middleware';
import {
    addToWatchlist,
    deleteFromWatchlist,
    getWatchlist
} from '../controllers/watchlist.controller';

const watchlistRouter = Router();

watchlistRouter.use(authMiddleware);

watchlistRouter.post('/', addToWatchlist);
watchlistRouter.get('/coins', getWatchlist);
watchlistRouter.delete('/:coinId', deleteFromWatchlist);

export default watchlistRouter;
