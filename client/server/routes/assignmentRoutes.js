import express from "express";
import Assignment from "../models/Assignment.js";

const router = express.Router();

// GET: Display all assignments
router.get("/", async (req, res) => {
  try {
    const assignments = await Assignment.find().sort({ dueDate: 1 });
    res.status(200).json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add a new assignment
router.post("/", async (req, res) => {
  try {
    const { title, subject, dueDate, priority, status } = req.body;

    const newAssignment = new Assignment({
      title,
      subject,
      dueDate,
      priority,
      status
    });

    const savedAssignment = await newAssignment.save();
    res.status(201).json(savedAssignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT: Update an assignment
router.put("/:id", async (req, res) => {
  try {
    const updatedAssignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedAssignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json(updatedAssignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE: Delete an assignment
router.delete("/:id", async (req, res) => {
  try {
    const deletedAssignment = await Assignment.findByIdAndDelete(req.params.id);

    if (!deletedAssignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json({ message: "Assignment deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;