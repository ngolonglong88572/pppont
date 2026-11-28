// Обща логика за калкулатора (използва се и от клиента, и от сървъра)
export const money = (v, cur = '€') => `${(Math.round(v * 100) / 100).toFixed(2)} ${cur}`;

export function calcPrice(p, input) {
  const lines = [];
  const cur = p.currency || '€';
  const real = Math.max(0, Number(input.weight) || 0);
  const vol = ((Number(input.length) || 0) * (Number(input.width) || 0) * (Number(input.height) || 0)) / (p.volumetricDivisor || 5000);
  const billable = Math.max(real, vol, 0.1);
  let days = '';
  let base = 0;

  if (input.scope === 'international') {
    const zone = p.zones.find((z) => z.id === input.zone) || p.zones[0];
    base = zone.base;
    lines.push({ label: `Международна доставка (${zone.name.split(' – ')[0]}) до 1 кг`, value: zone.base });
    const extraKg = Math.max(0, Math.ceil(billable - 1));
    if (extraKg) {
      lines.push({ label: `Допълнително тегло: ${extraKg} кг × ${money(zone.perKg, cur)}`, value: extraKg * zone.perKg });
      base += extraKg * zone.perKg;
    }
    days = zone.days;
  } else {
    const method = p.methods.find((m) => m.id === input.method) || p.methods[0];
    base = method.base;
    lines.push({ label: `${method.label} (до ${p.includedKg} кг)`, value: method.base });
    const extraKg = Math.max(0, Math.ceil(billable - p.includedKg));
    if (extraKg) {
      lines.push({ label: `Допълнително тегло: ${extraKg} кг × ${money(p.perKg, cur)}`, value: extraKg * p.perKg });
      base += extraKg * p.perKg;
    }
    if (input.from && input.to && input.from === input.to && p.sameCityDiscount) {
      const d = -(base * p.sameCityDiscount) / 100;
      lines.push({ label: `Отстъпка за доставка в същия град (${p.sameCityDiscount}%)`, value: d });
    }
    days = input.from && input.to && input.from === input.to ? 'В същия или следващия работен ден' : method.days;
  }

  (input.extras || []).forEach((id) => {
    const ex = p.extras.find((e) => e.id === id);
    if (ex) lines.push({ label: ex.label, value: ex.price });
  });

  if (input.cod && Number(input.codAmount) > 0) {
    const fee = Math.max(p.codMin, (Number(input.codAmount) * p.codPercent) / 100);
    lines.push({ label: `Наложен платеж (${p.codPercent}%, мин. ${money(p.codMin, cur)})`, value: fee });
  }
  if (input.insurance && Number(input.declared) > 0) {
    lines.push({ label: `Обявена стойност (${p.insurancePercent}%)`, value: (Number(input.declared) * p.insurancePercent) / 100 });
  }

  const total = lines.reduce((s, l) => s + l.value, 0);
  return { lines, total, billable: Math.round(billable * 100) / 100, volumetric: Math.round(vol * 100) / 100, days, currency: cur };
}
