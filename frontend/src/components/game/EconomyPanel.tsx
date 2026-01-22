'use client'

import { useEffect, useState } from 'react'
import { economyApi } from '@/lib/api'

interface EconomyPanelProps {
  cityId: string | null
}

export default function EconomyPanel({ cityId }: EconomyPanelProps) {
  const [balance, setBalance] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])

  useEffect(() => {
    if (cityId) {
      loadEconomy()
      const interval = setInterval(loadEconomy, 10000) // Refresh every 10 seconds
      return () => clearInterval(interval)
    }
  }, [cityId])

  const loadEconomy = async () => {
    if (!cityId) return
    try {
      const [balanceRes, transactionsRes] = await Promise.all([
        economyApi.getBalance(cityId),
        economyApi.getTransactions(cityId, 10),
      ])
      setBalance(balanceRes.data)
      setTransactions(transactionsRes.data)
    } catch (error) {
      console.error('Failed to load economy:', error)
    }
  }

  if (!cityId) {
    return (
      <div className="bg-slate-800 rounded-lg p-4 text-gray-400">
        <p>Select a city to view economy</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-lg p-4 text-white space-y-4">
      <h3 className="text-xl font-bold">Economy</h3>
      
      {balance && (
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-400">Income:</span>
            <span className="font-semibold text-green-400">
              +${balance.income.toFixed(2)}/tick
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Expenses:</span>
            <span className="font-semibold text-red-400">
              -${balance.expenses.toFixed(2)}/tick
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-700">
            <span className="text-gray-400">Net:</span>
            <span className={`font-semibold ${balance.net >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {balance.net >= 0 ? '+' : ''}${balance.net.toFixed(2)}/tick
            </span>
          </div>
        </div>
      )}

      <div>
        <h4 className="font-semibold mb-2">Recent Transactions</h4>
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {transactions.length === 0 ? (
            <p className="text-gray-400 text-sm">No transactions yet</p>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="text-sm p-2 bg-slate-700 rounded flex justify-between"
              >
                <span className="text-gray-300">{tx.description || tx.type}</span>
                <span className={tx.amount >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {tx.amount >= 0 ? '+' : ''}${parseFloat(tx.amount).toFixed(2)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
