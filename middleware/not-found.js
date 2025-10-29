const notFound = (req, res) => res.status(404).json({ response: 'Route does not exist' })

module.exports = notFound
