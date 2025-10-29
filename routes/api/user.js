const express = require('express');
const router = express.Router();
const {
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
} = require('../../controllers/userController');

router.route('/').post(createUser).get(getAllUser)

router.route('/:id').get(getUserById).put(updateUser).delete(deleteUser)

router.route('/query/list/:id?').get(userList)
router.route('/user/restore/:id?').get(restoreUser)
router.route('/loading').get(loadingUser)
router.route('/user/one-to-one').get(oneToOneUser)
router.route('/user/one-to-many').get(oneToManyUser)


module.exports = router