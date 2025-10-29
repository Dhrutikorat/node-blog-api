module.exports = (sequelize, type) => {
    return sequelize.define('user', {
        id: {
            type: type.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: type.STRING,
            allowNull: false,
            validate: {
                notNull: {
                    msg: 'Please enter your name'
                }
            },
            set(value) {
                if (value !== null)
                    this.setDataValue('name', value.charAt(0).toUpperCase() + value.slice(1));
            }
        },
        password: {
            type: type.STRING,
            allowNull: false,
            validate: {
                notNull: {
                    msg: "Please enter your password"
                },
                customValidator(value) {
                    if (value !== null && value.length <= 8) {
                        throw new Error("Password length must be at least 8 characters.");
                    }
                },
            },
        },
        email: {
            type: type.STRING,
            allowNull: false,
            unique: {
                args: true,
                msg: "This email already exists."
            },
            validate: {
                isEmail: {
                    msg: "Please enter valid email address."
                }
            }
        },
        is_admin: {
            type: type.BOOLEAN,
            defaultValue: 0
        },
    }, {
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        paranoid: true, // soft delete
        deletedAt: 'deleted_at'
    })
}