'use client';

import { useState, useRef } from 'react';
import { UploadCloud, Search, CheckCircle, XCircle, Clock, Download } from 'lucide-react';
import { getContract, hashDocument } from '@/lib/blockchain';
import { useLanguage } from '@/context/LanguageContext';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function VerifyPage() {
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [docDetails, setDocDetails] = useState<any>(null);
  const [error, setError] = useState('');
  const certificateRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const STATUS_MAP = {
    0: { label: t('status_pending'), color: 'text-yellow-500', icon: Clock },
    1: { label: t('status_notarized'), color: 'text-emerald-500', icon: CheckCircle },
    2: { label: t('status_rejected'), color: 'text-red-500', icon: XCircle }
  };

  const handleVerify = async (selectedFile: File) => {
    setLoading(true);
    setError('');
    setDocDetails(null);
    try {
      const fileHash = await hashDocument(selectedFile);
      setHash(fileHash);
      
      const contract = await getContract();
      const details = await contract.getDocument(fileHash);
      
      if (details.timestamp > 0) {
        setDocDetails({
          owner: details.owner,
          notary: details.notary,
          timestamp: new Date(Number(details.timestamp) * 1000).toLocaleString(),
          status: Number(details.status),
          version: Number(details.version)
        });
      } else {
        setError("Document not found on the blockchain.");
      }
    } catch (err: any) {
      setError(err.reason || "Document not found or error occurred.");
    }
    setLoading(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setFile(f);
      handleVerify(f);
    }
  };

  const downloadCertificate = async () => {
    if (!certificateRef.current) return;
    
    const canvas = await html2canvas(certificateRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('landscape', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Notary_Certificate_${hash.substring(0, 8)}.pdf`);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 space-y-8">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
        <h2 className="text-3xl font-bold text-white mb-2">{t('verify_title')}</h2>
        <p className="text-gray-400 mb-8">{t('verify_subtitle')}</p>

        <div className="relative border-2 border-dashed border-gray-700 rounded-xl p-12 flex flex-col items-center justify-center hover:border-purple-500 transition-colors bg-gray-950/50">
          <input
            type="file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleFileChange}
          />
          <Search className="w-12 h-12 text-gray-500 mb-4" />
          <p className="text-gray-300 font-medium">{t('click_drag_verify')}</p>
        </div>
      </div>

      {loading && (
        <div className="text-center text-purple-400 animate-pulse py-8">
          {t('querying')}
        </div>
      )}

      {error && !loading && (
        <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-2xl text-center">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-red-400 mb-2">{t('failed_title')}</h3>
          <p className="text-red-300/80">{error}</p>
        </div>
      )}

      {docDetails && !loading && (
        <div className="space-y-8">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold text-white">{t('results_title')}</h3>
              {docDetails.status === 1 && (
                <button 
                  onClick={downloadCertificate}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  <Download className="w-4 h-4" /> {t('btn_export')}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-gray-500 text-sm">{t('doc_status')}</p>
                <div className={`flex items-center gap-2 font-bold text-lg ${(STATUS_MAP as any)[docDetails.status].color}`}>
                  {(() => {
                    const StatusIcon = (STATUS_MAP as any)[docDetails.status].icon;
                    return <StatusIcon className="w-5 h-5" />;
                  })()}
                  {(STATUS_MAP as any)[docDetails.status].label}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-gray-500 text-sm">{t('timestamp')}</p>
                <p className="text-gray-200 font-medium">{docDetails.timestamp}</p>
              </div>
              <div className="space-y-1 md:col-span-2">
                <p className="text-gray-500 text-sm">{t('doc_hash')}</p>
                <p className="text-gray-300 font-mono text-sm break-all bg-gray-950 p-3 rounded-lg border border-gray-800">
                  {hash}
                </p>
              </div>
              <div className="space-y-1 md:col-span-2">
                <p className="text-gray-500 text-sm">{t('owner_addr')}</p>
                <p className="text-gray-300 font-mono text-sm">{docDetails.owner}</p>
              </div>
              {docDetails.notary !== '0x0000000000000000000000000000000000000000' && (
                <div className="space-y-1 md:col-span-2">
                  <p className="text-gray-500 text-sm">{t('notary_addr')}</p>
                  <p className="text-gray-300 font-mono text-sm">{docDetails.notary}</p>
                </div>
              )}
            </div>
          </div>

          {/* Hidden Certificate Template for PDF Generation */}
          {docDetails.status === 1 && (
            <div className="overflow-hidden h-0 w-0">
              <div 
                ref={certificateRef} 
                className="w-[1123px] h-[794px] p-16 flex flex-col items-center justify-center relative border-[20px] border-double"
                style={{ backgroundColor: '#ffffff', color: '#111827', borderColor: '#1e3a8a' }}
              >
                <div className="absolute top-16 left-16 right-16 bottom-16 border-2 pointer-events-none" style={{ borderColor: '#dbeafe' }}></div>
                
                <h1 className="text-5xl font-serif font-bold mb-8 uppercase tracking-widest text-center" style={{ color: '#1e3a8a' }}>
                  {t('cert_title')}
                </h1>
                
                <p className="text-xl mb-12 text-center max-w-3xl italic" style={{ color: '#4b5563' }}>
                  {t('cert_desc')}
                </p>

                <div className="w-full max-w-4xl space-y-6 mb-16">
                  <div className="p-6 border" style={{ backgroundColor: '#f9fafb', borderColor: '#e5e7eb' }}>
                    <p className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: '#6b7280' }}>{t('doc_hash')}</p>
                    <p className="font-mono text-lg break-all" style={{ color: '#1f2937' }}>{hash}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 border" style={{ backgroundColor: '#f9fafb', borderColor: '#e5e7eb' }}>
                      <p className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: '#6b7280' }}>{t('cert_date')}</p>
                      <p className="text-xl font-medium" style={{ color: '#1f2937' }}>{docDetails.timestamp}</p>
                    </div>
                    <div className="p-6 border" style={{ backgroundColor: '#f9fafb', borderColor: '#e5e7eb' }}>
                      <p className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: '#6b7280' }}>{t('cert_version')}</p>
                      <p className="text-xl font-medium" style={{ color: '#1f2937' }}>{docDetails.version}.0</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between w-full max-w-4xl mt-auto pt-8 border-t-2" style={{ borderColor: '#e5e7eb' }}>
                  <div className="text-center">
                    <p className="font-mono text-sm mb-2 w-64 truncate" style={{ color: '#4b5563' }}>{docDetails.owner}</p>
                    <p className="font-bold uppercase tracking-wider" style={{ color: '#111827' }}>{t('cert_owner_sig')}</p>
                  </div>
                  
                  <div className="flex flex-col items-center justify-center -mt-8">
                    <div className="w-32 h-32 rounded-full border-4 flex items-center justify-center font-bold text-xl uppercase transform -rotate-12" style={{ borderColor: '#1e3a8a', color: '#1e3a8a', backgroundColor: '#ffffff' }}>
                      {t('cert_verified')}
                    </div>
                  </div>

                  <div className="text-center">
                    <p className="font-mono text-sm mb-2 w-64 truncate" style={{ color: '#4b5563' }}>{docDetails.notary}</p>
                    <p className="font-bold uppercase tracking-wider" style={{ color: '#111827' }}>{t('cert_notary_sig')}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
