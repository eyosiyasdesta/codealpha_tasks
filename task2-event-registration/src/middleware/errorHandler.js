function errorHandler(err, req, res, next) {
  console.error(err);

  res.status(err.status || 500).json({
    error: err.status ? err.message : "something went wrong",
  });
}

module.exports = errorHandler;
