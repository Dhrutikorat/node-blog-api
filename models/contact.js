module.exports = (sequelize, type) => {
    return sequelize.define('contact', {
        id: {
            type: type.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        // user_id: type.INTEGER,
        permanent_address: {
            type: type.STRING,
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Please enter your permanent address'
                }
            }
        },
        mobile_number: {
            type: type.DECIMAL,
            allowNull: false,
            validate: {
                notNull: {
                    msg: "Please enter your mobile number"
                },
                customValidator(value) {
                    if (value !== null && value.length !== 10) {
                        throw new Error("Please enter valid mobile number");
                    }
                },
            },
        }
    }, {
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
}