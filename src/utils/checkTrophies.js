const Species = require("../api/models/Species")
const Trophy = require("../api/models/Trophy")


const checkTrophies = async ({ user }) => {

  //para comprobar los trofeos necesito: user.seenSpecies, existingCategories, totalSpecies, listTrophies, user.trophies

  //user.seenSpecies devuelve un array de ObjectIds. Necesitamos saber sus categorias y rarezas. Usamos filtro de MongoDB $in para conseguirlo
  const seenSpecies = await Species.find({ _id: { $in: user.seenSpecies } }) //$in permite filtrar solo las especies que estén en la lista de user.seenSpecies

  //cuantas especies hay en total en la BBDD
  const totalSpecies = await Species.countDocuments()

  //categorias de Species
  const existingCategories = Species.schema.path('category').enumValues

  //lista trofeos de la BBDD
  const listTrophies = await Trophy.find();

  //trofeos ya desbloqueados por el user.
  //user.trophies devuelve un array de ObjectIds. Recorro el array con un map para conseguir solo los ids
  const userTrophies = user.trophies.map((trophy) => trophy.toString())


  //guardaré en la variable newTrophies los trofeos nuevos que el user ha desbloqueado
  const newTrophies = []
  let unlocked = false;


  //recorremos todos los trofeos
  for (let i = 0; i < listTrophies.length; i++) {
    const trophy = {
      _id: listTrophies[i]._id.toString(),
      title: listTrophies[i].title,
      type: listTrophies[i].conditionType,
      value: listTrophies[i].conditionValue
    }

    //chequeo si el user tiene ya el trofeo. Si no lo tiene sigo
    if (!userTrophies.includes(trophy._id)) {

      //el user ha visto X especies
      if (trophy.type === 'count') {
        unlocked = seenSpecies.length >= Number(trophy.value)
      }

      //ha visto alguna especie de esta rareza
      if (trophy.type === 'rarity') {
        unlocked = seenSpecies.some((species) => species.rarity === trophy.value)
      }

      //ha visto alguna especie de esta categoría
      if (trophy.type === 'category') {
        unlocked = seenSpecies.some((species) => species.category === trophy.value)
      }


      //ha visto almenos 1 species por categoria
      if (trophy.type === "allCategories") {
        //recorro categorias y chequeo si seenSpecies las tiene todas
        let categoriesSeen = 0;

        for (let j = 0; j < existingCategories.length; j++) {
          const hasCategory = seenSpecies.some((species) => species.category === existingCategories[j])
          if (hasCategory) {
            categoriesSeen++;
          }
        }
        //si ha visto todas las categorias, gana el trofeo
        unlocked = categoriesSeen === existingCategories.length
      }

      //el user ha visto todas las especies
      if (trophy.type === 'allSpecies') {
        unlocked = seenSpecies.length === totalSpecies
      }

      if (unlocked) {
        newTrophies.push(trophy)
      }
    }

    //reinicio unlocked para el siguiente bucle
    unlocked = false;
  }

  //compruebo si el user tiene todos los trofeos
  const allTrophiesTrophy = listTrophies.find((trophy) => trophy.conditionType === 'allTrophies')
  if (allTrophiesTrophy) {
    const allOtherTrophiesCount = listTrophies.length - 1
    const userTrophiesCount = userTrophies.length + newTrophies.length

    //si no incluye ya el trofeo "allTrophies", seguimos
    if (!userTrophies.includes(allTrophiesTrophy._id.toString())) {
      //si el num de los trofeos del user coincide con el numero de los trofeos existentes, el user gana el trofeo "allTrophies"
      userTrophiesCount === allOtherTrophiesCount ? newTrophies.push(allTrophiesTrophy) : null;
    }
  }



  return newTrophies;



}

module.exports = { checkTrophies };