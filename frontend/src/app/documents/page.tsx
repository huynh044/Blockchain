'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getContract } from '@/lib/blockchain';
import { useLanguage } from '@/context/LanguageContext';
import { Clock, CheckCircle, XCircle, Search, Clipboard, ExternalLink } from 'lucide-react';

interface DocumentDetails {
  hash: string;
  owner: string;
  timestamp: string;
  notary: string;
  status: number;
  version: number;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const { t } = useLanguage();

  const STATUS_MAP = {
    0: { label: t('status_pending'), color: 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/30', icon: Clock },
    1: { label: t('status_notarized'), color: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30', icon: CheckCircle },
    2: { label: t('status_rejected'), color: 'bg-red-500/10 text-red-500 border border-red-500/30', icon: XCircle }
  };

  useEffect(() => {
    const loadDocuments = async () => {
      setLoading(true);
      try {
        const contract = await getContract();
        const hashes: string[] = await contract.getAllDocumentHashes();
        
        // Fetch details for all hashes in parallel
        const docsData = await Promise.all(
          hashes.map(async (hash) => {
            const details = await contract.getDocument(hash);
            return {
              hash,
              owner: details.owner,
              notary: details.notary,
              timestamp: new Date(Number(details.timestamp) * 1000).toLocaleString(),
              status: Number(details.status),
              version: Number(details.version)
            };
          })
        );
        
        // Sort by timestamp descending (newest first)
        docsData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setDocuments(docsData);
      } catch (err) {
        console.error("Failed to load documents from blockchain:", err);
      }
      setLoading(false);
    };

    loadDocuments();
  }, [t]);

  const fallbackCopyToClipboard = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        setCopiedHash(text);
        setTimeout(() => setCopiedHash(null), 2000);
      }
    } catch (err) {
      console.error("Fallback copy failed", err);
    }
    document.body.removeChild(textArea);
  };

  const copyToClipboard = (text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          setCopiedHash(text);
          setTimeout(() => setCopiedHash(null), 2000);
        })
        .catch(() => {
          fallbackCopyToClipboard(text);
        });
    } else {
      fallbackCopyToClipboard(text);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-900 border border-gray-800 p-8 rounded-2xl shadow-2xl">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">{t('all_docs_title')}</h2>
          <p className="text-gray-400">{t('all_docs_subtitle')}</p>
        </div>
        <Link 
          href="/upload" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          {t('card1_btn')}
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : documents.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center shadow-xl">
          <p className="text-gray-400 text-lg">{t('no_docs')}</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-sm uppercase bg-gray-950/50">
                  <th className="py-4 px-6">{t('doc_list_hash')}</th>
                  <th className="py-4 px-6">{t('doc_list_owner')}</th>
                  <th className="py-4 px-6">{t('doc_list_status')}</th>
                  <th className="py-4 px-6">{t('cert_version')}</th>
                  <th className="py-4 px-6">{t('doc_list_time')}</th>
                  <th className="py-4 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {documents.map((doc) => {
                  const statusInfo = (STATUS_MAP as any)[doc.status];
                  const StatusIcon = statusInfo.icon;
                  return (
                    <tr key={doc.hash} className="hover:bg-gray-950/30 transition-colors">
                      <td className="py-4 px-6 font-mono text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-300">
                            {doc.hash.substring(0, 8)}...{doc.hash.substring(58)}
                          </span>
                          <button
                            onClick={() => copyToClipboard(doc.hash)}
                            className="p-1 hover:bg-gray-800 rounded text-gray-500 hover:text-white transition-colors"
                            title="Copy full hash"
                          >
                            <Clipboard className="w-3.5 h-3.5" />
                          </button>
                          {copiedHash === doc.hash && (
                            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded font-sans">
                              Copied!
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-gray-400">
                        {doc.owner.substring(0, 6)}...{doc.owner.substring(38)}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.color}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-gray-300 font-medium">
                        v{doc.version}.0
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-400">
                        {doc.timestamp}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex justify-center gap-2">
                          <Link
                            href="/verify"
                            className="p-2 bg-gray-800 hover:bg-purple-600/20 hover:text-purple-400 border border-transparent hover:border-purple-500/30 rounded-lg text-gray-400 transition-all"
                            title="Verify document"
                          >
                            <Search className="w-4 h-4" />
                          </Link>
                          {doc.status === 0 && (
                            <Link
                              href="/notary"
                              className="p-2 bg-gray-800 hover:bg-emerald-600/20 hover:text-emerald-400 border border-transparent hover:border-emerald-500/30 rounded-lg text-gray-400 transition-all"
                              title="Go to notary portal"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
