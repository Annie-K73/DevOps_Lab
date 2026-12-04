import { Link, useParams } from 'react-router-dom'
import usePlants from '../hooks/usePlants.js'
import PlantForm from '../components/PlantForm.jsx'
import PlantRow from '../components/PlantRow.jsx'

// One garden and its plants
function GardenPage () {
  const { gardenId } = useParams()
  const { garden, plants, loading, error, addPlant, toggleArchive, deletePlant } = usePlants(gardenId)

  if (loading) return <p>Chargement...</p>

  return (
    <>
      <p><Link to='/gardens'>← Mes jardins</Link></p>
      {error && <p className='error'>{error}</p>}
      {garden && (
        <>
          <h1>{garden.name}</h1>
          <h2>Ajouter une plante</h2>
          <PlantForm onSubmit={addPlant} />
          <h2>Mes plantes</h2>
          {plants.length === 0 && <p>Aucune plante dans ce jardin.</p>}
          <ul className='list'>
            {plants.map(plant => (
              <PlantRow key={plant.id} plant={plant} onToggleArchive={toggleArchive} onDelete={deletePlant} />
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export default GardenPage
