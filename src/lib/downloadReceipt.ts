interface Receipt {
  id: string;
  title: string;
  amount: number;
  currency: string;
  createdAt: string;
  name: string;
  email: string;
  status: string;
}

export async function downloadReceipt(payment: Receipt) {
  if (payment.status !== 'PAID') {
    throw new Error('Only paid payments have receipts.');
  }

  const { jsPDF } = await import('jspdf');

  // Create Canvas
  const canvas = document.createElement('canvas');

  canvas.width = 1600;
  canvas.height = 2262;

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not create receipt.');
  }

  ctx.scale(2, 2);

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 800, 1131);

  // Header
  ctx.fillStyle = '#4f46e5';
  ctx.fillRect(0, 0, 800, 155);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('CourseNest', 55, 68);

  ctx.font = '20px sans-serif';
  ctx.fillText('Payment receipt', 55, 110);

  ctx.fillText('SANDBOX', 630, 68);

  // Receipt Information
  let y = 218;

  function field(label: string, value: string) {
    if (!ctx) return;

    ctx.fillStyle = '#64748b';
    ctx.font = '16px sans-serif';
    ctx.fillText(label, 55, y);

    y += 32;

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px sans-serif';

    let line = '';

    for (const word of value.split(' ')) {
      if (
        line &&
        ctx.measureText(line + word).width > 690
      ) {
        ctx.fillText(line, 55, y, 690);

        y += 29;
        line = '';
      }

      line += word + ' ';
    }

    ctx.fillText(line, 55, y, 690);

    y += 58;
  }

  // Student Information
  field('Student', payment.name);

  field('Email', payment.email);

  // Course Information
  field('Course', payment.title);

  // Payment Information
  field('Payment ID', payment.id);

  field(
    'Payment initiated (Dhaka)',
    new Date(payment.createdAt).toLocaleString('en-GB', {
      timeZone: 'Asia/Dhaka',
    })
  );

  // Amount Section
  ctx.fillStyle = '#eef2ff';
  ctx.fillRect(55, y, 690, 100);

  ctx.fillStyle = '#4f46e5';
  ctx.font = 'bold 30px sans-serif';

  ctx.fillText(
    payment.currency +
      ' ' +
      payment.amount.toLocaleString('en-US'),
    80,
    y + 61
  );

  // Payment Status
  ctx.fillStyle = '#15803d';
  ctx.fillText('PAID', 630, y + 61);

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '16px sans-serif';

  ctx.fillText(
    'SSLCommerz Sandbox  •  Test transaction. No real money was charged.',
    55,
    1070
  );

  // Generate PDF
  const pdf = new jsPDF();

  pdf.addImage(
    canvas,
    'PNG',
    0,
    0,
    210,
    297,
    undefined,
    'FAST'
  );

  // Download PDF
  pdf.save(`CourseNest-${payment.id}.pdf`);
}