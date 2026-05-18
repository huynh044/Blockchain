'use client';

import Link from "next/link";
import { ShieldCheck, Upload, Search } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-12 text-center">
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          {t('hero_title')}
        </h1>
        <p className="text-xl text-gray-400 leading-relaxed">
          {t('hero_subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mt-12">
        <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 hover:border-blue-500 transition-all duration-300 group">
          <div className="bg-blue-500/10 p-4 rounded-full group-hover:bg-blue-500/20 transition-colors">
            <Upload className="w-8 h-8 text-blue-400" />
          </div>
          <h3 className="text-xl font-semibold text-white">{t('card1_title')}</h3>
          <p className="text-gray-400">{t('card1_desc')}</p>
          <Link href="/upload" className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors w-full">
            {t('card1_btn')}
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 hover:border-emerald-500 transition-all duration-300 group">
          <div className="bg-emerald-500/10 p-4 rounded-full group-hover:bg-emerald-500/20 transition-colors">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <h3 className="text-xl font-semibold text-white">{t('card2_title')}</h3>
          <p className="text-gray-400">{t('card2_desc')}</p>
          <Link href="/notary" className="mt-4 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors w-full">
            {t('card2_btn')}
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 hover:border-purple-500 transition-all duration-300 group">
          <div className="bg-purple-500/10 p-4 rounded-full group-hover:bg-purple-500/20 transition-colors">
            <Search className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="text-xl font-semibold text-white">{t('card3_title')}</h3>
          <p className="text-gray-400">{t('card3_desc')}</p>
          <Link href="/verify" className="mt-4 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors w-full">
            {t('card3_btn')}
          </Link>
        </div>
      </div>
    </div>
  );
}
