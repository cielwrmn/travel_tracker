import express from "express";
import bodyParser from "body-parser";
import {db} from "./db.js"; 

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

const colors = ['red', 'orange', 'yellow', 'green', 'blue', 'cyan', 'darkorchid', 'lightpink'];
const countryColors = {};


async function checkVisited(){
  const result = await db.query('SELECT country_code FROM visited_countries');
  
  const countries = [];
  const randomColor = [];

  result.rows.forEach(country => {

    countries.push(country.country_code);
    if (!countryColors[country.country_code]) {
      const random = Math.floor(Math.random() * colors.length);
     countryColors[country.country_code] = colors[random];
    }

    randomColor.push(countryColors[country.country_code]);

  });

  
  console.log(countries);
  console.log(randomColor);
  return {countries, randomColor};
}

app.get("/", async (req, res) => {
  try {
    const countries = await checkVisited();
    res.render("index.ejs", {
      countries: countries.countries, 
      total: countries.countries.length, 
      randomColor: countries.randomColor
    });
  } catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
    res.render('index.ejs', {error: "Country does not exist. Please try again."})
  }
});

app.post("/add", async (req, res) => {
  try {
    //get the country users input and find its code
    const addedCountry = req.body.country;
    console.log(addedCountry);
    const addedCode = await db.query("SELECT country_code FROM countries WHERE LOWER(country_name) LIKE '%' || $1 || '%'", 
      [addedCountry.toLowerCase()]);
    
    if (addedCode.rows.length !== 0){
      const code = addedCode.rows[0].country_code;
      console.log(code);
          
      try {
        //insert the code into the visited_countries table
        await db.query('INSERT INTO visited_countries (country_code) VALUES ($1)', [code]);
        res.redirect('/');
      } catch (err){
        console.log(err);
        const countries = await checkVisited();
        res.render("index.ejs", {
          countries: countries.countries, 
          total: countries.countries.length, 
          randomColor: countries.randomColor,
          error: "Country has been added, please try again."
        });
      }
    } else {
      const countries = await checkVisited(); 
      res.render("index.ejs", { 
        countries: countries.countries, 
        total: countries.countries.length, 
        randomColor: countries.randomColor,
        error: "Country name doesn't exist, please try again." 
      });
    }

  } catch (err) {
    console.log(err.message);
    res.status(500).send('Country name is not valid');
  }
});

app.delete('/delete', async (req, res) => {
  try {
    await db.query('DELETE FROM visited_countries');

    Object.keys(countryColors).forEach(key => {
      delete countryColors[key];
    });

    res.sendStatus(200);

  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
