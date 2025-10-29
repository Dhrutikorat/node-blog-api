const { Tag, Blog, User } = require("../models");

const createBlog = async (req, res) => {
    const body = req.body;

    // either find a tag with name or create a new one
    const tags = await Promise.all(body.tags.map(async (tag) => {
        const [foundTag, created] = await Tag.findOrCreate({
            where: { name: tag },
            defaults: { name: tag }
        });
        return foundTag;
    }));

    User.findByPk(body.userId)
        .then(() => Blog.create(body))
        .then(blog =>
            Promise.all(tags)
                .then(storedTags => blog.addTags(storedTags))
                .then(() => blog))
        .then(blog => Blog.findOne({ where: { id: blog.id }, include: [User, Tag] }))
        .then(blogWithAssociations => res.json(blogWithAssociations))
        .catch(err => res.status(400).json({ err: `User with id = [${body.userId}] doesn\'t exist.` }))
}

const getAllBlog = async (req, res) => {
    try {
        let query;
        if (req.params.userId) {
            query = Blog.findAll({
                include: [
                    { model: User, where: { id: req.params.userId }, attributes: ['id', 'name'] },
                    { model: Tag, attributes: ['id', 'name'] }
                ]
            })
        } else {
            query = Blog.findAll({ include: [Tag, User] })
        }

        return query.then(blogs => res.json(blogs));
    } catch (error) {
        console.error('getAllBlog ', error)
    }
}

const getBlogsByTag = async (req, res) => {
    Blog.findAll({
        include: [
            { model: Tag, where: { name: req.params.tag } }
        ]
    }).then(blogs => res.json(blogs))
}

const updateBlog = async (req, res) => {
    const blogId = req.params.id;
    const body = req.body;

    // check if blog existed....
    Blog.findByPk(blogId, { include: Tag, User })
        .then(blog => blog.update(body))
        .then(blog => {
            return blog.setTags([])
        }).then(() => {
            return Promise.all(body.tags.map(tagName => Tag.findOrCreate({ where: { name: tagName } })));
        })
        .then(updatedTags => {
            console.log('updatedTags');
            return Blog.findByPk(blogId)
                .then(blog => {
                    if (blog) {
                        const tagsToAdd = updatedTags.map(([tag]) => tag);
                        return blog.addTags(tagsToAdd);
                    }
                });
        })
        .then(() => {
            return Blog.findByPk(blogId, { include: [User, Tag] })
        })
        .then(blogWithAssociations => {
            res.json(blogWithAssociations)
        })
        .catch(err => res.status(400).json(err))
}

const deleteBlog = async (req, res) => {
    const blogId = req.params.id;
    Blog.findByPk(blogId, { include: Tag })
        .then(() => {
            return Blog.destroy({ where: { id: blogId } });
        })
        .then(() => {
            return Tag.findAll({
                include: [Blog],
                where: {
                    blogs: { id: blogId },
                }
            })
        })
        .then(unusedTags => {
            console.log('+++++++++++++')
            return Promise.all(unusedTags.map(tag => tag.destroy()));
        })
        .then(() => {
            return res.json({ response: 'Blog and related tags deleted successfully.'});
        })
        .catch(err => { return res.json(err) })
}

module.exports = { createBlog, getAllBlog, getBlogsByTag, updateBlog, deleteBlog }