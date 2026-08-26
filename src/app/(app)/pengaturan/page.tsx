"use client";

import { useState } from "react";
import { useTranslation } from "@/features/settings/language-provider";
import { LanguageSelect } from "@/features/settings/language-select";
import { CurrencySelect } from "@/features/settings/currency-select";
import { useCurrencyFormat } from "@/features/settings/currency-provider";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function SettingsPage() {
  const { t, locale, setLocale } = useTranslation();
  const { currency, setCurrency } = useCurrencyFormat();
  const [saved, setSaved] = useState(false);
  const [currencySaved, setCurrencySaved] = useState(false);

  function handleLanguage(next: "id" | "en") {
    setLocale(next);
    setSaved(true);
  }

  function handleCurrency(next: "idr" | "usd") {
    setCurrency(next);
    setCurrencySaved(true);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">{t("settings.title")}</h1>
        <p className="text-sm text-gray-500">{t("settings.subtitle")}</p>
      </div>

      <Card className="mx-auto max-w-md">
        <CardHeader title={t("settings.language")} />
        <CardContent className="space-y-3">
          <p className="text-sm text-gray-500">{t("settings.languageDesc")}</p>
          <LanguageSelect value={locale} onChange={handleLanguage} />
          {saved && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              {t("settings.saved")}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="mx-auto max-w-md">
        <CardHeader title={t("settings.currency")} />
        <CardContent className="space-y-3">
          <p className="text-sm text-gray-500">{t("settings.currencyDesc")}</p>
          <CurrencySelect value={currency} onChange={handleCurrency} />
          {currencySaved && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              {t("settings.saved")}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
