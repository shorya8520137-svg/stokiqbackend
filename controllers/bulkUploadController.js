const db = require('../db/connection');

/**
 * =========================
 * BULK UPLOAD (NO PROGRESS)
 * =========================
 */
exports.bulkUpload = async (req, res) => {
    const rows = req.body?.rows;

    if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'rows array is required'
        });
    }

    const success = [];
    const failed = [];

    try {
        await new Promise((resolve, reject) => {
            db.beginTransaction(err => err ? reject(err) : resolve());
        });

        for (let i = 0; i < rows.length; i++) {
            const {
                barcode,
                product_name,
                variant = null,
                warehouse,
                qty,
                unit_cost = 0
            } = rows[i];

            if (!barcode || !warehouse || qty === null || isNaN(qty)) {
                failed.push({ row: i + 1, reason: 'Invalid data', data: rows[i] });
                continue;
            }

            const reference = `BULK_UPLOAD_${barcode}_${Date.now()}`;

            try {
                // 1️⃣ LEDGER ENTRY (ALWAYS)
                const ledgerId = await new Promise((resolve, reject) => {
                    db.query(
                        `INSERT INTO inventory_ledger_base
                        (event_time, movement_type, barcode, product_name, location_code, qty, direction, reference)
                        VALUES (NOW(),'BULK_UPLOAD',?,?,?,?, 'IN', ?)`,
                        [barcode, product_name, warehouse, qty, reference],
                        (err, result) => err ? reject(err) : resolve(result.insertId)
                    );
                });

                // 2️⃣ CHECK EXISTING STOCK
                const existingBatch = await new Promise((resolve, reject) => {
                    db.query(
                        `SELECT id FROM stock_batches
                         WHERE barcode = ? AND warehouse = ? AND status = 'active'
                         LIMIT 1`,
                        [barcode, warehouse],
                        (err, rows) => err ? reject(err) : resolve(rows[0])
                    );
                });

                if (existingBatch) {
                    // 3️⃣ UPDATE STOCK
                    await new Promise((resolve, reject) => {
                        db.query(
                            `UPDATE stock_batches
                             SET qty_available = qty_available + ?,
                                 qty_initial = qty_initial + ?
                             WHERE id = ?`,
                            [qty, qty, existingBatch.id],
                            err => err ? reject(err) : resolve()
                        );
                    });
                } else {
                    // 4️⃣ INSERT OPENING STOCK
                    await new Promise((resolve, reject) => {
                        db.query(
                            `INSERT INTO stock_batches
                             (product_name, barcode, variant, warehouse, source_type, source_ref_id,
                              qty_initial, qty_available, unit_cost, status)
                             VALUES (?, ?, ?, ?, 'OPENING', ?, ?, ?, ?, 'active')`,
                            [product_name, barcode, variant, warehouse, ledgerId, qty, qty, unit_cost],
                            err => err ? reject(err) : resolve()
                        );
                    });
                }

                success.push({ row: i + 1, barcode, warehouse, qty });

            } catch (e) {
                failed.push({ row: i + 1, reason: e.message, data: rows[i] });
            }
        }

        await new Promise((resolve, reject) => {
            db.commit(err => err ? reject(err) : resolve());
        });

        res.json({
            success: true,
            inserted: success.length,
            failed: failed.length,
            successRows: success,
            failedRows: failed
        });

    } catch (error) {
        await new Promise(resolve => db.rollback(() => resolve()));
        res.status(500).json({ success: false, message: error.message });
    }
};


/**
 * ==================================
 * BULK UPLOAD WITH PROGRESS (SSE)
 * ==================================
 */
exports.bulkUploadWithProgress = async (req, res) => {
    const rows = req.body?.rows;

    if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ success: false, message: 'rows array is required' });
    }

    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
    });

    const success = [];
    const failed = [];
    const totalRows = rows.length;

    res.write(`data: ${JSON.stringify({ type: 'start', total: totalRows })}\n\n`);

    try {
        await new Promise((resolve, reject) => {
            db.beginTransaction(err => err ? reject(err) : resolve());
        });

        for (let i = 0; i < rows.length; i++) {
            const {
                barcode,
                product_name,
                variant = null,
                warehouse,
                qty,
                unit_cost = 0
            } = rows[i];

            res.write(`data: ${JSON.stringify({
                type: 'progress',
                current: i + 1,
                total: totalRows,
                percentage: Math.round(((i + 1) / totalRows) * 100),
                barcode,
                product_name
            })}\n\n`);

            if (!barcode || !warehouse || qty === null || isNaN(qty)) {
                failed.push({ row: i + 1, reason: 'Invalid data' });
                continue;
            }

            const reference = `BULK_UPLOAD_${barcode}_${Date.now()}`;

            try {
                // LEDGER
                const ledgerId = await new Promise((resolve, reject) => {
                    db.query(
                        `INSERT INTO inventory_ledger_base
                        (event_time, movement_type, barcode, product_name, location_code, qty, direction, reference)
                        VALUES (NOW(),'BULK_UPLOAD',?,?,?,?, 'IN', ?)`,
                        [barcode, product_name, warehouse, qty, reference],
                        (err, result) => err ? reject(err) : resolve(result.insertId)
                    );
                });

                // CHECK STOCK
                const batch = await new Promise((resolve, reject) => {
                    db.query(
                        `SELECT id FROM stock_batches
                         WHERE barcode=? AND warehouse=? AND status='active'
                         LIMIT 1`,
                        [barcode, warehouse],
                        (err, rows) => err ? reject(err) : resolve(rows[0])
                    );
                });

                if (batch) {
                    await new Promise((resolve, reject) => {
                        db.query(
                            `UPDATE stock_batches
                             SET qty_available = qty_available + ?,
                                 qty_initial = qty_initial + ?
                             WHERE id=?`,
                            [qty, qty, batch.id],
                            err => err ? reject(err) : resolve()
                        );
                    });
                } else {
                    await new Promise((resolve, reject) => {
                        db.query(
                            `INSERT INTO stock_batches
                             (product_name, barcode, variant, warehouse, source_type, source_ref_id,
                              qty_initial, qty_available, unit_cost, status)
                             VALUES (?, ?, ?, ?, 'OPENING', ?, ?, ?, ?, 'active')`,
                            [product_name, barcode, variant, warehouse, ledgerId, qty, qty, unit_cost],
                            err => err ? reject(err) : resolve()
                        );
                    });
                }

                success.push({ row: i + 1, barcode, warehouse, qty });

            } catch (e) {
                failed.push({ row: i + 1, reason: e.message });
            }
        }

        await new Promise((resolve, reject) => {
            db.commit(err => err ? reject(err) : resolve());
        });

        res.write(`data: ${JSON.stringify({
            type: 'complete',
            inserted: success.length,
            failed: failed.length
        })}\n\n`);

    } catch (error) {
        await new Promise(resolve => db.rollback(() => resolve()));
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
    }

    res.end();
};


/**
 * ======================
 * SUPPORTING ENDPOINTS
 * ======================
 */
exports.getWarehouses = async (req, res) => {
    db.query(
        'SELECT w_id, warehouse_code, Warehouse_name FROM dispatch_warehouse ORDER BY Warehouse_name',
        (err, results) => {
            if (err) return res.status(500).json({ success: false, message: err.message });
            res.json({ success: true, warehouses: results });
        }
    );
};

exports.getBulkUploadHistory = async (req, res) => {
    db.query(
        `SELECT reference, COUNT(*) total_items, SUM(qty) total_qty,
                MIN(event_time) upload_time, location_code warehouse
         FROM inventory_ledger_base
         WHERE movement_type='BULK_UPLOAD'
         GROUP BY reference, location_code
         ORDER BY upload_time DESC
         LIMIT 50`,
        (err, results) => {
            if (err) return res.status(500).json({ success: false, message: err.message });
            res.json({ success: true, history: results });
        }
    );
};