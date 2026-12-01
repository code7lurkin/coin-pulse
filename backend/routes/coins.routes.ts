import {Router} from 'express'
import fetcher from '../api'
import type {Coin , CoinById} from '../types'

const coinsRouter = Router();

coinsRouter.get('/' , async (req, res) => {
    
    try{
        const page = Number(req.query.page) || 1;

        const response = await fetcher<Coin[]>("coins/markets", {
            vs_currency: "usd",
            per_page: 20,
            page,
            sparkline: "true",
        });
        
    
        if (!response) {
            throw new Error(`Failed to fetch : (${res.status}) ${res.statusMessage}`)
        }
    
        return res.json(response)
      } catch (err) {
        console.error(err);
        return res.status(502).json({
          error : 'failed to fetch coins'
        })
      }

})

coinsRouter.get('/:id' , async (req, res) => {
    const id = req.params.id
    
      try {
        const response = await fetcher<CoinById>(`coins/${encodeURIComponent(id)}`, {
          localization: "false",
          tickers: "false",
          community_data: "false",
          developer_data: "false",
          sparkline: "true",
        })
            
        return res.json(response)
        
      } catch (err) {
        console.error(err)  
      }
})

coinsRouter.get('/:id/ohlc' , async (req, res) => {
    try{
        
        const id = req.params.id
    
        const candalData = await fetcher<number[][]>(`coins/${encodeURIComponent(id)}/ohlc` , {
    
          vs_currency : 'usd',
          days : 7
        })
    
        const candles = candalData.map(([time, open, high, low, close]) => ({
          time,
          open,
          high,
          low,
          close
        }))
    
        return res.json(candles);
    
    
      }catch (err) {
        console.error(err)
        return res.status(502).json({error : 'failed to fetch candle data'})
      }
})

export default coinsRouter;