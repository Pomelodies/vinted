// 📌 IMPORTS
const express = require("express");
const mongoose = require("mongoose");
const Offer = require("../models/Offer");

const router = express.Router();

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
    let pageFin = 1;
    if (pageQuery) {
      pageFin = pageQuery;
    }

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
      .skip((pageFin - 1) * limit)
      .limit(limit)
      .populate("owner", "account");

    const count = await Offer.countDocuments(filters);

    //📌 REPONSE CLIENT
    res.json({ count: count, offers: resultOffers }); // 📌 resultOffers.length ne peut pas m'afficher tous les résultat car il y a la limite donc il faut rajouter un compteur avant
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
