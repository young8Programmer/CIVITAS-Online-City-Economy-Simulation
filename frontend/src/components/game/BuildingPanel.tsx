'use client'

import { useState } from 'react'
import { buildingApi } from '@/lib/api'

interface BuildingPanelProps {
  cityId: string | null
}

const BUILDING_TYPES = [
  { type: 'house', name: 'House', cost: 500, color: 'bg-blue-500' },
  { type: 'factory', name: 'Factory', cost: 2000, color: 'bg-red-500' },
  { type: 'power_plant', name: 'Power Plant', cost: 5000, color: 'bg-yellow-500' },
  { type: 'market', name: 'Market', cost: 1500, color: 'bg-green-500' },
  { type: 'commercial', name: 'Commercial', cost: 1000, color: 'bg-purple-500' },
  { type: 'industrial', name: 'Industrial', cost: 3000, color: 'bg-pink-500' },
]

export default function BuildingPanel({ cityId }: BuildingPanelProps) {
  const [selectedType, setSelectedType] = useState<string | null>(null)

  if (!cityId) {
    return (
      <div className="bg-slate-800 rounded-lg p-4 text-gray-400">
        <p>Select a city to build</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-lg p-4 text-white">
      <h3 className="text-xl font-bold mb-4">Buildings</h3>
      <div className="space-y-2">
        {BUILDING_TYPES.map((building) => (
          <button
            key={building.type}
            onClick={() => setSelectedType(selectedType === building.type ? null : building.type)}
            className={`w-full p-3 rounded transition ${
              selectedType === building.type
                ? 'bg-blue-600 border-2 border-blue-400'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded ${building.color}`} />
                <span className="font-semibold">{building.name}</span>
              </div>
              <span className="text-sm text-gray-300">${building.cost}</span>
            </div>
          </button>
        ))}
      </div>
      {selectedType && (
        <div className="mt-4 p-3 bg-slate-700 rounded">
          <p className="text-sm text-gray-300 mb-2">
            Click on the map to place a {BUILDING_TYPES.find(b => b.type === selectedType)?.name}
          </p>
          <button
            onClick={() => setSelectedType(null)}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded transition"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}
