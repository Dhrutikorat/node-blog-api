const { Op } = require('sequelize');
const { User, Contact } = require('../models');
const bcrypt = require('bcrypt');

const createUser = async (req, res) => {
    const data = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashPassword = (data.password !== '' && data.password.length >= 8) ? await bcrypt.hash(data.password, salt) : '';

    User.create({
        name: data.name,
        email: data.email,
        password: hashPassword
    }, { fields: ['name', 'email', 'password'] })
        .then(user => res.json({ response: "User added successfully", data: user }))
        .catch(err => {
            console.log(err)
            if (err.name === 'SequelizeValidationError') {
                const errors = err.errors

                const errorList = errors.map(e => {
                    let obj = {}
                    obj[e.path] = e.message
                    return obj;
                })

                return res.status(400).json({
                    success: false,
                    response: errorList
                })
            }

            if (err.name === 'SequelizeUniqueConstraintError') {
                const errors = err.errors

                const errorList = errors.map(e => {
                    let obj = {}
                    obj[e.path] = e.message
                    return obj;
                })

                return res.status(400).json({
                    success: false,
                    response: errorList
                })
            }
        });
}

const getAllUser = async (req, res) => {
    const { search, sort, page, pageSize } = req.query;
    const paramQuerySQL = {};
    let limit;
    let offset;

    //searching 
    if (search !== '' && typeof search !== 'undefined') {
        paramQuerySQL.where = {
            name: {
                [Op.like]: `%${search}%`,
            },
        };
    }

    //sorting
    if (sort !== '' && typeof sort !== 'undefined') {
        let query;
        if (sort.charAt(0) !== '-') {
            query = [[sort, 'ASC']];
        } else {
            query = [[sort.replace('-', ''), 'DESC']];
        }
        paramQuerySQL.order = query;
    } else {
        paramQuerySQL.order = [['created_at', 'ASC']];
    }

    //pagination
    if (page !== '' && typeof page !== 'undefined') {
        if (pageSize !== '' && typeof pageSize !== 'undefined') {
            limit = parseInt(pageSize, 10);
            paramQuerySQL.limit = limit;
        }

        const offset = (page - 1) * limit;
        paramQuerySQL.offset = offset;
    } else {
        limit = 10;
        offset = 0;
        paramQuerySQL.limit = limit;
        paramQuerySQL.offset = offset;
    }

    //count the total number of records
    const totalCount = await User.count();

    User.findAll(paramQuerySQL)
        .then(users =>
            res.json({
                response: "User list found successfully",
                page: page,
                pageSize: pageSize,
                totalCount: totalCount,
                users: users
            }))
        .catch(err => console.log('getAllUser ', err))
}

const getUserById = async (req, res) => {
    User.findByPk(req.params.id)
        .then((user) => {
            if (user !== null) {
                res.json({ response: "User found successfully", data: user })
            } else {
                res.json({ response: "User not found" })
            }
        })
        .catch(err => console.error('getUserById ', err))
}

const updateUser = async (req, res) => {
    User.update(req.body, { where: { id: req.params.id } })
        .then(() => { return User.findOne({ where: { id: req.params.id } }) })
        .then(user => res.json({ response: "User updated successfully", data: user }))
        .catch(error => console.log(error))
}

const deleteUser = async (req, res) => {
    User.destroy({ where: { id: req.params.id } })
        .then(() => res.json({ response: "User deleted successfully" }))
}

/**************************** Other APIs ******************************************/
const userList = async (req, res) => {
    // it fetch only deleted_at = null value 
    // User.findAll({}) 

    if (req.params.id === undefined) {
        var data = await User.findAll({
            order: [
                ['id', 'DESC']
            ],
            group: 'name',
            paranoid: false // This will also retrieve soft-deleted records
        })
    } else {
        var data = await User.findByPk(req.params.id) // this will not give soft deleted value 
    }

    res.json({ response: 'User list found successfully', data: data });
}

const restoreUser = async (req, res) => {
    // Restore all rows and set deleted_at = null
    if (req.params.id === undefined) {
        User.restore()
            .then(() => User.findAll())
            .then(user => res.json({ data: user }));
    } else {
        // Restore row by id and set deleted_at = null
        User.restore({ where: { id: req.params.id } })
            .then(() => User.findOne({ where: { id: req.params.id } }))
            .then(user => res.json({ data: user }));
    }
}

const oneToOneUser = async (req, res) => {
    // create user with contact details..............

    // const salt = await bcrypt.genSalt(10);
    // const hashPassword = await bcrypt.hash("12345678", salt);

    // User.create({
    //     name: "sita",
    //     email: "sita@gmail.com",
    //     password: hashPassword
    // },{ fields: ['name', 'email', 'password'] })
    //     .then(user => Contact.create({
    //         permanent_address: 'ABC street, XYZ country',
    //         mobile_number: '9834234556',
    //         userId: user.id
    //     }))
    //     .then(user => res.json({ response: "User & contact details added successfully", data: user }))
    //     .catch(err => {
    //         res.json(err)
    //     })

    // fetch that user
    User.findByPk(1)
        // .then(
        //     user => Contact.create({
        //         permanent_address: 'XXX street, WWW country',
        //         mobile_number: '7858485878',
        //         userId: user.id
        //     })
        // )
        .then(user => User.findOne({
            where: {
                id: user.id
            },
            attributes: ["id", "name", "email"],
            include: [
                { model: Contact, as: "contactDetails", attributes: ["id", "permanent_address", "mobile_number"] }
            ]
        }))
        .then(user => res.json({ data: user }))
}

const oneToManyUser = async (req, res) => {
    // create user
    // Contact.create(
    //     {
    //         permanent_address: "WWW street, AA city",
    //         mobile_number: "8959895989", userId: 1
    //     }).then(contact => res.json({ data: contact }));

    const data1 = await User.findOne({
        where: {
            id: 1
        },
        attributes: ['name'],
        include: [
            {
                model: Contact,
                as: "contactDetails",
                attributes: ['mobile_number']
            }
        ]
    });

    const data2 = await Contact.findAll({
        attributes: ["permanent_address"],
        include: [{
            model: User,
            as: "userDetails",
            attributes: ["name"]
        }]
    })

    //fetch that user with contacts
    return res.json({ result1: data1, result2: data2 });
}

const loadingUser = async (req, res) => {

}

module.exports = {
    createUser,
    getAllUser,
    getUserById,
    updateUser,
    deleteUser,
    userList,
    oneToOneUser,
    oneToManyUser,
    restoreUser,
    loadingUser,
}