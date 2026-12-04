import useGardens from '../hooks/useGardens.js'
import GardenForm from '../components/GardenForm.jsx'
import GardenRow from '../components/GardenRow.jsx'

function GardensPage () {
  const { gardens, loading, error, createGarden, updateGarden, deleteGarden } = useGardens()

  return (
    <>
      <h1>Mes jardins</h1>
      <GardenForm onSubmit={createGarden} />
      {error && <p className='error'>{error}</p>}
      {loading && <p>Chargement...</p>}
      {!loading && !error && gardens.length === 0 && <p>Aucun jardin pour le moment.</p>}
      <ul className='list'>
        {gardens.map(garden => (
          <GardenRow key={garden.id} garden={garden} onUpdate={updateGarden} onDelete={deleteGarden} />
        ))}
      </ul>
    </>
  )
}

export default GardensPage
