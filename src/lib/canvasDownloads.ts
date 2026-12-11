import type { BadgeDefinition } from '../data/curriculum';

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function downloadBadgePng(
  badge: BadgeDefinition,
  studentName: string,
  dateStr: string
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean studio background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 640, 640);

  // Subtle geometric dot pattern
  ctx.fillStyle = '#E2E8F0';
  for (let x = 32; x < 640; x += 32) {
    for (let y = 32; y < 640; y += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer hexagon frame
  drawHexagon(ctx, 320, 320, 268);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = badge.accentColor;
  ctx.stroke();

  // Inner hexagon line
  drawHexagon(ctx, 320, 320, 244);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#CBD5E1';
  ctx.stroke();

  // Academy header
  ctx.fillStyle = '#64748B';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE AI GENIUS ACADEMY', 320, 146);

  // Emblem medallion circle
  ctx.beginPath();
  ctx.arc(320, 248, 66, 0, Math.PI * 2);
  ctx.fillStyle = badge.accentColor;
  ctx.fill();

  // Vector glyph inside emblem
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.font = '700 40px "IBM Plex Mono", monospace';
  const glyphMap: Record<BadgeDefinition['symbol'], string> = {
    star: '★',
    binary: '01',
    code: '</>',
    cpu: 'CPU',
    bolt: '⚡',
    check: '100',
    trophy: 'W+',
    medal: 'CS',
  };
  ctx.fillText(glyphMap[badge.symbol], 320, 262);

  // Badge title
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 34px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(badge.title, 320, 368);

  // Subtitle
  ctx.fillStyle = badge.accentColor;
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(badge.subtitle, 320, 404);

  // Divider line
  ctx.beginPath();
  ctx.moveTo(210, 430);
  ctx.lineTo(430, 430);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  // Awarded to student
  ctx.fillStyle = '#475569';
  ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Awarded to', 320, 462);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(studentName.slice(0, 32), 320, 494);

  // Date
  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(dateStr, 320, 532);

  const safeSlug = badge.id.replace(/[^a-z0-9-]/gi, '_');
  triggerDownload(canvas.toDataURL('image/png'), `the-ai-genius-badge-${safeSlug}.png`);
}

export function downloadCertificatePng(params: {
  studentName: string;
  certificateId: string;
  dateStr: string;
  completedLessons: number;
  totalLessons: number;
  weekendScore: number;
  distinction: boolean;
}): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Crisp ivory-white parchment background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1600, 1130);

  // Subtle architectural grid tint
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(48, 48, 1504, 1034);

  // Outer deep slate frame
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, 1504, 1034);

  // Inner cerulean accent border
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(68, 68, 1464, 994);

  // Corner brackets
  const corners = [
    [68, 68, 1, 1],
    [1532, 68, -1, 1],
    [68, 1062, 1, -1],
    [1532, 1062, -1, -1],
  ];
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 36);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 36, y);
    ctx.stroke();
  });

  // Top Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0284C7';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('THE AI GENIUS', 800, 155);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('High School Computer Science, Coding & Electronics Academy', 800, 192);

  // Main Title
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 62px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Certificate of Completion', 800, 290);

  if (params.distinction) {
    ctx.fillStyle = '#B45309';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Awarded With Academic Distinction', 800, 336);
  }

  // Presented to
  ctx.fillStyle = '#475569';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('This certifies that', 800, 415);

  // Student Name
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 58px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(params.studentName.slice(0, 40), 800, 496);

  // Name underline
  ctx.beginPath();
  ctx.moveTo(420, 522);
  ctx.lineTo(1180, 522);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#CBD5E1';
  ctx.stroke();

  // Body description
  ctx.fillStyle = '#334155';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'has successfully completed the foundational curriculum and interactive labs in',
    800,
    588
  );

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Coding Basics  ·  Python Programming  ·  Computer Hardware  ·  Basic Electronics',
    800,
    636
  );

  // Achievement metrics bar
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(290, 690, 1020, 108);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(290, 690, 1020, 108);

  const stats = [
    { label: 'Tutorials Completed', val: `${params.completedLessons} / ${params.totalLessons}`, x: 460 },
    { label: 'Weekend Test Score', val: `${params.weekendScore}%`, x: 800 },
    { label: 'Date Issued', val: params.dateStr, x: 1140 },
  ];
  stats.forEach((s) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(s.label, s.x, 730);
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px "IBM Plex Mono", monospace';
    ctx.fillText(s.val, s.x, 770);
  });

  // Official Seal (left)
  ctx.beginPath();
  ctx.arc(320, 932, 68, 0, Math.PI * 2);
  ctx.fillStyle = '#0284C7';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(320, 932, 58, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('VERIFIED', 320, 926);
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText('AI GENIUS', 320, 952);

  // Director signature (center-right)
  ctx.fillStyle = '#0F172A';
  ctx.font = 'italic 600 30px Georgia, serif';
  ctx.fillText('The AI Genius Faculty', 800, 924);
  ctx.beginPath();
  ctx.moveTo(640, 942);
  ctx.lineTo(960, 942);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#94A3B8';
  ctx.stroke();
  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Program Director & AI Curriculum Lead', 800, 972);

  // Verification ID (right)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Certificate ID', 1420, 922);
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(params.certificateId, 1420, 952);

  triggerDownload(
    canvas.toDataURL('image/png'),
    `the-ai-genius-certificate-${params.certificateId.toLowerCase()}.png`
  );
}
