const express = require('express');
const router = express.Router();

const Course = require('../models/Course');


// GET ALL
router.get('/', async (req, res) => {
  const courses = await Course.find();
  res.json(courses);
});


// ADD
router.post('/', async (req, res) => {
  const course = new Course(req.body);
  await course.save();

  res.json(course);
});


// UPDATE
router.put('/:id', async (req, res) => {
  const updated = await Course.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(updated);
});


// DELETE
router.delete('/:id', async (req, res) => {
  await Course.findByIdAndDelete(req.params.id);

  res.json({ message: 'Deleted' });
});

module.exports = router;