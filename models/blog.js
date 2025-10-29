module.exports = (sequelize, type) => {
    return sequelize.define('blog', {
        id: {
            type: type.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        text: type.STRING
    },{
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
}