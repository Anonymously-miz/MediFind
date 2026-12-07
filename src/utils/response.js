export function success(res, data, status = 200) {
  return res.status(status).json({ status: 'success', data });
}

export function fail(res, status, message) {
  return res.status(status).json({ status: 'error', message });
}