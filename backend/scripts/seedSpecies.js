// Importe data/waterwise-plants.csv dans la collection Species.
//   npm run seed:species            -> ajoute les plantes manquantes
//   npm run seed:species -- --reset -> vide la collection avant l'import
import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { parse } from 'csv-parse/sync'
import Species from '../src/models/species.model.js'
import { waterEveryDays } from '../src/utils/waterNeeds.js'

const csvPath = fileURLToPath(new URL('../data/waterwise-plants.csv', import.meta.url))
const reset = process.argv.includes('--reset')

function toSpecies (row) {
  const botanicalName = row['Botanical Name']
  return {
    plantId: row['Plant ID'],
    code: row['Plant Code'],
    botanicalName,
    commonName: row['Common Name'] || botanicalName,
    plantType: row['Plant Type'],
    waterNeeds: row['Water Needs'],
    waterEveryDays: waterEveryDays(row['Water Needs']),
    lightNeeds: row['Light Needs'],
    climateZones: row['Climate Zones']
  }
}

async function main () {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set (check your .env file)')
  }

  const rows = parse(await readFile(csvPath, 'utf-8'), {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    trim: true
  })

  const species = rows
    .map(toSpecies)
    .filter(s => s.plantId && s.botanicalName)
  const skipped = rows.length - species.length

  await mongoose.connect(process.env.MONGO_URI)
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`)

  if (reset) {
    const { deletedCount } = await Species.deleteMany({})
    console.log(`--reset: ${deletedCount} species deleted`)
  }

  // $setOnInsert : une plante déjà en base n'est jamais écrasée
  const result = await Species.bulkWrite(
    species.map(s => ({
      updateOne: {
        filter: { plantId: s.plantId },
        update: { $setOnInsert: s },
        upsert: true
      }
    }))
  )

  // Complète la fréquence d'arrosage des plantes importées avant son ajout
  await Species.bulkWrite(
    species.filter(s => s.waterEveryDays).map(s => ({
      updateOne: {
        filter: { plantId: s.plantId, waterEveryDays: null },
        update: { $set: { waterEveryDays: s.waterEveryDays } }
      }
    }))
  )

  console.log(`${result.upsertedCount} species imported`)
  console.log(`${species.length - result.upsertedCount} already in the database`)
  console.log(`${skipped} empty rows skipped`)
  console.log(`Total in collection: ${await Species.countDocuments()}`)
}

main()
  .catch(err => {
    console.error('Import failed:', err.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
