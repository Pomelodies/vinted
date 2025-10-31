// 📌 IMPORTS
const express = require("express");
const mongoose = require("mongoose");
const Offer = require("../models/Offer");
const User = require("../models/User");
const isAuthenticated = require("../middlewares/isAuthenticated"); // 📌 MIDDLEWARE A UTILISER DANS LES ROUTES OU SEULS LES UTILISATEURS AUTHENTIFIES SONT AUTORISES
const fileUpload = require("express-fileupload"); // 📌 PERMET DE RENDRE LISIBLE LES REQUETES ENVOYEES EN FORM DATA // ON L'UTILISE ENSUITE DANS LA ROUTE

const router = express.Router();

// 📌 FONCTION QUI TRANSFORME LE BUFFER D'UNE IMAGE VERS UNE STRING
const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

// 🐛 ROUTE PUBLISH (POSTER UNE ANNONCE) 🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛
router.post(
  "/offer/publish",
  isAuthenticated,
  fileUpload(),
  async (req, res) => {
    try {
      // console.log("TOKEN", req.token);
      // console.log("BODY", req.body); // 📌 CLEFS TEXTUELLES DU FORM DATA
      // console.log("FILES", req.files); // 📌 CLEFS FICHIERS / IMAGE DU FORM DATA
      // console.log("PICTURE INFO", req.files.picture);

      // 📌 TRANSFORME L'IMAGE DE BUFFER A STRING
      const fileString = convertToBase64(req.files.picture); // 🔺.PICTURE CAR DANS MON FORM DATA, LA CLEF DONNEEE AU FICHIER S'APPELLE PICTURE

      // 📌 REQUETE CLOUDINARY POUR HEBERGER L'IMAGE
      const cloudinaryResponse = await cloudinary.uploader.upload(fileString);
      //   console.log("REPONSE FROM CLOUDINARY", cloudinaryResponse); // 📌 RENVOIE TOUTES LES INFOS DE L'IMAGE VIA CLOUDINARY DONT LE SECURE_URL

      // 📌 NOUVELLE OFFRE // 🧡 ON PEUT PASSER PAR LE DESTRUCTURING (JS) POUR EVITER DE FAIRE DES REQ.BODY.CLEFS N FOIS
      const newOffer = new Offer({
        product_name: req.body.title,
        product_description: req.body.description,
        product_price: req.body.price,
        product_details: [
          { MARQUE: req.body.brand },
          { TAILLE: req.body.size },
          { ETAT: req.body.condition },
          { COULEUR: req.body.color },
          { EMPLACEMENT: req.body.city },
        ],
        product_image: cloudinaryResponse,
        owner: req.userID, // 🐛 autre solution : await User.findById(req.userID, "account  _id")
      });

      // 📌 ENREGISTRER L'OFFRE
      await newOffer.save();

      // 📌 REPONDRE AU CLIENT
      await newOffer.populate("owner", "account"); // 📌 POUR POPULER UNIQUEMENT LA CLEF ACCOUNT
      res.status(201).json(newOffer);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// 🐛 ROUTE OFFERS (RECUPERER UN TABLEAU AVEC L'ENSEMBLE DES ANNONCES + NB TOTAL D'ANNONCES AVEC FILTRES) 🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛
router.get("/offers", async (req, res) => {
  try {
    // console.log(req.query);
    const title = req.query.title;
    const priceMin = req.query.priceMin;
    const priceMax = req.query.priceMax;
    const sort = req.query.sort;
    const pageQuery = req.query.page;

    console.log("SORT", sort);

    //📌 CREATION D'UN OBJET POUR FILTRES DYNAMIQUES
    const filters = {};
    if (title) {
      filters.product_name = new RegExp(title, "i");
    }
    if (priceMin && priceMax) {
      filters.product_price = { $gte: priceMin, $lte: priceMax };
    } else if (priceMax) {
      filters.product_price = { $lte: priceMax };
    } else if (priceMin) {
      filters.product_price = { $gte: priceMin };
    }
    console.log("FILTERS", filters);

    // 📌 CONSTANTES POUR PAGINATION
    const page = pageQuery;
    const limit = 5;

    // 📌 TRI
    const lastSort = {};
    if (sort === "price-asc") {
      lastSort.product_price = "ascending";
    } else if (sort === "price-desc") {
      lastSort.product_price = "descending";
    }

    // 📌 RESULTAT DE LA RECHERCHE
    const resultOffers = await Offer.find(filters)
      .sort(lastSort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("owner", "account");
    // .countDocuments();

    //📌 REPONSE CLIENT
    res.json({ count: resultOffers.length, offers: resultOffers });
    // res.json("OK");
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 🐛 ROUTE OFFERS (RECUPERER LES DETAILS D'UNE ANNONCE EN FONCTION DE L'ID) 🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛
router.get("/offers/:id", async (req, res) => {
  try {
    // console.log(req.params.id); // 📌 renvoie l'ID d'un produit "6903374d2c8c368c092c33db"
    const offerId = req.params.id;
    const offer = await Offer.findById(offerId).populate("owner", "account");
    // console.log("OFFER", offer);

    // 📌 REPONSE CLIENT
    res.json(offer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 🚀 EXPORT DE LA ROUTE 🚀
module.exports = router;
