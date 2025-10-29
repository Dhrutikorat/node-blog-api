const express = require('express');
const { createBlog, getAllBlog, getBlogsByTag, updateBlog, deleteBlog } = require('../../controllers/blogController');
const router = express.Router();

router.route('/:userId?').post(createBlog).get(getAllBlog)
router.route('/:id').put(updateBlog).delete(deleteBlog);
router.route('/:tag/tag').get(getBlogsByTag)

module.exports = router