// Keep the two time ranges indexable. An OR over both sets scans paid history
// even when the scheduler only needs to know whether any work is due.
const candidates = `FROM (
	SELECT id, last_payment_scan_at, created_at, rowid AS scan_rowid
	FROM orders INDEXED BY orders_expiration_idx
	WHERE status IN ('pending','confirming','partially_paid') AND expires_at > ?
	UNION ALL
	SELECT id, last_payment_scan_at, created_at, rowid AS scan_rowid
	FROM orders INDEXED BY orders_paid_monitor_idx
	WHERE status IN ('paid','overpaid') AND paid_at >= ?
	AND EXISTS(SELECT 1 FROM order_payments op
		WHERE op.order_id = orders.id AND op.status IN ('detected','confirming'))
) o
CROSS JOIN order_payment_snapshots ops ON ops.order_id = o.id
LEFT JOIN payment_ingresses source
	ON source.network = ops.rail_code AND source.provider = 'alchemy'
	AND source.enabled = 1 AND source.mode = 'active'
WHERE o.last_payment_scan_at IS NULL OR o.last_payment_scan_at <= CASE
	WHEN source.id IS NOT NULL AND source.health_status = 'healthy' THEN ?
	ELSE ? END`;

export const paymentScanDueSql = `SELECT 1 ${candidates} LIMIT 1`;
export const paymentScanBatchSql = `SELECT o.id, ops.receiving_method_id ${candidates}
	ORDER BY o.last_payment_scan_at, o.created_at, o.scan_rowid LIMIT ?`;
