/**
 * Centralized Express error handler.
 * Ensures consistent JSON error shape across the API.
 */
export function errorHandler (err, _req, res, _next) {
  const status = err?.status ?? 500
  // Erreur imprévue (sans status) : le détail reste dans les logs du serveur
  if (!err?.status) console.error(err)
  const message = (err?.status && err.message) || 'Internal Server Error'
  res.status(status).json({ error: true, message })
}
