import { locations } from './locations.js'
import { fleet, fleetGroups, includedRates } from './fleet.js'
import { countries } from './countries.js'

export { countries, includedRates }

export const quoteLocations = locations
export const quoteVehicleGroups = fleetGroups.map((group) => ({
  group,
  vehicles: fleet.filter((vehicle) => vehicle.group === group),
}))

export const quoteExtras = [
  { id: 'gps', label: 'GPS system' },
  { id: 'babySeat', label: 'Baby seat' },
  { id: 'boosterSeat', label: 'Booster seat' },
]

