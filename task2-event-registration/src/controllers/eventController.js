const eventService = require("../services/eventService");

async function getAllEvents(req, res, next) {
  try {
    const events = await eventService.getAllEvents();
    res.json(events);
  } catch (err) {
    next(err);
  }
}

async function getEventById(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "invalid event id" });
    }

    const event = await eventService.getEventById(id);

    if (!event) {
      return res.status(404).json({ error: "event not found" });
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllEvents, getEventById };
