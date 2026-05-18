'use client';

import { useState } from 'react';
import { UserCheck, Search, CheckCircle, XCircle } from 'lucide-react';
import { getContract } from '@/lib/blockchain';
import { useLanguage } from '@/context/LanguageContext';

export default function NotaryPage() {
  const [hashInput, setHashInput] = useState('');
  const [docDetails, setDocDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const { t } = useLanguage();

  const fetchDocument = async () => {
    if (!hashInput) return;
    setLoading(true);
    setError('');
    setDocDetails(null);
    try {
      const contract = await getContract();
      const details = await contract.getDocument(hashInput);
      
      if (details.timestamp > 0) {
        setDocDetails({
          hash: hashInput,
          owner: details.owner,
          status: Number(details.status),
          timestamp: new Date(Number(details.timestamp) * 1000).toLocaleString()
        });
      } else {
        setError("Document not found on the blockchain.");
      }
    } catch (err: any) {
      setError(err.reason || "Invalid hash or document not found.");
    }
    setLoading(false);
  };

  const handleAction = async (approve: boolean) => {
    setActionLoading(true);
    try {
      const contract = await getContract(true);
      const tx = await contract.notarizeDocument(docDetails.hash, approve);
      await tx.wait();
      
      // Refresh
      await fetchDocument();
    } catch (err: any) {
      console.error(err);
      alert(t('notary_required'));
    }
    setActionLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto py-12 space-y-8">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-emerald-500/10 p-3 rounded-lg">
            <UserCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white">{t('notary_title')}</h2>
            <p className="text-gray-400">{t('notary_subtitle')}</p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-300">
            {t('doc_hash_label')}
          </label>
          <div className="flex gap-4">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder="0x..."
              className="flex-1 bg-gray-950 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors font-mono text-sm"
            />
            <button
              onClick={fetchDocument}
              disabled={!hashInput || loading}
              className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? t('btn_searching') : <><Search className="w-4 h-4" /> {t('btn_search')}</>}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-lg text-red-400 text-center">
          {error}
        </div>
      )}

      {docDetails && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl space-y-6">
          <h3 className="text-xl font-bold text-white border-b border-gray-800 pb-4">{t('doc_details')}</h3>
          
          <div className="grid grid-cols-1 gap-4 text-sm">
            <div>
              <p className="text-gray-500 mb-1">Hash</p>
              <p className="text-gray-300 font-mono break-all">{docDetails.hash}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">{t('owner_addr')}</p>
              <p className="text-gray-300 font-mono">{docDetails.owner}</p>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 mb-1">{t('upload_time')}</p>
                <p className="text-gray-300">{docDetails.timestamp}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">{t('status')}</p>
                {docDetails.status === 0 && <span className="text-yellow-500 font-medium bg-yellow-500/10 px-3 py-1 rounded-full">{t('status_pending')}</span>}
                {docDetails.status === 1 && <span className="text-emerald-500 font-medium bg-emerald-500/10 px-3 py-1 rounded-full">{t('status_notarized')}</span>}
                {docDetails.status === 2 && <span className="text-red-500 font-medium bg-red-500/10 px-3 py-1 rounded-full">{t('status_rejected')}</span>}
              </div>
            </div>
          </div>

          {docDetails.status === 0 && (
            <div className="pt-6 border-t border-gray-800 flex gap-4">
              <button
                onClick={() => handleAction(true)}
                disabled={actionLoading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
              >
                <CheckCircle className="w-5 h-5" /> {t('btn_approve')}
              </button>
              <button
                onClick={() => handleAction(false)}
                disabled={actionLoading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
              >
                <XCircle className="w-5 h-5" /> {t('btn_reject')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
