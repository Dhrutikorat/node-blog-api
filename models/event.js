module.exports = (sequelize, type) => {
    return sequelize.define('event', {
        id: {
            type: type.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        title: {
            type: type.STRING,
            allowNull: false,
        },
        description: {
            type: type.STRING,
            allowNull: false,
        },
        location: {
            type: type.STRING,
            allowNull: false,
        },
        date: {
            type: type.DATE,
            allowNull: false,
        },
        image: {
            type: type.STRING,
            allowNull: false,
        },
        is_featured: {
            type: type.BOOLEAN
        },
    }, {
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
}