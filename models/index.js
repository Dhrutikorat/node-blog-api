const Sequelize = require('sequelize')
const UserModel = require('./user')
const BlogModel = require('./blog')
const TagModel = require('./tag')
const ContactModel = require('./contact');
const EventModel = require('./event');
const sequelize = require('../config/db');

const User = UserModel(sequelize, Sequelize)
// BlogTag will be our way of tracking relationship between Blog and Tag models
// each Blog can have multiple tags and each Tag can have multiple blogs
const BlogTag = sequelize.define('blog_tag', {}, { timestamps: false })
const Blog = BlogModel(sequelize, Sequelize)
const Tag = TagModel(sequelize, Sequelize)
const Contact = ContactModel(sequelize, Sequelize);
const Event = EventModel(sequelize, Sequelize);

Blog.belongsToMany(Tag, { through: BlogTag, unique: false })
Tag.belongsToMany(Blog, { through: BlogTag, unique: false })
Blog.belongsTo(User);

// User.hasOne(Contact);
User.hasMany(Contact, { foreignKey: "user_id", as: "contactDetails" })
Contact.belongsTo(User, { foreignKey: "user_id", as: "userDetails" });

sequelize
    .authenticate()
    // .sync({ force: false }) // sync({ force: true }) creates new tables according to the specified in the model.  You can see what Sequelize is doing through the log printed on the terminal.Sequelize adds “DROP TABLE” queries additionally as below. So each time .sync is called, the table is dropped if it already exists.
    .then(() => {
        console.log("Connection has been established successfully.");
    }).catch((error) => {
        console.log("Unable to connect the database", error);
    })

sequelize.sync({ force: false })

module.exports = {
    User,
    Blog,
    Tag,
    Contact,
    Event
}