"use client";

import { useMemo, useState } from "react";
import { Calculator, ChevronRight } from "lucide-react";

type Field = "vehiclePrice" | "downPayment" | "term" | "interestRate";

// Amounts use a point as the decimal separator (e.g. "15 000.49 $US"); the
// thousands are grouped with a non-breaking space so no comma ever appears.
function moneyParts(value: number) {
  const [whole, cents] = value.toFixed(2).split(".");
  return { whole: whole.replace(/\B(?=(\d{3})+(?!\d))/g, " "), cents };
}

function formatMoney(value: number) {
  const { whole, cents } = moneyParts(value);
  return `${whole}.${cents} $US`;
}

function toNumber(value: string) {
  const parsed = Number(value.replace(/,/g, ""));
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

export default function FinanceCalculator() {
  const [values, setValues] = useState<Record<Field, string>>({
    vehiclePrice: "",
    downPayment: "",
    term: "",
    interestRate: "",
  });
  const [withInsurance, setWithInsurance] = useState(true);
  const result = useMemo(() => {
    const vehiclePrice = toNumber(values.vehiclePrice);
    const downPayment = Math.min(toNumber(values.downPayment), vehiclePrice);
    const term = Math.max(1, Math.round(toNumber(values.term)));
    const interestRate = toNumber(values.interestRate);
    const insurance = withInsurance ? (term / 12) * (vehiclePrice * 0.04 * 1.15) + 55 : 0;
    const amountFinanced = Math.max(vehiclePrice - downPayment, 0) + insurance;
    const monthlyRate = interestRate / 100 / 12;
    const loanPayment = monthlyRate === 0
      ? amountFinanced / term
      : amountFinanced * (monthlyRate * (1 + monthlyRate) ** term) / ((1 + monthlyRate) ** term - 1);

    return {
      amountFinanced,
      loanPayment,
      insurance,
      monthlyPayment: loanPayment,
    };
  }, [values, withInsurance]);

  const updateValue = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  // The down payment and interest rate are optional inputs: an empty value is
  // already treated as 0 by `toNumber`, so the estimate can update as soon as
  // the vehicle price and term are selected.
  const hasEstimateInputs = values.vehiclePrice.trim() !== "" && values.term.trim() !== "";
  const displayCurrency = (value: number) => hasEstimateInputs ? formatMoney(value) : "—";
  const monthlyParts = moneyParts(result.monthlyPayment);
  const insuranceLabel = values.term ? `Assurance sur ${values.term} mois` : "Assurance";

  return (
    <div className="mx-auto grid max-w-6xl overflow-hidden border border-slate-200 bg-white lg:grid-cols-2">
      <section className="min-w-0 p-5 sm:p-8" aria-labelledby="finance-form-title">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#eaf3ff] text-[#1643aa]">
            <Calculator className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#54b834]">Estimation de financement</p>
            <h2 id="finance-form-title" className="mt-1 text-2xl font-bold tracking-tight text-[#102a56]">Configurez votre projet</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Modifiez les montants ci-dessous pour voir votre paiement estimé.</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InputField id="vehiclePrice" label="Prix du véhicule" value={values.vehiclePrice} onChange={(value) => updateValue("vehiclePrice", value)} prefix="$" inputMode="decimal" />
          <DurationField value={values.term} onChange={(value) => updateValue("term", value)} />
          <div className="min-w-0">
            <label htmlFor="insurance" className="block text-[13px] font-semibold text-[#102a56]">{insuranceLabel}</label>
            <div className="mt-2 flex">
              <output id="insurance" aria-live="polite" className={`flex h-12 min-w-0 flex-1 items-center overflow-hidden whitespace-nowrap border border-r-0 border-slate-200 bg-slate-50 px-3 font-semibold ${withInsurance ? "text-base text-[#102a56]" : "text-sm text-slate-500"}`}>
                {!withInsurance ? <span className="truncate">Sans assurance</span> : values.vehiclePrice.trim() && values.term ? formatMoney(result.insurance) : "—"}
              </output>
              <div role="group" aria-label="Assurance" className="flex shrink-0">
                {[true, false].map((option) => (
                  <button
                    key={String(option)}
                    type="button"
                    aria-pressed={withInsurance === option}
                    onClick={() => setWithInsurance(option)}
                    className={`h-12 whitespace-nowrap border px-3 text-[13px] font-semibold transition focus:outline-none focus:ring-4 focus:ring-[#1643aa]/10 ${option ? "" : "border-l-0"} ${withInsurance === option ? "border-[#1643aa] bg-[#1643aa] text-white" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-100"}`}
                  >
                    {option ? "Avec" : "Sans"}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <InputField id="downPayment" label="Apport initial (Down Payment)" value={values.downPayment} onChange={(value) => updateValue("downPayment", value)} prefix="$" inputMode="decimal" help="Apport recommandé : 30 % du prix du véhicule." />
          <div>
            <InputField id="interestRate" label="Taux d’intérêt annuel" value={values.interestRate} onChange={(value) => updateValue("interestRate", value)} suffix="%" inputMode="decimal" compact />
          </div>
        </div>

        <div className="mt-7 bg-slate-50 p-4 text-xs leading-5 text-slate-500">
          <p>Cette estimation est fournie à titre indicatif. Les conditions finales, taxes et frais éventuels seront confirmés avec notre équipe.</p>
        </div>
      </section>

      <aside className="min-w-0 bg-[#102a56] text-white" aria-live="polite">
        <div className="px-6 pb-4 pt-5 sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a9e797]">Estimation personnalisée</p>
          <div className="mt-3 border border-white/15 px-5 py-3.5">
            <p className="text-sm font-medium text-blue-100">Votre paiement mensuel</p>
            <p className="mt-1 break-words text-3xl font-bold tracking-tight sm:text-4xl">
              {hasEstimateInputs ? (
                <>
                  {monthlyParts.whole}
                  <span className="text-lg font-semibold sm:text-xl">.{monthlyParts.cents}</span>
                  <span className="ml-1.5 text-lg font-semibold sm:text-xl">$US</span>
                </>
              ) : "—"}
            </p>
            <p className="mt-1.5 text-xs text-blue-100">{hasEstimateInputs ? (withInsurance ? "Montant à payer chaque mois, assurance comprise" : "Montant à payer chaque mois, sans assurance") : "Indiquez le prix et la durée pour calculer"}</p>
          </div>
        </div>

        <div className="px-6 pb-6 sm:px-8">
          <div className="overflow-hidden border border-white/10 px-5 py-1">
            <SummaryRow label="Montant financé" value={displayCurrency(result.amountFinanced)} />
            <SummaryRow label="Mensualité financée" value={displayCurrency(result.loanPayment)} />
          </div>
          <a href="/contact" className="group mt-5 flex w-full items-center justify-center gap-2 bg-[#54b834] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#469f2d] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#102a56]">
            Parler à un conseiller
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
      </aside>
    </div>
  );
}

function InputField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  help,
  inputMode,
  compact = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  help?: string;
  inputMode: "decimal" | "numeric";
  compact?: boolean;
}) {
  return (
    <label htmlFor={id} className="relative block min-w-0">
      <span className="block text-[13px] font-semibold text-[#102a56]">
        {label}
      </span>
      <span className={`mt-2 flex ${compact ? "max-w-36" : "w-full"}`}>
        <span className="relative min-w-0 flex-1">
          {prefix && <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-semibold text-slate-400">{prefix}</span>}
          <input id={id} value={value} onChange={(event) => onChange(event.target.value)} inputMode={inputMode} min="0" className={`h-12 w-full border border-slate-200 bg-slate-50 px-4 text-base font-semibold text-[#102a56] outline-none transition placeholder:text-slate-300 focus:border-[#1643aa] focus:bg-white focus:ring-4 focus:ring-[#1643aa]/10 ${prefix ? "pl-8" : ""} ${suffix ? "border-r-0" : ""}`} />
        </span>
        {suffix && <span className="flex h-12 w-10 shrink-0 items-center justify-center border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-500">{suffix}</span>}
      </span>
      {help && <span className="mt-1 block text-xs text-slate-500 sm:absolute sm:top-full sm:left-0">{help}</span>}
    </label>
  );
}

function DurationField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label htmlFor="term" className="block">
      <span className="block text-[13px] font-semibold text-[#102a56]">Durée</span>
      <select id="term" value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 h-12 w-full border border-slate-200 bg-slate-50 px-4 text-base font-semibold text-[#102a56] outline-none transition focus:border-[#1643aa] focus:bg-white focus:ring-4 focus:ring-[#1643aa]/10">
        <option value="">Choisir une durée</option>
        {[12, 24, 48, 60].map((months) => <option key={months} value={months}>{months} mois</option>)}
      </select>
    </label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 py-3.5 text-sm last:border-b-0">
      <span className="min-w-0 text-blue-100">{label}</span>
      <span className="break-words font-semibold text-white">{value}</span>
    </div>
  );
}
