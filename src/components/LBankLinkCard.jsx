export default function LBankLinkCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            LBank Exchange
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            صرف سرکاری ویب سائٹ (www.lbank.com) براہِ راست نئے ٹیب میں کھولیں۔
          </p>
        </div>

        <a
          href="https://www.lbank.com"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          LBank کھولیں
        </a>
      </div>

      <p className="mt-3 text-xs text-amber-700">
        نوٹ: فِشنگ سے بچنے کے لیے ایڈریس بار میں lbank.com کی تصدیق کریں۔
      </p>
    </div>
  );
}
