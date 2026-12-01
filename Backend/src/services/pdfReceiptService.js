import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUNDLED_LOGO_PATH = path.resolve(__dirname, '../assets/logo_full.png');
const FRONTEND_LOGO_PATH = path.resolve(__dirname, '../../../frontend/src/assets/logo_full.png');

function getLogoBuffer() {
  try {
    if (fs.existsSync(BUNDLED_LOGO_PATH)) {
      return fs.readFileSync(BUNDLED_LOGO_PATH);
    }
    if (fs.existsSync(FRONTEND_LOGO_PATH)) {
      return fs.readFileSync(FRONTEND_LOGO_PATH);
    }
  } catch {
    // fallback to typographic wordmark
  }
  return null;
}

function drawCheckmark(doc, x, y, size = 5, color = '#5A6952') {
  doc
    .save()
    .lineWidth(1.2)
    .strokeColor(color)
    .lineCap('round')
    .lineJoin('round')
    .moveTo(x, y + size * 0.55)
    .lineTo(x + size * 0.38, y + size * 0.92)
    .lineTo(x + size, y + size * 0.12)
    .stroke()
    .restore();
}

function drawStudioSeal(doc, cx, cy, radius = 28) {
  doc.save();
  doc.circle(cx, cy, radius).lineWidth(1.2).strokeColor('#C8A253').stroke();
  doc.circle(cx, cy, radius - 4).lineWidth(0.6).dash(2, { space: 2 }).strokeColor('#7A8B71').stroke();
  doc.undash();

  doc
    .font('Helvetica-Bold')
    .fontSize(6)
    .fillColor('#232D21')
    .text('VERIFIED', cx - 24, cy - 11, { width: 48, align: 'center' });
  doc
    .font('Helvetica-Bold')
    .fontSize(7)
    .fillColor('#C8A253')
    .text('SANCTUARY', cx - 26, cy - 2, { width: 52, align: 'center' });
  doc
    .font('Helvetica')
    .fontSize(5.5)
    .fillColor('#5A6952')
    .text('PASS SEAL', cx - 24, cy + 8, { width: 48, align: 'center' });
  doc.restore();
}

/**
 * Generates an official A4 PDF Studio Entry Pass & Payment Receipt as a Buffer
 * for class & experience registrations.
 */
export function generateBookingReceiptPdfBuffer(booking = {}) {
  return new Promise((resolve, reject) => {
    try {
      const {
        bookingRef = 'SWL-BOOKING',
        paystackRef = 'pstk_verified',
        studentName = 'Valued Guest',
        email = 'client@stretchwithlorie.com',
        phone = 'Not provided',
        className = 'Yoga Experience',
        classDate = 'Scheduled Session',
        classTime = '60 mins',
        locationType = 'Studio Sanctuary',
        clientAddress = '',
        instructor = 'Lorie',
        amount = 0,
        paymentMethod = 'Paystack (Mobile Money)',
        healthNotes = 'None reported'
      } = booking;

      const doc = new PDFDocument({
        size: 'A4',
        margin: 0,
        info: {
          Title: `Stretch with Lorie Receipt & Entry Pass - ${bookingRef}`,
          Author: 'stretchwithlorie Sanctuary'
        }
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageWidth = 595.28;
      const margin = 28;
      const cardX = margin;
      const cardY = 22;
      const cardW = pageWidth - margin * 2;
      const cardH = 794;
      const logoBuf = getLogoBuffer();

      // 1. Top Studio Accent Bars
      doc.rect(0, 0, pageWidth, 5).fill('#232D21');
      doc.rect(0, 5, pageWidth, 2).fill('#C8A253');

      // 2. Outer Sanctuary Frame
      doc.roundedRect(cardX, cardY, cardW, cardH, 8).fillAndStroke('#FAF8F5', '#C8A253');
      doc.lineWidth(0.6).roundedRect(cardX + 3.5, cardY + 3.5, cardW - 7, cardH - 7, 6).stroke('#E6E1D8');

      // 3. Deep Botanical Header Banner
      const headerY = cardY + 4;
      const headerH = 78;
      doc.rect(cardX + 4, headerY, cardW - 8, headerH).fill('#232D21');
      doc.rect(cardX + 4, headerY + headerH - 2, cardW - 8, 2).fill('#C8A253');

      // Logo Badge
      const logoX = cardX + 14;
      const logoY = headerY + 11;
      doc.lineWidth(0.8).roundedRect(logoX, logoY, 114, 56, 5).fillAndStroke('#FFFFFF', '#C8A253');
      if (logoBuf) {
        try {
          doc.image(logoBuf, logoX + 6, logoY + 5, { fit: [102, 46], align: 'center', valign: 'center' });
        } catch {
          doc.font('Helvetica-Bold').fontSize(11).fillColor('#232D21').text('stretchwithlorie', logoX + 10, logoY + 20);
        }
      } else {
        doc.font('Helvetica-Bold').fontSize(11).fillColor('#232D21').text('stretchwithlorie', logoX + 10, logoY + 18);
        doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#7A8B71').text('YOGA & FITNESS', logoX + 14, logoY + 33);
      }

      const headerTextX = cardX + 138;
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#C8A253').text('OFFICIAL STUDIO ENTRY PASS & PAYMENT RECEIPT', headerTextX, headerY + 16);
      doc.font('Helvetica-Bold').fontSize(16).fillColor('#FFFFFF').text('stretchwithlorie Sanctuary', headerTextX, headerY + 30);
      doc.font('Helvetica').fontSize(8).fillColor('#EDE8E1').text('Movement, Mindfulness & Rejuvenation  •  East Legon, Accra, Ghana', headerTextX, headerY + 50);
      doc.font('Helvetica').fontSize(7.5).fillColor('#C8A253').text(`WhatsApp: ${process.env.STUDIO_WHATSAPP || '+233 24 123 4567'}  •  Web: stretchwithlorie.com`, headerTextX, headerY + 63);

      // 4. Booking Reference & Payment Verification Bar
      const refBarY = headerY + headerH + 10;
      const refBarH = 52;
      doc.lineWidth(0.6).roundedRect(cardX + 12, refBarY, cardW - 24, refBarH, 5).fillAndStroke('#FFFFFF', '#E6E1D8');

      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#7A8B71').text('BOOKING REFERENCE', cardX + 22, refBarY + 9);
      doc.font('Helvetica-Bold').fontSize(15).fillColor('#2B2E31').text(bookingRef, cardX + 22, refBarY + 19);
      if (paystackRef) {
        doc.font('Helvetica').fontSize(7.5).fillColor('#0288D1').text(`Payment Ref: ${paystackRef}`, cardX + 22, refBarY + 37);
      }

      const badgeW = 165;
      const badgeX = cardX + cardW - 22 - badgeW;
      doc.lineWidth(0.6).roundedRect(badgeX, refBarY + 7, badgeW, 18, 8).fillAndStroke('#E6F8FD', '#B6EEFC');
      drawCheckmark(doc, badgeX + 9, refBarY + 11.5, 5, '#0288D1');
      doc
        .font('Helvetica-Bold')
        .fontSize(7.5)
        .fillColor('#0288D1')
        .text(`CONFIRMED PAID • GHS ${Number(amount || 0).toFixed(2)}`, badgeX + 18, refBarY + 12, {
          width: badgeW - 22,
          align: 'center'
        });

      const issuedStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      doc.font('Helvetica').fontSize(7.5).fillColor('#5C6260').text(`Method: ${paymentMethod}`, cardX + 240, refBarY + 29, { width: cardW - 262, align: 'right' });
      doc.text(`Issued: ${issuedStr}`, cardX + 240, refBarY + 40, { width: cardW - 262, align: 'right' });

      // 5. Gold Perforation Line
      const perfY = refBarY + refBarH + 9;
      doc.save().lineWidth(0.7).dash(4, { space: 4 }).strokeColor('#C8A253').moveTo(cardX + 16, perfY).lineTo(cardX + cardW - 16, perfY).stroke().restore();

      // 6. Reserved Yoga Experience Ticket Body
      const sessionY = perfY + 9;
      const sessionH = 156;
      doc.lineWidth(0.6).roundedRect(cardX + 12, sessionY, cardW - 24, sessionH, 6).fillAndStroke('#FFFFFF', '#E6E1D8');

      const sessLeftX = cardX + 22;
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#C8A253').text('RESERVED YOGA EXPERIENCE', sessLeftX, sessionY + 13);
      doc.font('Helvetica-Bold').fontSize(13.5).fillColor('#2B2E31').text(className, sessLeftX, sessionY + 26, { width: 335 });

      const gridY1 = sessionY + 66;
      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#7A8B71').text('SCHEDULED DAY / DATE', sessLeftX, gridY1);
      doc.text('SESSION HOURS', sessLeftX + 172, gridY1);

      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#2B2E31').text(String(classDate || 'Scheduled Session'), sessLeftX, gridY1 + 11, { width: 162 });
      doc.text(String(classTime || '60 min').replace(/•/g, '-'), sessLeftX + 172, gridY1 + 11, { width: 162 });

      const gridY2 = gridY1 + 36;
      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#7A8B71').text('INSTRUCTOR', sessLeftX, gridY2);
      doc.text('LOCATION', sessLeftX + 172, gridY2);

      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#2B2E31').text(`${instructor} (Lead Yoga Specialist)`, sessLeftX, gridY2 + 11, { width: 162 });
      const fullLocation = clientAddress ? `${locationType} (${clientAddress})` : `${locationType} — East Legon, Accra`;
      doc.text(fullLocation, sessLeftX + 172, gridY2 + 11, { width: 162 });

      doc.font('Helvetica').fontSize(7.2).fillColor('#5C6260').text('Mat Reservation: Complimentary Manduka Pro mat, blocks & herbal tea ritual.', sessLeftX, sessionY + sessionH - 17);

      // Right Ticket Barcode Stub
      const stubW = 148;
      const stubX = cardX + cardW - 12 - stubW;
      doc.rect(stubX, sessionY + 1, stubW - 1, sessionH - 2).fill('#F7F4EF');
      doc.lineWidth(0.6).moveTo(stubX, sessionY).lineTo(stubX, sessionY + sessionH).stroke('#E6E1D8');

      const barPattern = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 1, 3, 2];
      let curBX = stubX + 20;
      barPattern.forEach((w, idx) => {
        if (idx % 2 === 0) {
          doc.rect(curBX, sessionY + 24, w, 36).fill('#2B2E31');
        }
        curBX += w + 1.1;
      });

      doc.font('Helvetica-Bold').fontSize(8).fillColor('#2B2E31').text(bookingRef, stubX, sessionY + 68, { width: stubW, align: 'center' });
      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#7A8B71').text('CONTACTLESS ENTRY PASS', stubX, sessionY + 82, { width: stubW, align: 'center' });
      doc.font('Helvetica').fontSize(6.5).fillColor('#5C6260').text('Present on arrival at sanctuary', stubX, sessionY + 93, { width: stubW, align: 'center' });

      doc.lineWidth(0.6).roundedRect(stubX + 14, sessionY + 112, stubW - 28, 22, 4).fillAndStroke('#E6F8FD', '#B6EEFC');
      doc.font('Helvetica-Bold').fontSize(7).fillColor('#0288D1').text('RESERVED MAT • ADMIT 1', stubX + 14, sessionY + 119.5, { width: stubW - 28, align: 'center' });

      // 7. Attendee Profile Card
      const attY = sessionY + sessionH + 9;
      const attH = 48;
      doc.lineWidth(0.6).roundedRect(cardX + 12, attY, cardW - 24, attH, 5).fillAndStroke('#FFFFFF', '#E6E1D8');

      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#7A8B71');
      doc.text('ATTENDEE / STUDENT', cardX + 22, attY + 10);
      doc.text('REGISTERED EMAIL', cardX + 200, attY + 10);
      doc.text('PHONE / WHATSAPP', cardX + 385, attY + 10);

      doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#2B2E31').text(studentName, cardX + 22, attY + 23, { width: 170 });
      doc.font('Helvetica').fontSize(8.5).fillColor('#2B2E31').text(email, cardX + 200, attY + 24, { width: 175 });
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#2B2E31').text(phone, cardX + 385, attY + 24, { width: 130 });

      // 8. Health Intake & Accommodations
      const healthY = attY + attH + 9;
      const healthH = 78;
      doc.lineWidth(0.6).roundedRect(cardX + 12, healthY, cardW - 24, healthH, 5).fillAndStroke('#F2F5F0', '#DCE4D9');
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#5A6952').text('INSTRUCTOR ACCOMMODATION & HEALTH INTAKE', cardX + 22, healthY + 11);

      const cleanNotes = String(healthNotes || 'None reported').replace(/•/g, '  |  ');
      doc.font('Helvetica').fontSize(7.5).fillColor('#323A30').text(cleanNotes, cardX + 22, healthY + 26, {
        width: cardW - 44,
        lineGap: 2
      });
      doc.font('Helvetica-Oblique').fontSize(6.5).fillColor('#7A8B71').text('Reviewed by Lorie prior to session for safe, personalized posture variations.', cardX + 22, healthY + healthH - 14);

      // 9. Sanctuary Etiquette
      const guideY = healthY + healthH + 9;
      const guideH = 86;
      doc.lineWidth(0.6).roundedRect(cardX + 12, guideY, cardW - 24, guideH, 5).fillAndStroke('#FFFFFF', '#E6E1D8');
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#7A8B71').text('STUDIO SANCTUARY AMENITIES & ARRIVAL ETIQUETTE', cardX + 22, guideY + 11);

      const colW = (cardW - 68) / 3;
      const c1 = cardX + 22;
      const c2 = c1 + colW + 12;
      const c3 = c2 + colW + 12;

      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#2B2E31').text('10–15 Min Early Arrival', c1, guideY + 26);
      doc.font('Helvetica').fontSize(6.8).fillColor('#5C6260').text('Arrive 10–15 mins early to settle onto your mat. Studio doors close promptly at session start.', c1, guideY + 38, { width: colW, lineGap: 1.5 });

      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#2B2E31').text('Props & Herbal Tea', c2, guideY + 26);
      doc.font('Helvetica').fontSize(6.8).fillColor('#5C6260').text('Manduka mats, cork blocks, bolsters and post-flow organic herbal tea are complimentary.', c2, guideY + 38, { width: colW, lineGap: 1.5 });

      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#2B2E31').text('24h Reschedule Policy', c3, guideY + 26);
      doc.font('Helvetica').fontSize(6.8).fillColor('#5C6260').text('Kindly notify us at least 24 hours ahead on WhatsApp if you need to reschedule your mat.', c3, guideY + 38, { width: colW, lineGap: 1.5 });

      // 10. Mandatory Client Confirmation
      const termsY = guideY + guideH + 9;
      const termsH = 66;
      doc.lineWidth(0.6).roundedRect(cardX + 12, termsY, cardW - 24, termsH, 5).fillAndStroke('#F7F4EF', '#E6E1D8');
      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#5C6260').text('MANDATORY CLIENT CONFIRMATION (CONFIRMED PRIOR TO PAYMENT):', cardX + 22, termsY + 9);

      const agreements = [
        'Disclosed relevant injuries or physical limitations prior to participating.',
        'Agreed to arrive 10 minutes before scheduled session start time.',
        'Accepted studio 24-hour cancellation and rescheduling policy.'
      ];
      let ay = termsY + 22;
      agreements.forEach((agr) => {
        drawCheckmark(doc, cardX + 22, ay, 4.5, '#5A6952');
        doc.font('Helvetica').fontSize(6.8).fillColor('#5A6952').text(agr, cardX + 32, ay, { width: cardW - 56 });
        ay += 13;
      });

      // 11. Official Seal & Footer
      const footerY = termsY + termsH + 9;
      const footerH = 84;
      doc.lineWidth(0.6).roundedRect(cardX + 12, footerY, cardW - 24, footerH, 5).fillAndStroke('#FFFFFF', '#E6E1D8');
      drawStudioSeal(doc, cardX + 52, footerY + 42, 28);

      const signX = cardX + 96;
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#232D21').text('stretchwithlorie Sanctuary', signX, footerY + 16);
      doc.font('Helvetica').fontSize(7.5).fillColor('#5C6260').text('Suite 4B, East Legon, Accra, Ghana  •  sanctuary@stretchwithlorie.com', signX, footerY + 30);
      doc.font('Helvetica-Bold').fontSize(7).fillColor('#C8A253').text('AUTHENTIC ELECTRONIC ENTRY PASS & RECEIPT • AUTHORIZED BY LORIE', signX, footerY + 45);
      doc.font('Helvetica').fontSize(6.5).fillColor('#7A8B71').text(`Digital Pass Ref: ${bookingRef}  •  Paystack Verified  •  Admit 1 Guest`, signX, footerY + 59);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Generates an official A4 PDF Receipt & Voucher for Monthly Flow Passes and Wellness Gift Cards.
 */
export function generateGiftPassReceiptPdfBuffer(giftCard = {}) {
  return new Promise((resolve, reject) => {
    try {
      const {
        id = 'SWL-ORDER',
        code = 'SWL-PASS',
        cardType = 'subscription',
        planName = 'Wellness Pass',
        totalClasses = 4,
        recipientName = 'Valued Member',
        buyerName = 'Valued Member',
        personalNote = '',
        amount = 200,
        paystackRef = 'pstk_verified'
      } = giftCard;

      const isSub = cardType === 'subscription';
      const doc = new PDFDocument({
        size: 'A4',
        margin: 0,
        info: {
          Title: `Stretch with Lorie ${isSub ? 'Membership Pass' : 'Gift Voucher'} Receipt - ${code}`,
          Author: 'stretchwithlorie Sanctuary'
        }
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageWidth = 595.28;
      const margin = 28;
      const cardX = margin;
      const cardY = 24;
      const cardW = pageWidth - margin * 2;
      const cardH = 782;
      const logoBuf = getLogoBuffer();

      // Top Accent Bars
      doc.rect(0, 0, pageWidth, 5).fill('#232D21');
      doc.rect(0, 5, pageWidth, 2).fill('#C8A253');

      // Outer Card
      doc.roundedRect(cardX, cardY, cardW, cardH, 8).fillAndStroke('#FAF8F5', '#C8A253');
      doc.lineWidth(0.6).roundedRect(cardX + 3.5, cardY + 3.5, cardW - 7, cardH - 7, 6).stroke('#E6E1D8');

      // Header Banner
      const headerY = cardY + 4;
      const headerH = 78;
      doc.rect(cardX + 4, headerY, cardW - 8, headerH).fill('#232D21');
      doc.rect(cardX + 4, headerY + headerH - 2, cardW - 8, 2).fill('#C8A253');

      const logoX = cardX + 14;
      const logoY = headerY + 11;
      doc.lineWidth(0.8).roundedRect(logoX, logoY, 114, 56, 5).fillAndStroke('#FFFFFF', '#C8A253');
      if (logoBuf) {
        try {
          doc.image(logoBuf, logoX + 6, logoY + 5, { fit: [102, 46] });
        } catch {
          doc.font('Helvetica-Bold').fontSize(11).fillColor('#232D21').text('stretchwithlorie', logoX + 10, logoY + 20);
        }
      } else {
        doc.font('Helvetica-Bold').fontSize(11).fillColor('#232D21').text('stretchwithlorie', logoX + 10, logoY + 20);
      }

      const headerTextX = cardX + 138;
      doc
        .font('Helvetica-Bold')
        .fontSize(7.5)
        .fillColor('#C8A253')
        .text(isSub ? 'OFFICIAL MONTHLY STUDIO MEMBERSHIP PASS & RECEIPT' : 'DIGITAL WELLNESS GIFT CARD & PAYMENT RECEIPT', headerTextX, headerY + 17);
      doc.font('Helvetica-Bold').fontSize(16).fillColor('#FFFFFF').text('stretchwithlorie Sanctuary', headerTextX, headerY + 32);
      doc.font('Helvetica').fontSize(8).fillColor('#EDE8E1').text('Movement, Mindfulness & Rejuvenation  •  East Legon, Accra, Ghana', headerTextX, headerY + 52);

      // Hero Voucher Box
      const heroY = headerY + headerH + 16;
      const heroH = 144;
      doc.lineWidth(0.8).roundedRect(cardX + 12, heroY, cardW - 24, heroH, 8).fillAndStroke('#FFFFFF', '#E6E1D8');

      doc.font('Helvetica-Bold').fontSize(8).fillColor('#C8A253').text(isSub ? 'STUDIO MEMBERSHIP KEYCARD' : 'MINDFUL WELLNESS GIFT VOUCHER', cardX + 24, heroY + 16);
      doc.font('Helvetica-Bold').fontSize(17).fillColor('#2B2E31').text(planName || (isSub ? 'Monthly Flow Pass' : 'Wellness Gift Card'), cardX + 24, heroY + 32, { width: 320 });
      doc.font('Helvetica-Bold').fontSize(17).fillColor('#A44A4A').text(`GHS ${Number(amount || 0).toFixed(2)}`, cardX + 340, heroY + 32, { width: cardW - 364, align: 'right' });

      const codeBoxY = heroY + 66;
      doc.lineWidth(0.8).roundedRect(cardX + 24, codeBoxY, cardW - 48, 54, 6).fillAndStroke('#F7F4EF', '#C8A253');
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#7A8B71').text('OFFICIAL REDEMPTION CODE:', cardX + 36, codeBoxY + 11);
      doc.font('Courier-Bold').fontSize(16).fillColor('#2B2E31').text(code, cardX + 36, codeBoxY + 26);
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#5C6260')
        .text(isSub ? `Valid for 3 Months • ${totalClasses} Studio Classes` : 'Valid for 3 Months • Studio Credit', cardX + 240, codeBoxY + 23, {
          width: cardW - 276,
          align: 'right'
        });

      // Beneficiary & Payment Details
      const detailY = heroY + heroH + 14;
      const detailH = 140;
      doc.lineWidth(0.6).roundedRect(cardX + 12, detailY, cardW - 24, detailH, 6).fillAndStroke('#FFFFFF', '#E6E1D8');
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#7A8B71').text('BENEFICIARY & VERIFIED RECEIPT DETAILS', cardX + 24, detailY + 15);

      const issuedStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      if (!isSub) {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#2B2E31').text(`Gifted To: ${recipientName}`, cardX + 24, detailY + 34);
        doc.text(`Purchased By: ${buyerName}`, cardX + 24, detailY + 50);
        doc.font('Helvetica').fontSize(8).fillColor('#5C6260').text(`Issued: ${issuedStr}  •  Paystack Ref: ${paystackRef || 'Verified'}`, cardX + 24, detailY + 68);
        if (personalNote) {
          doc.font('Helvetica-Oblique').fontSize(8.5).fillColor('#5A6952').text(`"${personalNote}"`, cardX + 24, detailY + 88, { width: cardW - 48 });
        }
      } else {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#2B2E31').text(`Member / Pass Holder: ${recipientName || buyerName}`, cardX + 24, detailY + 34);
        doc.font('Helvetica').fontSize(8.5).fillColor('#5C6260').text(`Status: Active Sanctuary Keycard  •  Issued: ${issuedStr}`, cardX + 24, detailY + 52);
        doc.text(`Paystack Ref: ${paystackRef || 'Verified'}  •  Includes Manduka Mat & Herbal Tea Ritual`, cardX + 24, detailY + 70);
      }

      // Mandatory Terms & Redemption Box
      const guideY = detailY + detailH + 14;
      const guideH = 148;
      doc.lineWidth(0.6).roundedRect(cardX + 12, guideY, cardW - 24, guideH, 6).fillAndStroke('#F2F5F0', '#DCE4D9');
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#5A6952').text('TERMS & CONDITIONS & REDEMPTION GUIDE (AGREED PRIOR TO PAYMENT)', cardX + 24, guideY + 16);

      const terms = [
        '1. Valid for 3 months from activation.',
        '2. Strictly non-transferable once assigned to beneficiary.',
        '3. Book in advance: Enter your redemption code at stretchwithlorie.com or via WhatsApp.',
        '4. No cash redemption or monetary exchange.',
        '5. Standard 24-hour studio rescheduling notice applies to reserved sessions.'
      ];
      let ty = guideY + 38;
      terms.forEach((line) => {
        drawCheckmark(doc, cardX + 24, ty, 4.5, '#5A6952');
        doc.font('Helvetica').fontSize(8).fillColor('#323A30').text(line, cardX + 35, ty, { width: cardW - 60 });
        ty += 20;
      });

      // Seal & Footer
      const footerY = guideY + guideH + 16;
      drawStudioSeal(doc, cardX + 54, footerY + 34, 28);
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#232D21').text('stretchwithlorie Sanctuary', cardX + 98, footerY + 12);
      doc.font('Helvetica').fontSize(7.5).fillColor('#5C6260').text('Suite 4B, East Legon, Accra, Ghana  •  sanctuary@stretchwithlorie.com', cardX + 98, footerY + 26);
      doc.font('Helvetica-Bold').fontSize(7).fillColor('#C8A253').text(`Order ID: ${id}  •  Code: ${code}  •  Confirmed Paid`, cardX + 98, footerY + 42);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
