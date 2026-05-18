'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'vi';

const translations = {
  en: {
    // Navbar
    dashboard: 'Dashboard',
    upload: 'Upload',
    verify: 'Verify',
    notary: 'Notary',
    history: 'History',
    connect_wallet: 'Connect Wallet',
    
    // Home Page
    hero_title: 'Digital Notarization on the Blockchain',
    hero_subtitle: 'Secure, verify, and track your documents using decentralized cryptographic proofs. No need to store sensitive files online.',
    card1_title: 'Upload & Hash',
    card1_desc: 'We generate a unique fingerprint of your document locally. The file never leaves your device.',
    card1_btn: 'Start Uploading',
    card2_title: 'Notarize',
    card2_desc: 'Verified notaries review and securely confirm the document\'s authenticity on the blockchain.',
    card2_btn: 'Notary Portal',
    card3_title: 'Verify',
    card3_desc: 'Instantly check if a document is original and unaltered by comparing its cryptographic hash.',
    card3_btn: 'Verify Document',

    // Upload Page
    upload_title: 'Upload Document',
    upload_subtitle: 'Select a file to securely hash and register on the blockchain. Your actual file will not be uploaded anywhere.',
    click_drag: 'Click or drag file to upload',
    support_files: 'Supports PDF, Word, and Images',
    calculating: 'Calculating...',
    upload_success: 'Document successfully registered!',
    btn_register: 'Register Document',
    btn_processing: 'Processing Transaction...',

    // Verify Page
    verify_title: 'Verify Document',
    verify_subtitle: 'Upload a document to check its authenticity against the blockchain ledger.',
    click_drag_verify: 'Click or drag file to verify',
    querying: 'Querying blockchain for document hash...',
    failed_title: 'Verification Failed',
    results_title: 'Verification Results',
    btn_export: 'Export Certificate',
    doc_status: 'Document Status',
    timestamp: 'Timestamp',
    doc_hash: 'Document Hash (SHA-256)',
    owner_addr: 'Owner Address',
    notary_addr: 'Notary Address',
    
    // Statuses
    status_pending: 'Pending Notarization',
    status_notarized: 'Notarized / Authentic',
    status_rejected: 'Rejected',

    // Certificate
    cert_title: 'Certificate of Authenticity',
    cert_desc: 'This document certifies that the digital file matching the cryptographic fingerprint below has been officially notarized and recorded on the blockchain.',
    cert_date: 'Notarization Date',
    cert_version: 'Document Version',
    cert_owner_sig: 'Owner Signature',
    cert_notary_sig: 'Notary Signature',
    cert_verified: 'Verified',

    // Notary Portal
    notary_title: 'Notary Portal',
    notary_subtitle: 'Review and approve pending document notarizations.',
    doc_hash_label: 'Document Hash (SHA-256)',
    btn_search: 'Search',
    btn_searching: 'Searching...',
    doc_details: 'Document Details',
    upload_time: 'Upload Time',
    status: 'Status',
    btn_approve: 'Approve',
    btn_reject: 'Reject',
    metamask_install: 'Please install MetaMask',
    notary_required: 'Transaction failed. Make sure you are a registered notary.',
    all_docs_title: 'Document Registry',
    all_docs_subtitle: 'Browse all registered, pending, and notarized documents on the blockchain.',
    no_docs: 'No documents have been registered on the blockchain yet.',
    doc_list_hash: 'Hash',
    doc_list_owner: 'Owner',
    doc_list_status: 'Status',
    doc_list_time: 'Time',
  },
  vi: {
    // Navbar
    dashboard: 'Bảng điều khiển',
    upload: 'Tải lên',
    verify: 'Xác thực',
    notary: 'Cổng Công chứng',
    history: 'Lịch sử',
    connect_wallet: 'Kết nối Ví',
    
    // Home Page
    hero_title: 'Công Chứng Số trên Blockchain',
    hero_subtitle: 'Bảo mật, xác minh và theo dõi tài liệu của bạn bằng công nghệ mật mã phi tập trung. Không cần lưu trữ file nhạy cảm trên mạng.',
    card1_title: 'Tải lên & Tạo mã',
    card1_desc: 'Tạo dấu vân tay số duy nhất của tài liệu ngay tại thiết bị của bạn. Tài liệu gốc không bị tải lên mạng.',
    card1_btn: 'Bắt đầu tải lên',
    card2_title: 'Công chứng',
    card2_desc: 'Công chứng viên kiểm tra và xác nhận độ chính xác của tài liệu trực tiếp trên blockchain.',
    card2_btn: 'Cổng công chứng',
    card3_title: 'Xác thực',
    card3_desc: 'Kiểm tra ngay lập tức xem tài liệu có nguyên bản và chưa bị sửa đổi bằng cách đối chiếu mã hash.',
    card3_btn: 'Xác thực tài liệu',

    // Upload Page
    upload_title: 'Đăng ký Công chứng Tài liệu',
    upload_subtitle: 'Chọn file để tạo mã hash bảo mật và đăng ký trên blockchain. File gốc của bạn sẽ không bị tải lên bất cứ đâu.',
    click_drag: 'Nhấp hoặc kéo thả file vào đây để tải lên',
    support_files: 'Hỗ trợ các định dạng PDF, Word, và Hình ảnh',
    calculating: 'Đang tính toán...',
    upload_success: 'Tài liệu đã được đăng ký thành công trên Blockchain!',
    btn_register: 'Đăng ký tài liệu',
    btn_processing: 'Đang xử lý giao dịch...',

    // Verify Page
    verify_title: 'Xác thực Tài liệu',
    verify_subtitle: 'Tải tài liệu lên để kiểm tra tính xác thực so với sổ cái blockchain.',
    click_drag_verify: 'Nhấp hoặc kéo thả file vào đây để kiểm tra',
    querying: 'Đang tìm kiếm mã hash tài liệu trên blockchain...',
    failed_title: 'Xác thực thất bại',
    results_title: 'Kết quả Xác thực',
    btn_export: 'Xuất Chứng chỉ PDF',
    doc_status: 'Trạng thái Tài liệu',
    timestamp: 'Thời gian thực hiện',
    doc_hash: 'Mã Hash Tài liệu (SHA-256)',
    owner_addr: 'Địa chỉ Người sở hữu ví',
    notary_addr: 'Địa chỉ Công chứng viên',
    
    // Statuses
    status_pending: 'Chờ Công chứng',
    status_notarized: 'Đã Công chứng / Nguyên bản',
    status_rejected: 'Bị Từ chối',

    // Certificate
    cert_title: 'CHỨNG NHẬN TÍNH XÁC THỰC',
    cert_desc: 'Chứng từ này xác nhận rằng tệp kỹ thuật số có dấu vân tay mật mã dưới đây đã được phê duyệt công chứng chính thức và ghi lại trên blockchain.',
    cert_date: 'Ngày Công chứng',
    cert_version: 'Phiên bản Tài liệu',
    cert_owner_sig: 'Chữ ký Người sở hữu',
    cert_notary_sig: 'Chữ ký Công chứng viên',
    cert_verified: 'ĐÃ XÁC THỰC',

    // Notary Portal
    notary_title: 'Cổng Công chứng viên',
    notary_subtitle: 'Xem xét và phê duyệt các yêu cầu công chứng tài liệu đang chờ.',
    doc_hash_label: 'Mã Hash Tài liệu (SHA-256)',
    btn_search: 'Tìm kiếm',
    btn_searching: 'Đang tìm...',
    doc_details: 'Chi tiết Tài liệu',
    upload_time: 'Thời gian tải lên',
    status: 'Trạng thái',
    btn_approve: 'Phê duyệt (Approve)',
    btn_reject: 'Từ chối (Reject)',
    metamask_install: 'Vui lòng cài đặt tiện ích MetaMask',
    notary_required: 'Giao dịch thất bại. Hãy chắc chắn bạn đang kết nối ví Công chứng viên.',
    all_docs_title: 'Danh sách Tài liệu',
    all_docs_subtitle: 'Xem toàn bộ các tài liệu đã đăng ký, đang chờ duyệt hoặc đã công chứng trên Blockchain.',
    no_docs: 'Chưa có tài liệu nào được đăng ký trên Blockchain.',
    doc_list_hash: 'Mã Hash',
    doc_list_owner: 'Người sở hữu',
    doc_list_status: 'Trạng thái',
    doc_list_time: 'Thời gian',
  }
};

interface LanguageContextProps {
  language: Language;
  toggleLanguage: () => void;
  t: (key: keyof typeof translations['en']) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('lang') as Language;
    if (savedLang) setLanguage(savedLang);
  }, []);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'vi' : 'en';
    setLanguage(newLang);
    localStorage.setItem('lang', newLang);
  };

  const t = (key: keyof typeof translations['en']) => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
};
