'use client'

import { useEffect, useRef, useState } from 'react'
import { cityApi, buildingApi } from '@/lib/api'
import { getSocket } from '@/lib/socket'

interface GameCanvasProps {
  cityId: string | null
  onCitySelect: (cityId: string) => void
}

export default function GameCanvas({ cityId, onCitySelect }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [city, setCity] = useState<any>(null)
  const [buildings, setBuildings] = useState<any[]>([])
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null)
  const [isPlacing, setIsPlacing] = useState(false)
  const [placingType, setPlacingType] = useState<string | null>(null)

  useEffect(() => {
    if (cityId) {
      loadCity()
      const socket = getSocket()
      socket.emit('join-city', { cityId })
      socket.on('city-update', handleCityUpdate)

      return () => {
        socket.emit('leave-city', { cityId })
        socket.off('city-update', handleCityUpdate)
      }
    }
  }, [cityId])

  const loadCity = async () => {
    if (!cityId) return
    try {
      const cityRes = await cityApi.get(cityId)
      const buildingsRes = await buildingApi.getByCity(cityId)
      setCity(cityRes.data)
      setBuildings(buildingsRes.data)
    } catch (error) {
      console.error('Failed to load city:', error)
    }
  }

  const handleCityUpdate = (data: any) => {
    setCity(data.city)
    if (data.buildings) {
      setBuildings(data.buildings)
    }
  }

  useEffect(() => {
    if (!canvasRef.current || !city) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const mapData = city.mapData || { width: 20, height: 20, grid: [] }
    const cellSize = Math.min(
      canvas.width / mapData.width,
      canvas.height / mapData.height
    )

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 1
    for (let y = 0; y <= mapData.height; y++) {
      ctx.beginPath()
      ctx.moveTo(0, y * cellSize)
      ctx.lineTo(canvas.width, y * cellSize)
      ctx.stroke()
    }
    for (let x = 0; x <= mapData.width; x++) {
      ctx.beginPath()
      ctx.moveTo(x * cellSize, 0)
      ctx.lineTo(x * cellSize, canvas.height)
      ctx.stroke()
    }

    // Draw buildings
    buildings.forEach((building) => {
      const x = building.x * cellSize
      const y = building.y * cellSize
      const width = (building.width || 1) * cellSize
      const height = (building.height || 1) * cellSize

      // Building color based on type
      const colors: Record<string, string> = {
        house: '#3b82f6',
        factory: '#ef4444',
        power_plant: '#f59e0b',
        market: '#10b981',
        commercial: '#8b5cf6',
        industrial: '#ec4899',
      }

      ctx.fillStyle = colors[building.type] || '#6b7280'
      ctx.fillRect(x, y, width, height)

      // Border
      ctx.strokeStyle = building.id === selectedBuilding ? '#fbbf24' : '#1f2937'
      ctx.lineWidth = building.id === selectedBuilding ? 3 : 1
      ctx.strokeRect(x, y, width, height)

      // Label
      ctx.fillStyle = '#ffffff'
      ctx.font = '10px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(
        building.type.substring(0, 3).toUpperCase(),
        x + width / 2,
        y + height / 2 + 3
      )
    })

    // Draw placement preview
    if (isPlacing && placingType) {
      canvas.addEventListener('mousemove', handleMouseMove)
      canvas.addEventListener('click', handleCanvasClick)
    }

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('click', handleCanvasClick)
    }
  }, [city, buildings, selectedBuilding, isPlacing, placingType])

  const handleMouseMove = (e: MouseEvent) => {
    // Preview placement logic
  }

  const handleCanvasClick = async (e: MouseEvent) => {
    if (!isPlacing || !placingType || !cityId || !canvasRef.current) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = Math.floor((e.clientX - rect.left) / (canvas.width / (city.mapData?.width || 20)))
    const y = Math.floor((e.clientY - rect.top) / (canvas.height / (city.mapData?.height || 20)))

    try {
      await buildingApi.create(cityId, {
        type: placingType,
        level: 1,
        x,
        y,
        width: 1,
        height: 1,
      })
      await loadCity()
      setIsPlacing(false)
      setPlacingType(null)
    } catch (error) {
      console.error('Failed to place building:', error)
      alert('Failed to place building. Check console for details.')
    }
  }

  if (!cityId) {
    return (
      <div className="flex items-center justify-center h-full min-h-[600px] text-gray-400">
        <div className="text-center">
          <p className="text-xl mb-4">No city selected</p>
          <p className="text-sm">Create or select a city to start playing</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">{city?.name || 'Loading...'}</h2>
          <p className="text-gray-400 text-sm">
            Population: {city?.population || 0} | Money: ${parseFloat(city?.money || 0).toLocaleString()} | Energy: {city?.energy || 0}/{city?.maxEnergy || 0}
          </p>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="w-full border-2 border-slate-700 rounded cursor-crosshair bg-slate-900"
      />
    </div>
  )
}
