require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2; // 📌 IMPORT DE CLOUDINARY POUR ENREGISTRER DES IMAGES
const cors = require("cors");

// 🔺 Rajouter ici le chemin des routes que l'index doit aller chercher
const userRoutes = require("./routes/user");
const offerRoutes = require("./routes/offer");
const offersRoutes = require("./routes/offers");

const app = express();
app.use(cors());
app.use(express.json());

// 🔺 Connexion à la base de données
mongoose.connect(process.env.MONGODB_URI);

// 📌 CONNEXION AU COMPTE CLOUDINARY
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 🔺 Rajouter ici les routes que l'index doit utiliser
app.use(userRoutes);
app.use(offerRoutes);
app.use(offersRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Bienvenue, vous êtes bien connectés à mon serveur !! 🌞",
  });
});

app.all(/.*/, (req, res) => {
  res.status(404).json({ message: "This route does not exist" });
});

app.listen(process.env.PORT, () => {
  console.log("Server started 🌞");
});
