'use client'

import { useState } from 'react'
import GameCanvas from '@/components/game/GameCanvas'
import CityInfo from '@/components/game/CityInfo'
import BuildingPanel from '@/components/game/BuildingPanel'
import EconomyPanel from '@/components/game/EconomyPanel'
import MultiplayerPanel from '@/components/game/MultiplayerPanel'

export default function Home() {
  const [selectedCity, setSelectedCity] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'city' | 'economy' | 'multiplayer'>('city')

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto p-4">
        <header className="mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">🎮 CIVITAS</h1>
          <p className="text-blue-200">Online City & Economy Simulation</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Game Canvas */}
          <div className="lg:col-span-3">
            <div className="bg-slate-800 rounded-lg p-4 shadow-2xl">
              <GameCanvas 
                cityId={selectedCity}
                onCitySelect={setSelectedCity}
              />
            </div>
          </div>

          {/* Side Panels */}
          <div className="lg:col-span-1 space-y-4">
            {/* Tab Navigation */}
            <div className="bg-slate-800 rounded-lg p-2 flex gap-2">
              <button
                onClick={() => setActiveTab('city')}
                className={`flex-1 px-4 py-2 rounded transition ${
                  activeTab === 'city'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                City
              </button>
              <button
                onClick={() => setActiveTab('economy')}
                className={`flex-1 px-4 py-2 rounded transition ${
                  activeTab === 'economy'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                Economy
              </button>
              <button
                onClick={() => setActiveTab('multiplayer')}
                className={`flex-1 px-4 py-2 rounded transition ${
                  activeTab === 'multiplayer'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                Trade
              </button>
            </div>

            {/* Panel Content */}
            {activeTab === 'city' && (
              <>
                <CityInfo cityId={selectedCity} />
                <BuildingPanel cityId={selectedCity} />
              </>
            )}
            {activeTab === 'economy' && (
              <EconomyPanel cityId={selectedCity} />
            )}
            {activeTab === 'multiplayer' && (
              <MultiplayerPanel cityId={selectedCity} />
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
