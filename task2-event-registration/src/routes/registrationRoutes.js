const express = require("express");
const router = express.Router();

const registrationController = require("../controllers/registrationController");

router.post("/", registrationController.createRegistration);
router.get("/:userId", registrationController.getUserRegistrations);
router.delete("/:registrationId", registrationController.deleteRegistration);

module.exports = router;
