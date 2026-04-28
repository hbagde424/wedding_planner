const PDFDocument = require('pdfkit');

/**
 * Generate a payment invoice PDF
 * @param {object} data - Invoice data
 * @returns {Buffer} - PDF Buffer
 */
const generateInvoicePDF = (data) => {
  return new Promise((resolve, reject) => {
    const {
      invoiceNumber,
      date = new Date(),
      client = {},
      vendor = {},
      booking = {},
      items = [],
      subtotal,
      gst,
      platformFee,
      total,
      paymentStatus = 'paid',
    } = data;

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const buffers = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // ── Header ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 100).fill('#e11d48');
    doc.fillColor('#fff').fontSize(28).font('Helvetica-Bold').text('WedPerfect', 50, 30);
    doc.fontSize(10).font('Helvetica').text('Your Complete Wedding Planning Partner', 50, 65);
    doc.fillColor('#fff').fontSize(14).text('TAX INVOICE', 400, 30, { align: 'right', width: 150 });
    doc.fontSize(10).text(`#${invoiceNumber}`, 400, 52, { align: 'right', width: 150 });
    doc.fontSize(9).text(`Date: ${new Date(date).toLocaleDateString('en-IN')}`, 400, 70, { align: 'right', width: 150 });

    doc.fillColor('#333');

    // ── Client & Vendor Info ─────────────────────────────────────────────────
    doc.moveDown(5);
    const y = 130;
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#e11d48').text('BILL TO:', 50, y);
    doc.font('Helvetica').fillColor('#333').fontSize(10)
      .text(client.name || '—', 50, y + 16)
      .text(client.email || '', 50, y + 30)
      .text(client.phone || '', 50, y + 44);

    doc.font('Helvetica-Bold').fontSize(10).fillColor('#e11d48').text('SERVICE BY:', 300, y);
    doc.font('Helvetica').fillColor('#333').fontSize(10)
      .text(vendor.businessName || '—', 300, y + 16)
      .text(vendor.email || '', 300, y + 30)
      .text(vendor.phone || '', 300, y + 44);

    // ── Line Items Table ──────────────────────────────────────────────────────
    const tableTop = y + 85;
    doc.rect(50, tableTop, doc.page.width - 100, 24).fill('#7c3aed');
    doc.fillColor('#fff').fontSize(10).font('Helvetica-Bold')
      .text('Description', 60, tableTop + 7)
      .text('Qty', 330, tableTop + 7)
      .text('Rate', 380, tableTop + 7)
      .text('Amount', 450, tableTop + 7);

    doc.fillColor('#333').font('Helvetica');
    let rowY = tableTop + 34;

    const lineItems = items.length > 0 ? items : [
      { description: booking.serviceType || 'Wedding Service', qty: 1, rate: subtotal || total, amount: subtotal || total },
    ];

    lineItems.forEach((item, i) => {
      if (i % 2 === 0) doc.rect(50, rowY - 5, doc.page.width - 100, 22).fill('#fdf2f8');
      doc.fillColor('#333').fontSize(10)
        .text(item.description, 60, rowY)
        .text(String(item.qty || 1), 330, rowY)
        .text(`₹${Number(item.rate || 0).toLocaleString('en-IN')}`, 380, rowY)
        .text(`₹${Number(item.amount || 0).toLocaleString('en-IN')}`, 450, rowY);
      rowY += 24;
    });

    // ── Totals ────────────────────────────────────────────────────────────────
    rowY += 10;
    doc.moveTo(350, rowY).lineTo(doc.page.width - 50, rowY).strokeColor('#e0d0e8').stroke();
    rowY += 10;

    const drawTotal = (label, value, bold = false, color = '#333') => {
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10).fillColor(color)
        .text(label, 350, rowY)
        .text(`₹${Number(value || 0).toLocaleString('en-IN')}`, 450, rowY);
      rowY += 20;
    };

    if (subtotal) drawTotal('Subtotal:', subtotal);
    if (gst) drawTotal(`GST (18%):`, gst);
    if (platformFee) drawTotal('Platform Fee:', platformFee);
    doc.moveTo(350, rowY).lineTo(doc.page.width - 50, rowY).strokeColor('#e11d48').stroke();
    rowY += 8;
    drawTotal('TOTAL:', total, true, '#e11d48');

    // ── Payment Status Badge ──────────────────────────────────────────────────
    rowY += 10;
    const badgeColor = paymentStatus === 'paid' ? '#065f46' : '#92400e';
    const badgeBg = paymentStatus === 'paid' ? '#d1fae5' : '#fef3c7';
    doc.rect(50, rowY, 120, 26).fill(badgeBg).stroke(badgeColor);
    doc.fillColor(badgeColor).fontSize(12).font('Helvetica-Bold')
      .text(paymentStatus === 'paid' ? '✅ PAID' : '⏳ PENDING', 58, rowY + 7);

    // ── Footer ────────────────────────────────────────────────────────────────
    const footerY = doc.page.height - 80;
    doc.rect(0, footerY, doc.page.width, 80).fill('#f8f4f0');
    doc.fillColor('#999').fontSize(9).font('Helvetica')
      .text('Thank you for choosing WedPerfect! For queries, contact support@wedperfect.com', 50, footerY + 15, { align: 'center', width: doc.page.width - 100 })
      .text(`Generated on ${new Date().toLocaleString('en-IN')} · ${process.env.FRONTEND_URL || 'www.wedperfect.com'}`, 50, footerY + 35, { align: 'center', width: doc.page.width - 100 });

    doc.end();
  });
};

/**
 * Generate a guest list PDF for printing
 */
const generateGuestListPDF = (data) => {
  return new Promise((resolve, reject) => {
    const { weddingTitle, guests = [], generatedAt = new Date() } = data;
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const buffers = [];
    doc.on('data', (b) => buffers.push(b));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // Header
    doc.rect(0, 0, doc.page.width, 70).fill('#e11d48');
    doc.fillColor('#fff').fontSize(20).font('Helvetica-Bold').text(weddingTitle, 40, 18);
    doc.fontSize(10).font('Helvetica').text(`Guest List · Generated ${new Date(generatedAt).toLocaleDateString('en-IN')}`, 40, 44);
    doc.text(`Total Guests: ${guests.length}`, 400, 44, { align: 'right', width: 160 });

    // Table Headers
    const headerY = 90;
    doc.rect(40, headerY, doc.page.width - 80, 22).fill('#7c3aed');
    doc.fillColor('#fff').fontSize(9).font('Helvetica-Bold')
      .text('#', 48, headerY + 7)
      .text('Name', 68, headerY + 7)
      .text('Phone', 210, headerY + 7)
      .text('Side', 300, headerY + 7)
      .text('RSVP', 340, headerY + 7)
      .text('Meal', 400, headerY + 7)
      .text('Table', 460, headerY + 7);

    let rowY = headerY + 28;
    const rsvpColors = { confirmed: '#065f46', declined: '#991b1b', maybe: '#92400e', pending: '#555' };

    guests.forEach((g, i) => {
      if (rowY > doc.page.height - 80) { doc.addPage(); rowY = 50; }
      if (i % 2 === 0) doc.rect(40, rowY - 4, doc.page.width - 80, 20).fill('#fdf2f8');

      doc.fillColor('#333').fontSize(8).font('Helvetica')
        .text(String(i + 1), 48, rowY)
        .text(g.name || '', 68, rowY, { width: 135 })
        .text(g.phone || '—', 210, rowY, { width: 85 })
        .text(g.side || '—', 300, rowY)
        .fillColor(rsvpColors[g.rsvpStatus] || '#555')
        .text((g.rsvpStatus || 'pending').toUpperCase(), 340, rowY)
        .fillColor('#333')
        .text(g.mealPreference || '—', 400, rowY, { width: 55 })
        .text(g.tableNumber ? `T${g.tableNumber}` : '—', 460, rowY);

      rowY += 20;
    });

    doc.end();
  });
};

module.exports = { generateInvoicePDF, generateGuestListPDF };
