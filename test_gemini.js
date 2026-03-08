const fs = require('fs');
require("dotenv").config();

const apiKey = process.env.VITE_GEMINI_API_KEY;

async function listAllModels() {
    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await res.json();
        const names = data.models ? data.models.map(m => m.name) : data;
        fs.writeFileSync('models.json', JSON.stringify(names, null, 2));
        console.log("Wrote to models.json");
    } catch (err) {
        console.error(err);
    }
}

listAllModels();
