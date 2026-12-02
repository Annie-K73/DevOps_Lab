import Garden from '../models/garden.model.js'
import Plant from '../models/plants.model.js'

export function getMe (req, res) {
  res.status(200).json(req.user)
}

export async function updateMe (req, res, next) {
  try {
    const { name, city, notifPrefs } = req.body ?? {}
    if (name !== undefined) req.user.name = name
    if (city !== undefined) req.user.city = city
    if (notifPrefs !== undefined) req.user.set('notifPrefs', notifPrefs, { merge: true })

    await req.user.save()
    res.status(200).json(req.user)
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message })
    }
    next(err)
  }
}

export async function exportMe (req, res, next) {
  try {
    const gardens = await Garden.find({ ownerId: req.user._id })
    const plants = await Plant.find({ gardenId: { $in: gardens.map(g => g._id) } })
    res.status(200).attachment('iggt-export.json').json({ user: req.user, gardens, plants })
  } catch (err) {
    next(err)
  }
}

export async function deleteMe (req, res, next) {
  try {
    const gardenIds = await Garden.find({ ownerId: req.user._id }).distinct('_id')
    await Plant.deleteMany({ gardenId: { $in: gardenIds } })
    await Garden.deleteMany({ ownerId: req.user._id })
    await req.user.deleteOne()
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
