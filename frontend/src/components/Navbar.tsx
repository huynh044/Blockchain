'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ShieldCheck, Upload, Search, UserCheck, Globe, FileText } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Navbar() {
  const pathname = usePathname();
  const [wallet, setWallet] = useState<string | null>(null);
  const { language, toggleLanguage, t } = useLanguage();

  useEffect(() => {
    const checkWallet = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) setWallet(accounts[0]);
      }
    };
    checkWallet();
  }, []);

  const connectWallet = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWallet(accounts[0]);
      } catch (err) {
        console.error(err);
      }
    } else {
      alert(t('metamask_install'));
    }
  };

  const navItems = [
    { name: t('dashboard'), path: '/', icon: ShieldCheck },
    { name: t('upload'), path: '/upload', icon: Upload },
    { name: t('verify'), path: '/verify', icon: Search },
    { name: t('notary'), path: '/notary', icon: UserCheck },
    { name: t('history'), path: '/documents', icon: FileText },
  ];

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <ShieldCheck className="h-8 w-8 text-blue-500" />
              <span className="text-white font-bold text-xl tracking-tight">DocuChain Notary</span>
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.path}
                      className={`${
                        pathname === item.path
                          ? 'bg-gray-800 text-white'
                          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      } px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              <Globe className="h-4 w-4" />
              <span>{language === 'en' ? 'VI' : 'EN'}</span>
            </button>

            {/* Connect Wallet */}
            <button
              onClick={connectWallet}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              {wallet ? `${wallet.substring(0, 6)}...${wallet.substring(38)}` : t('connect_wallet')}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
