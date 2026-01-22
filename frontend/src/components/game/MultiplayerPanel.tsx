'use client'

import { useEffect, useState } from 'react'
import { multiplayerApi } from '@/lib/api'

interface MultiplayerPanelProps {
  cityId: string | null
}

export default function MultiplayerPanel({ cityId }: MultiplayerPanelProps) {
  const [trades, setTrades] = useState<any[]>([])
  const [marketOrders, setMarketOrders] = useState<any[]>([])
  const [leaderboard, setLeaderboard] = useState<any[]>([])

  useEffect(() => {
    if (cityId) {
      loadData()
      const interval = setInterval(loadData, 15000) // Refresh every 15 seconds
      return () => clearInterval(interval)
    }
  }, [cityId])

  const loadData = async () => {
    if (!cityId) return
    try {
      const [tradesRes, marketRes, leaderboardRes] = await Promise.all([
        multiplayerApi.getTrades(cityId),
        multiplayerApi.getMarketOrders(),
        multiplayerApi.getLeaderboard(10),
      ])
      setTrades(tradesRes.data)
      setMarketOrders(marketRes.data)
      setLeaderboard(leaderboardRes.data)
    } catch (error) {
      console.error('Failed to load multiplayer data:', error)
    }
  }

  if (!cityId) {
    return (
      <div className="bg-slate-800 rounded-lg p-4 text-gray-400">
        <p>Select a city to trade</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-lg p-4 text-white space-y-4">
      <h3 className="text-xl font-bold">Multiplayer</h3>

      <div>
        <h4 className="font-semibold mb-2">Your Trades</h4>
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {trades.length === 0 ? (
            <p className="text-gray-400 text-sm">No active trades</p>
          ) : (
            trades.slice(0, 3).map((trade) => (
              <div key={trade.id} className="text-sm p-2 bg-slate-700 rounded">
                <div className="flex justify-between">
                  <span>{trade.resourceType}</span>
                  <span className="text-yellow-400">${trade.price}</span>
                </div>
                <span className="text-xs text-gray-400">{trade.status}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-2">Market Orders</h4>
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {marketOrders.length === 0 ? (
            <p className="text-gray-400 text-sm">No market orders</p>
          ) : (
            marketOrders.slice(0, 3).map((order) => (
              <div key={order.id} className="text-sm p-2 bg-slate-700 rounded">
                <div className="flex justify-between">
                  <span>{order.orderType} {order.resourceType}</span>
                  <span className="text-yellow-400">${order.pricePerUnit}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-2">Leaderboard</h4>
        <div className="space-y-1">
          {leaderboard.slice(0, 5).map((entry, index) => (
            <div key={entry.cityId} className="text-sm p-2 bg-slate-700 rounded flex justify-between">
              <span>
                #{index + 1} {entry.cityName}
              </span>
              <span className="text-yellow-400">{entry.score.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
