import { useState } from "react"
import Thermometer from './Thermometer'

function toCelsius(value, unit) {
  const n = parseFloat(value) || 0
  if (unit === "fahrenheit") return (n - 32) * 5 / 9
  if (unit === "kelvin") return n - 273.15
  return n
}

function App() {
  const [value, setValue] = useState("")
  const [unit, setUnit] = useState("celsius")

  const celsius = toCelsius(value, unit)
  const fahrenheit = celsius * 9 / 5 + 32
  const kelvin = celsius + 273.15

  const units = ["celsius", "fahrenheit", "kelvin"]

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
      <h1 className="text-3xl font-bold mb-8 text-white">Temperature Converter</h1>
      <div className="bg-teal-100 rounded-2xl shadow-lg p-8 w-auto">
        <div className="flex gap-6 mb-6">

          {/* Cuadro del termómetro */}
          <div className="bg-teal-200 rounded-xl p-4 flex items-center justify-center">
            <Thermometer
              celsius={celsius}
              onSelect={(c) => { setUnit("celsius"); setValue(String(c)) }}
            />
          </div>

          {/* Cuadro de resultados */}
          <div className="bg-white rounded-xl p-4 flex-1 space-y-3">
            <p className="text-lg p-3">Celsius: <span className="font-bold">{celsius.toFixed(2)}°C</span></p>
            <p className="text-lg p-3">Fahrenheit: <span className="font-bold">{fahrenheit.toFixed(2)}°F</span></p>
            <p className="text-lg p-3">Kelvin: <span className="font-bold">{kelvin.toFixed(2)}K</span></p>
          </div>

        </div>

        {/* Unit selector buttons */}
        <div className="flex gap-2 mb-3">
          {units.map((u) => (
            <button
              key={u}
              onClick={() => { setUnit(u); setValue("") }}
              className={`flex-1 py-2 rounded-lg font-semibold capitalize transition-colors ${
                unit === u
                  ? "bg-teal-600 text-white"
                  : "bg-white text-teal-700 hover:bg-teal-50"
              }`}
            >
              {u.charAt(0).toUpperCase() + u.slice(1)}
            </button>
          ))}
        </div>

        {/* Input */}
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`Enter ${unit}`}
          className="w-full border rounded-lg p-3 text-xl"
        />
      </div>
    </div>
  )
}

export default App
