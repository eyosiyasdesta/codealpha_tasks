const registrationService = require("../services/registrationService");

async function createRegistration(req, res, next) {
  try {
    const { event_id, name, email } = req.body;

    if (!event_id || !name?.trim() || !email?.trim()) {
      return res.status(400).json({
        error: "missing required fields",
      });
    }

    const eventId = Number(event_id);

    if (!Number.isInteger(eventId) || eventId < 1) {
      return res.status(400).json({
        error: "invalid event id",
      });
    }

    const result = await registrationService.createRegistration(
      eventId,
      name,
      email,
    );

    res.status(201).json({
      message: "registration successful",
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

async function getUserRegistrations(req, res, next) {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({ error: "invalid user id" });
    }

    const registrations =
      await registrationService.getUserRegistrations(userId);

    res.json(registrations);
  } catch (err) {
    next(err);
  }
}

async function deleteRegistration(req, res, next) {
  try {
    const registrationId = Number(req.params.registrationId);

    if (!Number.isInteger(registrationId) || registrationId < 1) {
      return res.status(400).json({
        error: "invalid registration id",
      });
    }

    await registrationService.deleteRegistration(registrationId);

    res.json({ message: "registration deleted successfully" });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createRegistration,
  getUserRegistrations,
  deleteRegistration,
};
