'use client';

import { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react';
import { getContract, hashDocument } from '@/lib/blockchain';
import { useLanguage } from '@/context/LanguageContext';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'hashing' | 'uploading' | 'success' | 'error'>('idle');
  const [txHash, setTxHash] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState('');
  const { t } = useLanguage();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setStatus('hashing');
      try {
        const fileHash = await hashDocument(selectedFile);
        setHash(fileHash);
        setStatus('idle');
      } catch (err) {
        setStatus('error');
        setErrorMessage('Failed to generate document hash.');
      }
    }
  };

  const handleUpload = async () => {
    if (!hash) return;
    setLoading(true);
    setStatus('uploading');
    try {
      const contract = await getContract(true);
      const tx = await contract.uploadDocument(hash);
      await tx.wait();
      setTxHash(tx.hash);
      setStatus('success');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err.reason || err.message || 'Transaction failed');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
        <h2 className="text-3xl font-bold text-white mb-2">{t('upload_title')}</h2>
        <p className="text-gray-400 mb-8">{t('upload_subtitle')}</p>

        <div className="space-y-6">
          <div className="relative border-2 border-dashed border-gray-700 rounded-xl p-12 flex flex-col items-center justify-center hover:border-blue-500 transition-colors bg-gray-950/50">
            <input
              type="file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            />
            <UploadCloud className="w-12 h-12 text-gray-500 mb-4" />
            <p className="text-gray-300 font-medium">{t('click_drag')}</p>
            <p className="text-sm text-gray-500 mt-2">{t('support_files')}</p>
          </div>

          {file && (
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium truncate flex-1">{file.name}</span>
                <span className="text-gray-400 text-sm ml-4">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
              <div className="text-sm">
                <span className="text-gray-500">SHA-256 Hash: </span>
                {status === 'hashing' ? (
                  <span className="text-blue-400 animate-pulse">{t('calculating')}</span>
                ) : (
                  <span className="text-emerald-400 font-mono break-all">{hash}</span>
                )}
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
              <div className="text-red-400 text-sm">{errorMessage}</div>
            </div>
          )}

          {status === 'success' && (
            <div className="bg-emerald-500/10 border border-emerald-500/50 p-4 rounded-lg flex flex-col gap-2">
              <div className="flex items-center gap-2 text-emerald-400 font-medium">
                <CheckCircle2 className="w-5 h-5" />
                {t('upload_success')}
              </div>
              <span className="text-sm text-emerald-500 truncate">
                Tx: {txHash}
              </span>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!hash || loading || status === 'success'}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="animate-pulse">{t('btn_processing')}</span>
            ) : (
              t('btn_register')
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
