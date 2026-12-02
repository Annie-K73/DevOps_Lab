import Garden from '../models/garden.model.js'
import Plant from '../models/plants.model.js'

export function myGardenIds (user) {
  return Garden.find({ ownerId: user._id }).distinct('_id')
}

export async function myPlantIds (user) {
  return Plant.find({ gardenId: { $in: await myGardenIds(user) } }).distinct('id')
}
