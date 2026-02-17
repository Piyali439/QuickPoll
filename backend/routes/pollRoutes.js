const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { body, validationResult } = require("express-validator");

const Poll = require("../models/Poll");
const hashIp = require("../utils/hashIp");
const { voteLimiter, createLimiter } = require("../middleware/rateLimiter");

const router = express.Router();


// CREATE POLL
router.post(
  "/create",
  createLimiter,
  [
    body("question").notEmpty().trim(),
    body("options").isArray({ min: 2 })
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

      const { question, options, expiresInMinutes } = req.body;

      const cleanOptions = options.map((opt) => ({
        text: opt.trim()
      }));

      const poll = await Poll.create({
        question,
        options: cleanOptions,
        uniqueLink: uuidv4(),
        expiresAt: expiresInMinutes
          ? new Date(Date.now() + expiresInMinutes * 60000)
          : null
      });

      res.status(201).json({
        message: "Poll created successfully",
        link: `${process.env.CLIENT_URL}/poll/${poll.uniqueLink}`
      });
    } catch (err) {
      next(err);
    }
  }
);


// GET POLL
router.get("/:link", async (req, res, next) => {
  try {
    const poll = await Poll.findOne({ uniqueLink: req.params.link });

    if (!poll)
      return res.status(404).json({ message: "Poll not found" });

    if (poll.expiresAt && poll.expiresAt < new Date())
      return res.status(410).json({ message: "Poll expired" });

    res.json(poll);
  } catch (err) {
    next(err);
  }
});


// VOTE
router.post("/:link/vote", voteLimiter, async (req, res, next) => {
  try {
    const { optionIndex } = req.body;

    if (optionIndex === undefined)
      return res.status(400).json({ message: "Option index required" });

    const poll = await Poll.findOne({ uniqueLink: req.params.link });

    if (!poll)
      return res.status(404).json({ message: "Poll not found" });

    if (poll.expiresAt && poll.expiresAt < new Date())
      return res.status(410).json({ message: "Poll expired" });

    if (optionIndex < 0 || optionIndex >= poll.options.length)
      return res.status(400).json({ message: "Invalid option selected" });

    const hashedIp = hashIp(req.ip);

    if (poll.voters.includes(hashedIp))
      return res.status(403).json({ message: "You already voted" });

    poll.options[optionIndex].votes += 1;
    poll.voters.push(hashedIp);

    await poll.save();

    const io = req.app.get("io");
    io.to(poll.uniqueLink).emit("updateResults", poll.options);

    res.json({ message: "Vote recorded successfully" });

  } catch (err) {
    next(err);
  }
});

module.exports = router;
