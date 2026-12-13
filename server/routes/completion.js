const express = require('express');
const router = express.Router({ mergeParams: true });

// [CODE0] Task 1: Implement completion routes for active users
// - PUT /   (mounted at PUT /api/homework/:id/completion):
//   Verify homework :id exists (404 if not), upsert Completion { userId: req.user._id, homeworkId: id }, return 200 { completed: true }.
// - DELETE / (mounted at DELETE /api/homework/:id/completion):
//   Delete Completion { userId: req.user._id, homeworkId: id }, return 200 { completed: false }.

module.exports = router;
