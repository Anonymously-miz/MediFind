function success(res, data, status = 200) {
  return res.status(status).json({ status: 'success', data });
}

function fail(res, status, message) {
  return res.status(status).json({ status: 'error', message });
}

module.exports = { success, fail };