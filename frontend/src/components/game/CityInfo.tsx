'use client'

import { useEffect, useState } from 'react'
import { cityApi } from '@/lib/api'

interface CityInfoProps {
  cityId: string | null
}

export default function CityInfo({ cityId }: CityInfoProps) {
  const [city, setCity] = useState<any>(null)

  useEffect(() => {
    if (cityId) {
      loadCity()
      const interval = setInterval(loadCity, 5000) // Refresh every 5 seconds
      return () => clearInterval(interval)
    }
  }, [cityId])

  const loadCity = async () => {
    if (!cityId) return
    try {
      const res = await cityApi.get(cityId)
      setCity(res.data)
    } catch (error) {
      console.error('Failed to load city:', error)
    }
  }

  if (!cityId || !city) {
    return (
      <div className="bg-slate-800 rounded-lg p-4 text-gray-400">
        <p>No city selected</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-lg p-4 text-white">
      <h3 className="text-xl font-bold mb-4">City Stats</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-400">Population:</span>
          <span className="font-semibold">{city.population.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Money:</span>
          <span className="font-semibold text-green-400">
            ${parseFloat(city.money.toString()).toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Energy:</span>
          <span className="font-semibold text-yellow-400">
            {city.energy} / {city.maxEnergy}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Happiness:</span>
          <span className="font-semibold">
            {city.happiness}%
            <div className="w-full bg-slate-700 rounded-full h-2 mt-1">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${city.happiness}%` }}
              />
            </div>
          </span>
        </div>
      </div>
    </div>
  )
}
