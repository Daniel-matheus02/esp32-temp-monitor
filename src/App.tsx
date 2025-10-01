import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'
import { List, User, Thermometer, Download, Settings, Bell, BellRing, Calendar } from '@phosphor-icons/react'
import { format, subHours, subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns'

interface TemperatureReading {
  id: string
  sensorId: number
  temperature: number
  timestamp: string | Date
}

interface SensorData {
  id: number
  name: string
  currentTemp: number
  isAlertActive: boolean
  lastUpdate: Date
}

function App() {
  const [temperatureData, setTemperatureData] = useKV<TemperatureReading[]>('temperature-readings', [])
  const [alertThreshold, setAlertThreshold] = useKV<number>('alert-threshold', 60)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [tempAlertThreshold, setTempAlertThreshold] = useState(60)
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [filterTimeRange, setFilterTimeRange] = useState('24h')

  const [sensors, setSensors] = useState<SensorData[]>([
    {
      id: 1,
      name: 'Sensor 1',
      currentTemp: 37,
      isAlertActive: false,
      lastUpdate: new Date()
    },
    {
      id: 2,
      name: 'Sensor 2',
      currentTemp: 37,
      isAlertActive: false,
      lastUpdate: new Date()
    }
  ])

  // Simulate ESP32 data updates
  useEffect(() => {
    const interval = setInterval(() => {
      const newSensors = sensors.map(sensor => {
        // Simulate temperature fluctuations (±2°C)
        const tempChange = (Math.random() - 0.5) * 4
        const newTemp = Math.max(15, Math.min(80, sensor.currentTemp + tempChange))
        const now = new Date()
        
        return {
          ...sensor,
          currentTemp: Math.round(newTemp * 10) / 10,
          lastUpdate: now
        }
      })
      
      setSensors(newSensors)
      
      // Add new temperature readings to history
      const newReadings = newSensors.map(sensor => ({
        id: `${sensor.id}-${Date.now()}`,
        sensorId: sensor.id,
        temperature: sensor.currentTemp,
        timestamp: new Date()
      }))
      
      setTemperatureData(currentData => [...currentData.slice(-200), ...newReadings])
      
    }, 2000)
    
    return () => clearInterval(interval)
  }, [sensors, setTemperatureData])

  // Check for temperature alerts
  useEffect(() => {
    sensors.forEach(sensor => {
      if (sensor.currentTemp > alertThreshold && !sensor.isAlertActive) {
        toast.error(`🌡️ ALERTA: ${sensor.name} - ${sensor.currentTemp}°C`, {
          description: `Temperatura acima do limite de ${alertThreshold}°C`,
          duration: 5000,
        })
        
        setSensors(prev => prev.map(s => 
          s.id === sensor.id ? { ...s, isAlertActive: true } : s
        ))
      } else if (sensor.currentTemp <= alertThreshold && sensor.isAlertActive) {
        setSensors(prev => prev.map(s => 
          s.id === sensor.id ? { ...s, isAlertActive: false } : s
        ))
      }
    })
  }, [sensors, alertThreshold])

  const handleSaveSettings = () => {
    setAlertThreshold(tempAlertThreshold)
    setIsSettingsOpen(false)
    toast.success('Configurações salvas com sucesso!')
  }

  const getFilteredData = () => {
    let filteredData = temperatureData

    if (filterTimeRange !== 'custom') {
      const now = new Date()
      let startTime: Date
      
      switch (filterTimeRange) {
        case '1h':
          startTime = subHours(now, 1)
          break
        case '6h':
          startTime = subHours(now, 6)
          break
        case '24h':
          startTime = subHours(now, 24)
          break
        case '7d':
          startTime = subDays(now, 7)
          break
        default:
          startTime = subHours(now, 24)
      }
      
      filteredData = temperatureData.filter(reading => 
        new Date(reading.timestamp) >= startTime
      )
    } else if (filterDateFrom && filterDateTo) {
      const startDate = startOfDay(new Date(filterDateFrom))
      const endDate = endOfDay(new Date(filterDateTo))
      
      filteredData = temperatureData.filter(reading => 
        isWithinInterval(new Date(reading.timestamp), { start: startDate, end: endDate })
      )
    }

    return filteredData
  }

  const generatePDF = () => {
    const filteredData = getFilteredData()
    
    if (filteredData.length === 0) {
      toast.error('Nenhum dado disponível para o período selecionado')
      return
    }
    
    // In a real app, this would generate and download an actual PDF
    const csvContent = 'data:text/csv;charset=utf-8,' + 
      'Sensor,Temperatura,Data/Hora\n' +
      filteredData.map(reading => 
        `Sensor ${reading.sensorId},${reading.temperature}°C,"${format(new Date(reading.timestamp), 'dd/MM/yyyy HH:mm:ss')}"`
      ).join('\n')
    
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `relatorio-temperatura-${format(new Date(), 'dd-MM-yyyy')}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast.success('Relatório CSV gerado e baixado com sucesso!')
  }

  const getChartData = () => {
    const filteredData = getFilteredData()
    const groupedData: { [key: string]: { timestamp: Date, sensor1?: number, sensor2?: number } } = {}
    
    filteredData.forEach(reading => {
      const timestamp = new Date(reading.timestamp)
      const timeKey = format(timestamp, 'yyyy-MM-dd HH:mm:ss')
      if (!groupedData[timeKey]) {
        groupedData[timeKey] = { timestamp }
      }
      groupedData[timeKey][`sensor${reading.sensorId}` as keyof typeof groupedData[string]] = reading.temperature
    })
    
    return Object.values(groupedData)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
      .slice(-50) // Show last 50 data points for performance
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      {/* Header */}
      <header className="sensor-card px-6 py-4 mb-6">
        <div className="flex items-center justify-between">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-card-foreground hover:bg-white/10">
                <List size={24} weight="bold" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <div className="py-6 space-y-4">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    setIsHistoryOpen(true)
                    setIsMenuOpen(false)
                  }}
                >
                  <Calendar size={20} />
                  Histórico
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    setIsSettingsOpen(true)
                    setIsMenuOpen(false)
                  }}
                >
                  <Settings size={20} />
                  Configurações
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3"
                  onClick={generatePDF}
                >
                  <Download size={20} />
                  Gerar Relatório
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-3">
            <Thermometer size={32} weight="fill" className="text-accent" />
            <h1 className="text-2xl font-bold text-card-foreground">Panel Guard</h1>
          </div>

          <Button variant="ghost" size="icon" className="text-card-foreground hover:bg-white/10">
            <User size={24} weight="fill" />
          </Button>
        </div>
      </header>

      <div className="px-6 space-y-6">
        {/* Sensor Cards */}
        {sensors.map(sensor => (
          <Card key={sensor.id} className="sensor-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-card-foreground">{sensor.name}</h2>
              <div className="flex items-center gap-2 text-card-foreground">
                <span>temperatura atual -</span>
                <span className="temperature-value">{sensor.currentTemp}°C</span>
                {sensor.isAlertActive && (
                  <BellRing size={20} className="text-destructive animate-pulse" />
                )}
              </div>
            </div>

            <div className="temperature-chart p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.35 0 0)" />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(value) => format(new Date(value), 'HH:mm')}
                    stroke="oklch(0.7 0 0)"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="oklch(0.7 0 0)"
                    fontSize={12}
                  />
                  <Line 
                    type="monotone" 
                    dataKey={`sensor${sensor.id}`}
                    stroke="oklch(0.7 0.15 200)" 
                    strokeWidth={3}
                    dot={false}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ))}
      </div>

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings size={24} />
              Configurações
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="threshold">Limite de Temperatura (°C)</Label>
              <Input
                id="threshold"
                type="number"
                value={tempAlertThreshold}
                onChange={(e) => setTempAlertThreshold(Number(e.target.value))}
                placeholder="60"
              />
              <p className="text-sm text-muted-foreground">
                Alerta será disparado quando temperatura exceder este valor
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveSettings}>
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* History Dialog */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar size={24} />
              Histórico de Temperatura
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Período</Label>
                <Select value={filterTimeRange} onValueChange={setFilterTimeRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1h">Última 1 hora</SelectItem>
                    <SelectItem value="6h">Últimas 6 horas</SelectItem>
                    <SelectItem value="24h">Últimas 24 horas</SelectItem>
                    <SelectItem value="7d">Últimos 7 dias</SelectItem>
                    <SelectItem value="custom">Personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {filterTimeRange === 'custom' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="date-from">Data Inicial</Label>
                    <Input
                      id="date-from"
                      type="date"
                      value={filterDateFrom}
                      onChange={(e) => setFilterDateFrom(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date-to">Data Final</Label>
                    <Input
                      id="date-to"
                      type="date"
                      value={filterDateTo}
                      onChange={(e) => setFilterDateTo(e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="temperature-chart p-4 h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.35 0 0)" />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(value) => format(new Date(value), 'dd/MM HH:mm')}
                    stroke="oklch(0.7 0 0)"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="oklch(0.7 0 0)"
                    fontSize={12}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sensor1"
                    stroke="oklch(0.7 0.15 200)" 
                    strokeWidth={2}
                    name="Sensor 1"
                    connectNulls={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sensor2"
                    stroke="oklch(0.6 0.118 184.704)" 
                    strokeWidth={2}
                    name="Sensor 2"
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsHistoryOpen(false)}>
              Fechar
            </Button>
            <Button onClick={generatePDF} className="gap-2">
              <Download size={16} />
              Exportar CSV
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App