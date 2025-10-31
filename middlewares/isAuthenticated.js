const User = require("../models/User");

const isAuthenticated = async (req, res, next) => {
  try {
    // console.log(req.headers.authorization);
    if (!req.headers.authorization) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const token = req.headers.authorization.replace("Bearer ", "");
    // console.log("TOKEN", token);

    const user = await User.findOne({ token: token }).select("-hash -salt"); // 📌 ON PEUT FAIRE .select("-hash -salt") POUR RETIRER LES CLEFS QU'ON VEUT
    // console.log("USER", user);

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    req.userID = user;

    next();
    // res.status(200).json({ message: "Authorized" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports = isAuthenticated;
