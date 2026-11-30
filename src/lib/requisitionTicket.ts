/**
 * Utilitaire d'impression pour Bon de Commande & Prélèvement Pharmacie Clinique
 * Optimisé pour imprimante ticket thermique 80mm (Xprinter XP-80C, Epson TM-T20, etc.)
 * Haute netteté monochrome (100% noir pur sur blanc, zéro flou).
 */

export interface RequisitionTicketItem {
  medicineName: string;
  dosage?: string | null;
  form?: string | null;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
}

export interface RequisitionTicketData {
  clinic?: {
    name?: string | null;
    slogan?: string | null;
    address?: string | null;
    phone?: string | null;
    taxId?: string | null;
  };
  requisitionNumber: string;
  date: string | Date;
  department: string;
  requestedBy: string;
  reason: string;
  notes?: string | null;
  items: RequisitionTicketItem[];
  totalCost: number;
}

function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatTicketMoney(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(Number(amount))) return '0 Ar';
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  })
    .format(Number(amount))
    .replace(/[\u00A0\u202F]/g, ' ');
  return `${formatted} Ar`;
}

function formatTicketDateTime(date: string | Date | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '-';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export function generateRequisitionTicketHtml(data: RequisitionTicketData): string {
  const clinicName = data.clinic?.name || 'CLINIQUE BETESDA';
  const clinicSlogan = data.clinic?.slogan || 'Soins, Bienveillance & Gestion Intelligente';
  const clinicAddress = data.clinic?.address || 'Lot IVG 35 Rue Pasteur, Antananarivo';
  const clinicPhone = data.clinic?.phone || '+261 20 22 123 45';
  const dateStr = formatTicketDateTime(data.date);

  const itemsRows = data.items
    .map(
      (it, idx) => `
      <div class="item-row">
        <div class="item-header">
          <span class="item-num">${idx + 1}.</span>
          <span class="item-name">${escapeHtml(it.medicineName)}</span>
        </div>
        <div class="item-details">
          <span class="item-qty">${it.quantity} unité(s) ${it.unitPrice ? `&times; ${formatTicketMoney(it.unitPrice)}` : ''}</span>
          <span class="item-total">${it.totalPrice ? formatTicketMoney(it.totalPrice) : ''}</span>
        </div>
      </div>
    `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Bon de Commande - ${escapeHtml(data.requisitionNumber)}</title>
  <style>
    @page {
      size: 80mm auto;
      margin: 0;
    }
    *, *:before, *:after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      color: #000000 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      -webkit-font-smoothing: none;
      text-rendering: geometricPrecision;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: 'Arial', 'Helvetica Neue', 'Liberation Sans', sans-serif;
      font-size: 11px;
      line-height: 1.3;
      font-weight: 700;
      width: 80mm;
      max-width: 80mm;
    }
    .ticket-container {
      width: 72mm;
      max-width: 72mm;
      margin: 0 auto;
      padding: 2.5mm 1mm 10mm 1mm;
      background: #ffffff;
    }
    .header-center {
      text-align: center;
      margin-bottom: 2mm;
    }
    .clinic-title {
      font-size: 14px;
      font-weight: 900;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      line-height: 1.1;
      margin-bottom: 1mm;
    }
    .clinic-sub {
      font-size: 9px;
      font-weight: 700;
      line-height: 1.2;
    }
    .divider-solid {
      border-top: 1.5px solid #000000;
      margin: 2mm 0;
    }
    .divider-dashed {
      border-top: 1px dashed #000000;
      margin: 2mm 0;
    }
    .badge-box {
      border: 1.5px solid #000000;
      padding: 1.5mm;
      text-align: center;
      margin: 1.5mm 0;
    }
    .badge-title {
      font-size: 12px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge-sub {
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 1mm;
      font-size: 10.5px;
    }
    .info-label {
      font-weight: 700;
      color: #000000;
    }
    .info-val {
      font-weight: 900;
      text-align: right;
      max-width: 48mm;
      word-break: break-word;
    }
    .section-title {
      font-size: 10px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 1.5mm;
    }
    .item-row {
      margin-bottom: 1.5mm;
      padding-bottom: 1mm;
      border-bottom: 0.5px dotted #000000;
    }
    .item-header {
      display: flex;
      gap: 1mm;
      font-size: 11px;
      font-weight: 900;
    }
    .item-num {
      width: 4mm;
      shrink: 0;
    }
    .item-name {
      flex: 1;
      word-break: break-word;
    }
    .item-details {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      padding-left: 5mm;
      margin-top: 0.5mm;
      font-weight: 800;
    }
    .total-box {
      border: 2px solid #000000;
      padding: 2mm;
      margin: 2mm 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .total-label {
      font-size: 11px;
      font-weight: 900;
      text-transform: uppercase;
    }
    .total-amount {
      font-size: 14px;
      font-weight: 900;
      font-family: monospace;
    }
    .signatures {
      display: flex;
      justify-content: space-between;
      margin-top: 3mm;
      font-size: 9px;
      text-align: center;
    }
    .sig-col {
      width: 48%;
    }
    .sig-line {
      height: 8mm;
      border-bottom: 1px dotted #000000;
      margin-bottom: 1mm;
    }
    .footer-note {
      text-align: center;
      font-size: 8.5px;
      font-weight: 700;
      margin-top: 3mm;
      padding-top: 1.5mm;
      border-top: 1px dashed #000000;
    }
  </style>
</head>
<body>
  <div class="ticket-container">
    <div class="header-center">
      <div class="clinic-title">${escapeHtml(clinicName)}</div>
      <div class="clinic-sub">${escapeHtml(clinicSlogan)}</div>
      <div class="clinic-sub">${escapeHtml(clinicAddress)}</div>
      <div class="clinic-sub">T&eacute;l : ${escapeHtml(clinicPhone)}</div>
    </div>

    <div class="badge-box">
      <div class="badge-title">BON DE COMMANDE</div>
      <div class="badge-sub">PR&Eacute;L&Egrave;VEMENT PHARMACIE INTERNE</div>
    </div>

    <div class="divider-solid"></div>

    <div class="info-row">
      <span class="info-label">N&deg; Bon :</span>
      <span class="info-val">${escapeHtml(data.requisitionNumber)}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Date :</span>
      <span class="info-val">${dateStr}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Service :</span>
      <span class="info-val">${escapeHtml(data.department)}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Demand&eacute; par :</span>
      <span class="info-val">${escapeHtml(data.requestedBy)}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Motif :</span>
      <span class="info-val">${escapeHtml(data.reason)}</span>
    </div>
    ${
      data.notes
        ? `<div class="info-row"><span class="info-label">Notes :</span><span class="info-val">${escapeHtml(data.notes)}</span></div>`
        : ''
    }

    <div class="divider-dashed"></div>

    <div class="section-title">M&Eacute;DICAMENTS COMMAND&Eacute;S (${data.items.length}) :</div>
    ${itemsRows}

    <div class="total-box">
      <span class="total-label">VALEUR TOTALE :</span>
      <span class="total-amount">${formatTicketMoney(data.totalCost)}</span>
    </div>

    <div class="signatures">
      <div class="sig-col">
        <div class="sig-line"></div>
        <div>Visa &Eacute;metteur (Petite Caisse)</div>
      </div>
      <div class="sig-col">
        <div class="sig-line"></div>
        <div>Visa Pharmacie (D&eacute;livrance)</div>
      </div>
    </div>

    <div class="footer-note">
      Usage Interne Clinique Betesda<br>
      D&eacute;duit du stock pharmacie &bull; Imput&eacute; en Grande Caisse
    </div>
  </div>
</body>
</html>`;
}

/**
 * Lance l'impression isolée via iframe pour imprimante thermique 80mm
 */
export function printRequisitionTicket(data: RequisitionTicketData): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }

    const existingFrame = document.getElementById('requisition-ticket-iframe');
    if (existingFrame) {
      existingFrame.remove();
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'requisition-ticket-iframe';
    iframe.style.position = 'fixed';
    iframe.style.top = '-9999px';
    iframe.style.left = '-9999px';
    iframe.style.width = '80mm';
    iframe.style.height = 'auto';
    iframe.style.border = 'none';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      resolve(false);
      return;
    }

    const htmlContent = generateRequisitionTicketHtml(data);
    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        resolve(true);
      } catch (err) {
        console.error('Requisition print error:', err);
        window.print();
        resolve(false);
      }
    }, 300);
  });
}
