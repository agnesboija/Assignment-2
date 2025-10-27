
// Här sparas adressen till den server (API) där datan för måltiderna finns.
// Genom att göra ett anrop till adressen får man tillbaka JSON-data (text) med en lista av måltider.
const apiUrl = "https://www.themealdb.com/api/json/v1/1/search.php?s=";


// En asynkron funktion används för att hämta data från API:t.
// Då det kan ta tid att hämta datan från internet vill man vänta tills svaret kommer innan koden går vidare.
// "async" gör att man kan använda "await" inuti funktionen för att pausa koden tills resultatet har kommit.
async function fetchMeals() {
  try {
    // Här skickas en HTTP-förfrågan till API:t att få hämta data från servern på internet.
    // "fetch(apiUrl)" startar själva hämtningen, men eftersom det tar lite tid använder man "await"
    // När svaret kommer sparas det i variabeln "response".
    const response = await fetch(apiUrl);

    // Här läggs en extra kontroll till för att se om hämtningen lyckades.
    // "response.ok" är true om statuskoden är mellan 200–299 (t.ex. 200 = OK).
    // Om det inte är true betyder det att något gick fel (t.ex. 404, 500, osv.)
    if (!response.ok) {
      // här kastas (throw) ett fel som gör att koden hoppar direkt till "catch" nedanför.
      throw new Error(`Fel vid hämtning: ${response.status} ${response.statusText}`);
    }

    // När svaret kommit tillbaka från API:t ligger det som "text" (JSON-format).
    // Då omvandlas svaret till ett JavaScript-objekt med hjälp av response.json().
    // Även det tar lite tid, så "await" används igen för att vänta tills omvandlingen är klar.
    const data = await response.json();

    // I objektet "data" finns en egenskap som heter "meals".
    // Den innehåller själva listan (en array) med alla måltider som ska arbetas med.
    const meals = data.meals;

    // Här skickas listan med måltider vidare till tre olika funktioner nedan.
    printFirst5MealsAlphabetically(meals);
    printMealsByCategory(meals, "Seafood");
    groupMealsByCategory(meals);

    // Här eturnerar man listan med måltiderna
    return meals;


    // Om något går fel fångas felet här i "catch" och skrivs ut i konsolen.
  } catch (error) {
    console.error("Ett fel uppstod vid hämtning av måltider:", error.message);
  }
}


// Funktion 1: Skriv ut de 5 första måltiderna i alfabetisk ordning
// Denna funktion tar emot hela listan med måltider och bearbetar den i tre steg:
// 1. Först plockas namnen ut (strMeal)
// 2. Sen sorteras dem i alfabetisk ordning
// 3. Till slut loggas de fem första måltiderna i konsolen
function printFirst5MealsAlphabetically(meals) {

  // .map() används för att skapa en ny lista som bara innehåller måltidsnamnen (och inte hela objekten)
  const mealNames = meals.map(meal => meal.strMeal);

  // .sort() ordnar namnen i alfabetisk ordning.
  // localeCompare() används för att sorteringen ska fungera även med specialtecken (ex. å, ä, ö)
  const sortedNames = mealNames.sort((a, b) => a.localeCompare(b));

  // .slice(0, 5) tar ut de fem första elementen från listan
  const firstFive = sortedNames.slice(0, 5);

  // Slutligen skrivs resultatet ut i konsolen.
  console.log("📌 Första 5 måltider i alfabetisk ordning:");
  console.log(firstFive);
}


// Funktion 2: Skriv ut alla måltider som tillhör en viss kategori
// Denna funktion filtrerar bort alla måltider som inte matchar den angivna kategorin
// Sedan skapas en enklare lista med bara namn och kategori som skrivs ut.
function printMealsByCategory(meals, category) {

  // .filter() används för att skapa en ny lista med de måltider som tillhör en viss kategori.
  // genom att använda .toLowerCase() spelar det ingen roll om det står ex. "Seafood" eller "seafood".
  const filteredMeals = meals.filter(meal =>
    meal.strCategory.toLowerCase() === category.toLowerCase()
  );

  // .map() används här för att omvandla varje måltidsobjekt till ett enklare objekt med bara namn och kategori.
  const simplified = filteredMeals.map(meal => ({
    name: meal.strMeal,
    category: meal.strCategory
  }));

  // Resultatet skrivs ut i konsolen för att se vilka måltider som tillhör kategorin
  console.log(`📌 Måltider i kategorin "${category}":`);
  console.log(simplified);
}


// Funktion 3:  Gruppera måltider per kategori
// Den här funktionen använder .reduce() för att skapa ett objekt där varje kategori blir en egen nyckel
// Under varje kategori sparas en lista (array) med de måltider som hör dit
// Sedan skriver funktionen ut hur många måltider som finns i varje kategori

function groupMealsByCategory(meals) {
  // .reduce() går igenom hela listan med måltider och bygger upp ett objekt.
  const groupedMeals = meals.reduce((acc, meal) => {
    // Hämtar kategorinamnet för just den här måltiden.
    const category = meal.strCategory;


    // En lista för kategorierna
    if (!acc[category]) {
      acc[category] = [];
    }

    // Sedan läggs måltiden in i rätt kategori.
    acc[category].push(meal);

    //ackumulatorn (acc) returneras alltid efter varje varv
    return acc;

  }, {});

  console.log("📌 Antal måltider per kategori:");

  // Object.entries() gör om vårt objekt till en lista av [kategori, lista].
  // varje kategori loopas igenom och räknas ut hur många måltider den innehåller.
  for (const [category, list] of Object.entries(groupedMeals)) {
    console.log(`- ${category}: ${list.length} måltider`);
  }

  // Om man vill att resultatet ska användas längre fram kan man returnera det.
  return groupedMeals;
}

// Här anropas vår asynkrona funktion som startar hela processen.
// Den hämtar datan från API:t och skickar den vidare till de tre funktionerna ovan.
fetchMeals();
