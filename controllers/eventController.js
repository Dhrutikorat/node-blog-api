const { Event } = require('../models');

const getAllEvents = async (req, res) => {
    Event.findAll()
        .then(events =>
            res.json({
                response: "Events found successfully",
                events: events
            }))
        .catch(err => console.log('getAllEvents ', err))
}

module.exports = {
    getAllEvents
}