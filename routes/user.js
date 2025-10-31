const express = require("express");
const uid2 = require("uid2");
const SHA256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");

const User = require("../models/User"); // on importe le modèle de User
const { enc } = require("crypto-js");
const router = express.Router();

// 🐛 ROUTE SIGN UP 🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛
router.post("/user/signup", async (req, res) => {
  try {
    //   console.log(req.body); // renvoie ce qu'il y a dans le body de la requête
    // 🔺 si le username n'est PAS renseigné ou le pwd ou l'email
    const username = req.body.username;
    if (!username || !req.body.email || !req.body.password) {
      return res
        .status(401)
        .json({ message: "Missing parameters (username, password or email)" });
    }

    // 🔺 si l'email renseigné existe déjà
    const emailAlreadyTaken = await User.findOne({ email: req.body.email });
    if (emailAlreadyTaken) {
      return res
        .status(409)
        .json({ message: "Email already used to create an account." });
    }

    // 🌱 creation du salt
    const salt = uid2(16);
    //   console.log(salt); // renvoie 8o4bl0KVW2oa0f4I
    const passwordSalt = req.body.password + salt;
    //   console.log(passwordSalt); // renvoie azertyBDOM0B_vU2E2k6of

    // 🌱 creation du hash
    const hash = SHA256(passwordSalt).toString(encBase64);
    //   console.log(hash); // renvoie 8LCFnEZ7Opla4feXjTAOFhCoM21ZmA1yArj6UqpljWs=

    // 🌱 creation du token
    const token = uid2(64);

    const newUser = new User({
      email: req.body.email,
      account: {
        username: req.body.username,
        // avatar: Object,
      },
      newsletter: req.body.newsletter,
      token: token,
      hash: hash,
      salt: salt,
    });

    await newUser.save();

    res.status(201).json({
      _id: newUser["_id"], // newUser._id fonctionne aussi
      token: newUser.token,
      account: newUser.account,
    });
  } catch (error) {
    res.status(500).json({ message: error.message }); // pour afficher dans la requête le message de l'erreur. Si on met error tout seul, un json d'une erreur renvoie rien.
  }
});

// 🐛 ROUTE LOG IN 🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛🐛
router.post("/user/login", async (req, res) => {
  try {
    const findUser = await User.findOne({ email: req.body.email });
    if (!findUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    // console.log(findUser);
    const hashVerification = SHA256(req.body.password + findUser.salt).toString(
      encBase64
    );

    if (hashVerification !== findUser.hash) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    return res.status(200).json({
      _id: findUser["_id"],
      token: findUser.token,
      account: findUser.account,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 🚀 on exporte la route 🚀
module.exports = router;
