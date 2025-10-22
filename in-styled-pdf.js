import { serve } from "https://deno.land/std@0.203.0/http/server.ts";
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib";
const PRIMARY_COLOR = rgb(0.04, 0.47, 0.73);
const LIGHT_GRAY = rgb(0.9, 0.9, 0.9);
const DARK_TEXT = rgb(0.1, 0.1, 0.1);
const LIGHT_TEXT = rgb(0.9, 0.9, 0.9);
const PAGE_WIDTH = 600;
const PAGE_HEIGHT = 800;
const PADDING = 50;
const BOTTOM_MARGIN = 100;
const drawRect = (page, x, y, width, height, color)=>{
  page.drawRectangle({
    x,
    y,
    width,
    height,
    color,
    borderWidth: 0
  });
};
function drawWrappedText(page, text, x, y, font, fontSize, maxWidth, lineHeight, color = DARK_TEXT) {
  const words = text.split(/\s+/);
  let line = "";
  const lines = [];
  for (const word of words){
    const testLine = line ? `${line} ${word}` : word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);
    if (testWidth > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = testLine;
  }
  if (line) lines.push(line);
  let currentY = y;
  for (const ln of lines){
    page.drawText(ln, {
      x,
      y: currentY,
      size: fontSize,
      font,
      color
    });
    currentY -= lineHeight;
  }
  return currentY;
}
serve(async (req)=>{
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: {
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
  try {
    const invoice = await req.json();
    // Defaults
    invoice.lineItems = Array.isArray(invoice.lineItems) ? invoice.lineItems : [];
    invoice.businessName ||= "Your Company";
    invoice.businessAddress ||= "123 Business St";
    invoice.businessPhone ||= "555-1234";
    invoice.clientName ||= "Client Name";
    invoice.clientAddress ||= "456 Client Ave";
    invoice.clientPhone ||= "555-5678";
    invoice.voucherNumber ||= "N/A";
    invoice.currency ||= "$";
    invoice.taxRate ||= 0;
    invoice.discount ||= 0;
    invoice.shipping ||= 0;
    invoice.notes ||= "";
    // Create PDF
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
    let page = pdfDoc.addPage([
      PAGE_WIDTH,
      PAGE_HEIGHT
    ]);
    const { width, height } = page.getSize();
    let y = height - 50;
    const TOTAL_WIDTH = width - 2 * PADDING;
    // --- Helper: Header ---
    const drawHeader = (page, y)=>{
      const HEADER_HEIGHT = 70;
      const headerY = y - HEADER_HEIGHT + 10;
      drawRect(page, 0, headerY, width, HEADER_HEIGHT, PRIMARY_COLOR);
      page.drawText("INVOICE", {
        x: PADDING,
        y: y - 40,
        size: 32,
        font: fontBold,
        color: LIGHT_TEXT
      });
      const invoiceDate = invoice.date || new Date().toLocaleDateString();
      page.drawText(`Invoice # ${invoice.voucherNumber}\nDate: ${invoiceDate}`, {
        x: width - PADDING - 150,
        y: y - 25,
        size: 10,
        font: fontOblique,
        color: LIGHT_TEXT,
        lineHeight: 15
      });
      return headerY - 20;
    };
    // --- Helper: New Page ---
    const addNewPage = ()=>{
      page = pdfDoc.addPage([
        PAGE_WIDTH,
        PAGE_HEIGHT
      ]);
      y = height - 50;
      // y = drawHeader(page, y);
      y -= 30;
    };
    y = drawHeader(page, y);
    // --- FROM / BILL TO ---
    const colGap = 20;
    const colWidth = (TOTAL_WIDTH - colGap) / 2;
    const col1X = PADDING;
    const col2X = PADDING + colWidth + colGap;
    let fromY = y;
    page.drawText("FROM:", {
      x: col1X,
      y: fromY,
      size: 14,
      font: fontBold,
      color: PRIMARY_COLOR
    });
    fromY -= 20;
    page.drawText(invoice.businessName, {
      x: col1X,
      y: fromY,
      size: 12,
      font: fontBold,
      color: DARK_TEXT
    });
    fromY -= 15;
    fromY = drawWrappedText(page, invoice.businessAddress, col1X, fromY, font, 10, colWidth - 10, 12);
    fromY -= 10;
    page.drawText(invoice.businessPhone, {
      x: col1X,
      y: fromY,
      size: 10,
      font,
      color: DARK_TEXT
    });
    let toY = y;
    page.drawText("BILL TO:", {
      x: col2X,
      y: toY,
      size: 14,
      font: fontBold,
      color: PRIMARY_COLOR
    });
    toY -= 20;
    page.drawText(invoice.clientName, {
      x: col2X,
      y: toY,
      size: 12,
      font: fontBold,
      color: DARK_TEXT
    });
    toY -= 15;
    toY = drawWrappedText(page, invoice.clientAddress, col2X, toY, font, 10, colWidth - 10, 12);
    toY -= 10;
    page.drawText(invoice.clientPhone, {
      x: col2X,
      y: toY,
      size: 10,
      font,
      color: DARK_TEXT
    });
    y = Math.min(fromY, toY) - 30;
    // --- TABLE ---
    const tableX = PADDING;
    const descColW = 300;
    const qtyColW = 50;
    const rateColW = 75;
    const amountColW = 75;
    const getColX = (i)=>{
      if (i === 0) return tableX;
      if (i === 1) return tableX + descColW;
      if (i === 2) return tableX + descColW + qtyColW;
      if (i === 3) return tableX + descColW + qtyColW + rateColW;
    };
    const drawTableHeader = ()=>{
      drawRect(page, tableX - 5, y - 18, TOTAL_WIDTH, 25, LIGHT_GRAY);
      const headerY = y - 8;
      [
        "Description",
        "Qty",
        "Rate",
        "Amount"
      ].forEach((label, i)=>{
        page.drawText(label, {
          x: getColX(i),
          y: headerY,
          size: 10,
          font: fontBold,
          color: DARK_TEXT
        });
      });
      y = headerY - 25;
    };
    drawTableHeader();
    let subtotal = 0;
    const ROW_HEIGHT = 20;
    for (const [i, item] of invoice.lineItems.entries()){
      if (y < BOTTOM_MARGIN + ROW_HEIGHT) {
        addNewPage();
        drawTableHeader();
      }
      const amount = (item.quantity || 0) * (item.rate || 0);
      subtotal += amount;
      if (i % 2) drawRect(page, tableX - 5, y - 12, TOTAL_WIDTH, 20, LIGHT_GRAY);
      page.drawText(item.description || "", {
        x: getColX(0),
        y: y - 5,
        size: 10,
        font,
        color: DARK_TEXT
      });
      page.drawText(String(item.quantity || 0), {
        x: getColX(1),
        y: y - 5,
        size: 10,
        font,
        color: DARK_TEXT
      });
      page.drawText(`${invoice.currency} ${item.rate?.toFixed(2)}`, {
        x: getColX(2),
        y: y - 5,
        size: 10,
        font,
        color: DARK_TEXT
      });
      page.drawText(`${invoice.currency} ${amount.toFixed(2)}`, {
        x: getColX(3),
        y: y - 5,
        size: 10,
        font,
        color: DARK_TEXT
      });
      y -= ROW_HEIGHT;
    }
    // --- NOTES ---
    if (invoice.notes) {
      if (y < BOTTOM_MARGIN + 60) {
        addNewPage();
      }
      page.drawText("Notes:", {
        x: PADDING,
        y: y - 10,
        size: 12,
        font: fontBold,
        color: PRIMARY_COLOR
      });
      const NOTES_INDENT = 15;
      y -= 15;
      y = drawWrappedText(page, invoice.notes, PADDING, y - NOTES_INDENT, font, 10, TOTAL_WIDTH - 20, 12);
      y -= 10;
    }
    // --- TOTALS ---
    if (y < BOTTOM_MARGIN + 80) {
      addNewPage();
    }
    const tax = subtotal * (invoice.taxRate / 100);
    const total = subtotal + tax - invoice.discount + invoice.shipping;
    const totalX = width - PADDING - 200;
    let totalY = y - 10;
    const drawTotalLine = (label, value, isTotal = false, isDiscount = false)=>{
      page.drawText(label, {
        x: totalX,
        y: totalY,
        size: isTotal ? 12 : 10,
        font: isTotal ? fontBold : font,
        color: DARK_TEXT
      });
      const valueText = `${isDiscount ? "-" : ""}${invoice.currency} ${Math.abs(value).toFixed(2)}`;
      page.drawText(valueText, {
        x: totalX + 160,
        y: totalY,
        size: isTotal ? 12 : 10,
        font: isTotal ? fontBold : font,
        color: DARK_TEXT
      });
      totalY -= isTotal ? 25 : 15;
    };
    drawTotalLine("Subtotal:", subtotal);
    if (invoice.taxRate > 0) drawTotalLine(`Tax (${invoice.taxRate}%):`, tax);
    if (invoice.discount > 0) drawTotalLine("Discount:", invoice.discount, false, true);
    if (invoice.shipping > 0) drawTotalLine("Shipping:", invoice.shipping);
    totalY -= 8;
    drawRect(page, totalX - 3, totalY - 10, 240, 25, PRIMARY_COLOR);
    totalY += 2;
    drawTotalLine("TOTAL:", total, true);
    // --- FOOTER ---
    const thankYouText = "Thank you for your business!";
    const tw = font.widthOfTextAtSize(thankYouText, 10);
    page.drawText(thankYouText, {
      x: width / 2 - tw / 2,
      y: 20,
      size: 10,
      font: fontOblique,
      color: PRIMARY_COLOR
    });
    const pdfBytes = await pdfDoc.save();
    return new Response(pdfBytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.voucherNumber}.pdf"`,
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    return new Response("Internal Server Error", {
      status: 500,
      headers: {
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
});
