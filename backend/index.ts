import express from 'express'
import cors from 'cors'
import coinsRouter from './routes/coins.routes'
import trendingRouter from './routes/trending.routes'
import authRouter from './routes/auth.routes'
import watchlistRouter from './routes/watchlist.routes'
import errorMiddleware from './Middlewares/error.middleware'
import { apiLimiter } from './Middlewares/rateLimit.middleware'
import priceAlertsRouter from './routes/alerts.routes'
import emailRouter from './routes/email.routes'

const app = express();

app.use(
    cors({
        origin: process.env.FRONTEND_URL,
        credentials: true,
    })
);
app.use(express.json());

app.use('/api/v1/auth' , authRouter);

app.use(apiLimiter);
app.use('/test', emailRouter)
app.use('/coins' , coinsRouter);
app.use('/search' , trendingRouter);
app.use('/api/v1/price-alerts', priceAlertsRouter);
app.use('/watchlist', watchlistRouter);

app.use(errorMiddleware);



app.listen(process.env.PORT);