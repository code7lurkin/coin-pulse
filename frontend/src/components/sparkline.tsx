import { LineChart, Line, YAxis } from "recharts"

type Props = {
  prices?: number[]
  width?: number
  height?: number
}

export function Sparkline({ prices = [], width = 120, height = 40 }: Props) {    

    const first = prices[0]
    const last = prices[prices.length - 1]

    if (first === undefined || last === undefined || prices.length < 2) return null

    const isUp = last >= first
    const data = prices.map((value) => ({ value }))

    return (
        <LineChart width={width} height={height} data={data}>
        <YAxis hide domain={["dataMin", "dataMax"]} />
        <Line
            type="monotone"
            dataKey="value"
            stroke={isUp ? "#16a34a" : "#dc2626"}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
        />
        </LineChart>
  )
}