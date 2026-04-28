const ExcelJS = require('exceljs');

/**
 * Style constants
 */
const HEADER_STYLE = {
  font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 },
  fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE11D48' } },
  alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
  border: { bottom: { style: 'medium', color: { argb: 'FF7C3AED' } } },
};

const ALT_ROW_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF0F5' } };

const applyHeaderStyle = (row) => {
  row.eachCell((cell) => { Object.assign(cell, HEADER_STYLE); cell.style = HEADER_STYLE; });
  row.height = 28;
};

// ─────────────────────────────────────────────────────────────────────────────
// Guest List Export
// ─────────────────────────────────────────────────────────────────────────────
const exportGuestsToExcel = async (guests, weddingTitle = 'Wedding') => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'WedPerfect';
  workbook.lastModifiedBy = 'WedPerfect';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Guest List', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true },
  });

  // Title row
  sheet.mergeCells('A1:L1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = `${weddingTitle} — Guest List`;
  titleCell.style = {
    font: { bold: true, size: 16, color: { argb: 'FFE11D48' } },
    alignment: { horizontal: 'center', vertical: 'middle' },
  };
  sheet.getRow(1).height = 36;

  sheet.mergeCells('A2:L2');
  sheet.getCell('A2').value = `Total Guests: ${guests.length} | Generated: ${new Date().toLocaleDateString('en-IN')}`;
  sheet.getCell('A2').style = { font: { italic: true, color: { argb: 'FF888888' }, size: 10 }, alignment: { horizontal: 'center' } };
  sheet.getRow(2).height = 20;

  // Headers
  const headers = ['#', 'Name', 'Email', 'Phone', 'Relation', 'Side', 'RSVP Status', 'Meal Preference', 'Dietary', 'Table No', 'Seat No', 'Plus Ones', 'Notes'];
  const widths = [5, 22, 28, 16, 18, 10, 15, 18, 20, 10, 10, 12, 25];

  const headerRow = sheet.addRow(headers);
  applyHeaderStyle(headerRow);
  headers.forEach((_, i) => { sheet.getColumn(i + 1).width = widths[i]; });

  // Data rows
  guests.forEach((g, i) => {
    const row = sheet.addRow([
      i + 1,
      g.name,
      g.email || '',
      g.phone || '',
      g.relation || g.relationship || '',
      g.side || '',
      (g.rsvpStatus || 'pending').toUpperCase(),
      g.mealPreference || '',
      Array.isArray(g.dietaryRestrictions) ? g.dietaryRestrictions.join(', ') : '',
      g.tableNumber || '',
      g.seatNumber || '',
      g.plusOnes || 0,
      g.notes || '',
    ]);

    if (i % 2 === 1) {
      row.eachCell((cell) => {
        cell.fill = ALT_ROW_FILL;
      });
    }

    // Color RSVP status
    const rsvpCell = row.getCell(7);
    const rsvpColors = { CONFIRMED: 'FF065F46', DECLINED: 'FF991B1B', MAYBE: 'FF92400E', PENDING: 'FF555555' };
    rsvpCell.font = { bold: true, color: { argb: rsvpColors[rsvpCell.value] || 'FF333333' } };

    row.height = 20;
  });

  // Summary sheet
  const summary = workbook.addWorksheet('RSVP Summary');
  summary.addRow(['RSVP Summary']).getCell(1).style = { font: { bold: true, size: 14, color: { argb: 'FFE11D48' } } };
  summary.addRow([]);

  const counts = guests.reduce((acc, g) => { acc[g.rsvpStatus || 'pending'] = (acc[g.rsvpStatus || 'pending'] || 0) + 1; return acc; }, {});
  summary.addRow(['Status', 'Count', 'Percentage']).eachCell((c) => { c.style = { font: { bold: true, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C3AED' } } }; });

  Object.entries(counts).forEach(([status, count]) => {
    summary.addRow([status.toUpperCase(), count, `${Math.round((count / guests.length) * 100)}%`]);
  });
  summary.addRow(['TOTAL', guests.length, '100%']).eachCell((c) => { c.style = { font: { bold: true } }; });
  summary.columns = [{ width: 20 }, { width: 12 }, { width: 15 }];

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

// ─────────────────────────────────────────────────────────────────────────────
// Expense Report Export
// ─────────────────────────────────────────────────────────────────────────────
const exportExpensesToExcel = async (expenses, weddingTitle = 'Wedding', budget = 0) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'WedPerfect';

  const sheet = workbook.addWorksheet('Expenses');

  sheet.mergeCells('A1:H1');
  sheet.getCell('A1').value = `${weddingTitle} — Budget & Expense Report`;
  sheet.getCell('A1').style = { font: { bold: true, size: 16, color: { argb: 'FFE11D48' } }, alignment: { horizontal: 'center', vertical: 'middle' } };
  sheet.getRow(1).height = 36;

  // Budget summary
  const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  sheet.mergeCells('A2:D2');
  sheet.getCell('A2').value = `Total Budget: ₹${budget.toLocaleString('en-IN')}`;
  sheet.mergeCells('E2:H2');
  sheet.getCell('E2').value = `Total Spent: ₹${totalSpent.toLocaleString('en-IN')} (${budget ? Math.round((totalSpent / budget) * 100) : 0}%)`;
  sheet.getCell('E2').style = { font: { bold: true, color: { argb: totalSpent > budget ? 'FF991B1B' : 'FF065F46' } } };

  const headers = ['#', 'Description', 'Category', 'Amount (₹)', 'Paid Status', 'Vendor', 'Date', 'Notes'];
  const widths = [5, 30, 20, 15, 15, 20, 16, 25];
  const headerRow = sheet.addRow(headers);
  applyHeaderStyle(headerRow);
  headers.forEach((_, i) => { sheet.getColumn(i + 1).width = widths[i]; });

  expenses.forEach((e, i) => {
    const row = sheet.addRow([
      i + 1,
      e.description,
      e.category,
      e.amount,
      e.isPaid ? 'PAID' : e.isPartialPayment ? 'PARTIAL' : 'UNPAID',
      e.vendor || '',
      e.createdAt ? new Date(e.createdAt).toLocaleDateString('en-IN') : '',
      e.notes || '',
    ]);

    if (i % 2 === 1) row.eachCell((c) => { c.fill = ALT_ROW_FILL; });

    // Amount formatting
    row.getCell(4).numFmt = '₹#,##0.00';
    row.getCell(4).font = { bold: true };

    // Paid status color
    const paidCell = row.getCell(5);
    const paidColors = { PAID: 'FF065F46', PARTIAL: 'FF92400E', UNPAID: 'FF991B1B' };
    paidCell.font = { bold: true, color: { argb: paidColors[paidCell.value] || 'FF333333' } };
    row.height = 20;
  });

  // Totals row
  const totalRow = sheet.addRow(['', 'TOTAL', '', totalSpent, '', '', '', '']);
  totalRow.getCell(2).font = { bold: true };
  totalRow.getCell(4).font = { bold: true, color: { argb: 'FFE11D48' } };
  totalRow.getCell(4).numFmt = '₹#,##0.00';

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

// ─────────────────────────────────────────────────────────────────────────────
// Booking Report Export (Admin)
// ─────────────────────────────────────────────────────────────────────────────
const exportBookingsToExcel = async (bookings) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Bookings');

  const headers = ['#', 'Booking ID', 'Client', 'Vendor', 'Service', 'Event Date', 'Total Amount', 'Advance Paid', 'Status', 'Created'];
  const widths = [5, 18, 22, 25, 18, 16, 16, 16, 14, 16];

  sheet.addRow([`WedPerfect — Booking Report · ${new Date().toLocaleDateString('en-IN')}`]).getCell(1).style = {
    font: { bold: true, size: 14, color: { argb: 'FFE11D48' } },
  };
  sheet.getRow(1).height = 30;

  const headerRow = sheet.addRow(headers);
  applyHeaderStyle(headerRow);
  headers.forEach((_, i) => { sheet.getColumn(i + 1).width = widths[i]; });

  bookings.forEach((b, i) => {
    const row = sheet.addRow([
      i + 1,
      String(b._id || '').slice(-8).toUpperCase(),
      b.clientId?.name || b.clientName || '—',
      b.vendorId?.businessName || b.vendorName || '—',
      b.serviceType || '—',
      b.eventDate ? new Date(b.eventDate).toLocaleDateString('en-IN') : '—',
      b.totalAmount || 0,
      b.advanceAmount || 0,
      (b.status || '').toUpperCase(),
      b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN') : '—',
    ]);

    if (i % 2 === 1) row.eachCell((c) => { c.fill = ALT_ROW_FILL; });
    row.getCell(7).numFmt = '₹#,##0';
    row.getCell(8).numFmt = '₹#,##0';

    const statusColors = { CONFIRMED: 'FF065F46', PENDING: 'FF92400E', CANCELLED: 'FF991B1B', COMPLETED: 'FF1d4ed8', REJECTED: 'FF6b7280' };
    const statusCell = row.getCell(9);
    statusCell.font = { bold: true, color: { argb: statusColors[statusCell.value] || 'FF333333' } };
    row.height = 20;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

module.exports = { exportGuestsToExcel, exportExpensesToExcel, exportBookingsToExcel };
