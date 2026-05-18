# 🛡️ DocuChain Notary - Hệ thống Công chứng số Phi tập trung (dApp)

Hệ thống công chứng và xác thực tài liệu số bảo mật, sử dụng công nghệ Blockchain (Ethereum/Hardhat) kết hợp với Next.js và Tailwind CSS. Hệ thống hoạt động theo cơ chế tạo mã hash (fingerprint) cục bộ trên thiết bị người dùng để đảm bảo tính riêng tư tối đa - tập tin gốc không bao giờ bị tải lên mạng internet.

---

## 🏗️ Kiến trúc Dự án

Dự án được chia thành 2 thư mục chính:
1.  **`smart-contracts`**: Chứa hợp đồng thông minh Solidity, các kịch bản kiểm thử (test) và triển khai (deploy) sử dụng Hardhat.
2.  **`frontend`**: Giao diện người dùng viết bằng Next.js (App Router), Tailwind CSS, tích hợp Ethers.js để tương tác với ví Web3 (MetaMask).

---

## 🛠️ Yêu cầu Hệ thống

Trước khi bắt đầu, hãy đảm bảo máy tính của bạn đã cài đặt:
*   [Node.js](https://nodejs.org/) (Khuyến nghị phiên bản LTS từ 18.x trở lên)
*   Trình duyệt Chrome (hoặc Brave/Edge) đã cài đặt tiện ích mở rộng [MetaMask Wallet](https://metamask.io/).

---

## 🚀 Hướng dẫn Cài đặt & Khởi chạy Chi tiết

Để khởi chạy toàn bộ dự án, bạn cần thực hiện theo đúng thứ tự các bước sau đây.

### Bước 1: Cài đặt và Chạy mạng Blockchain ảo (Hardhat Node)

Mạng Hardhat Node đóng vai trò là một chuỗi khối Ethereum ảo chạy độc lập dưới máy tính của bạn, cung cấp sẵn 20 tài khoản thử nghiệm (mỗi tài khoản có sẵn 10,000 ETH ảo).

1.  Mở một cửa sổ Terminal mới và di chuyển vào thư mục `smart-contracts`:
    ```bash
    cd smart-contracts
    ```
2.  Cài đặt các thư viện liên quan:
    ```bash
    npm install
    ```
3.  Khởi chạy máy chủ Blockchain ảo ngầm (Giữ nguyên Terminal này, không được tắt):
    ```bash
    npx hardhat node
    ```
    *Sau khi chạy thành công, màn hình sẽ hiển thị danh sách 20 tài khoản test kèm Private Key.*

---

### Bước 2: Biên dịch & Triển khai Smart Contract

1.  Mở một **cửa sổ Terminal thứ hai** và di chuyển vào thư mục `smart-contracts`:
    ```bash
    cd smart-contracts
    ```
2.  Biên dịch hợp đồng thông minh Solidity:
    ```bash
    npx hardhat compile
    ```
3.  Deploy hợp đồng thông minh lên mạng lưới ảo vừa bật ở Bước 1:
    ```bash
    npx hardhat run scripts/deploy.js --network localhost
    ```
    *Ghi lại địa chỉ hợp đồng được xuất ra màn hình (Ví dụ: `0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9`).*

4.  Cập nhật file ABI cho Frontend:
    Chương trình đã được cấu hình tự động sao chép file `DigitalNotary.json` từ thư mục `artifacts` của Hardhat sang `frontend/src/lib/DigitalNotary.json`. Nếu cần sao chép thủ công, bạn chạy lệnh sau:
    ```bash
    # Trên Windows (PowerShell):
    Copy-Item artifacts/contracts/DigitalNotary.sol/DigitalNotary.json ../frontend/src/lib/DigitalNotary.json
    ```

---

### Bước 3: Thiết lập & Khởi chạy giao diện Frontend (Next.js)

1.  Mở một **cửa sổ Terminal thứ ba** và di chuyển vào thư mục `frontend`:
    ```bash
    cd frontend
    ```
2.  Cài đặt các thư viện liên quan:
    ```bash
    npm install
    ```
3.  Cấu hình Địa chỉ hợp đồng đã deploy:
    *   Mở file [blockchain.ts](file:///d:/Python/Blockchain/frontend/src/lib/blockchain.ts)
    *   Tìm hằng số `CONTRACT_ADDRESS` ở đầu file và thay thế bằng địa chỉ hợp đồng bạn nhận được ở **Bước 2**:
        ```typescript
        const CONTRACT_ADDRESS = "ĐỊA_CHỈ_HỢP_ĐỒNG_CỦA_BẠN";
        ```
4.  Khởi chạy máy chủ giao diện phát triển (Development Server):
    ```bash
    npm run dev
    ```
5.  Truy cập vào ứng dụng qua trình duyệt bằng địa chỉ:
    *   Mặc định: `http://localhost:3000`
    *   Nếu chạy qua WSL2/Docker: Sử dụng IP mạng ảo được hiển thị ở Terminal (ví dụ: `http://172.23.0.1:3000`).

---

### Bước 4: Thiết lập ví MetaMask để giao dịch

Để tương tác và ký số công chứng, bạn cần kết nối ví MetaMask với mạng ảo Hardhat.

1.  **Nhập tài khoản Công chứng viên ảo (Account #0):**
    *   Mở MetaMask lên, bấm vào biểu tượng Tài khoản ở góc trên -> Chọn **Import Account (Nhập tài khoản)**.
    *   Dán mã khóa bí mật (Private Key) của Account #0 từ Hardhat Node vào:
        `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
    *   Tài khoản này sẽ được hiển thị trên ví của bạn.

2.  **Cấu hình mạng Hardhat Localhost trên MetaMask:**
    *   Bấm vào mục chọn Mạng (ở góc dưới cùng bên cạnh bánh răng cài đặt, hoặc góc trên bên trái tùy giao diện).
    *   Chọn **Thêm mạng (Add Network)** -> **Thêm mạng thủ công (Add a network manually)**.
    *   Nhập các thông tin sau:
        *   **Tên mạng (Network Name):** `Hardhat Localhost`
        *   **URL RPC mới (New RPC URL):** `http://127.0.0.1:8545` *(Hoặc `http://172.23.0.1:8545` nếu dùng WSL2/Docker)*
        *   **Mã chuỗi (Chain ID):** `31337`
        *   **Ký hiệu tiền tệ (Currency Symbol):** `ETH`
    *   Bấm **Save (Lưu)** và chuyển sang mạng vừa tạo.
    *   *Bạn sẽ thấy số dư tài khoản lập tức cập nhật thành **10,000 ETH ảo**.*

---

## 📝 Quy trình Thử nghiệm các Tính năng (End-to-End)

Khi hệ thống đã chạy đầy đủ, bạn có thể thực hiện quy trình sau để kiểm thử:

1.  **Đăng ký tài liệu (`/upload`):**
    *   Vào trang **Tải lên**, chọn hoặc kéo thả một file bất kỳ (ảnh, PDF...).
    *   Nhấn **Đăng ký tài liệu**. Xác nhận giao dịch phí gas rất nhỏ trên MetaMask.
    *   Sau khi đăng ký thành công, trạng thái tài liệu lúc này sẽ là **Chờ Công chứng (Pending)**.

2.  **Xem danh sách tài liệu (`/documents`):**
    *   Vào trang **Lịch sử (History)** để thấy tài liệu bạn vừa đăng ký đã hiển thị ở đầu bảng kèm mã Hash thu gọn và nhãn màu vàng *Chờ công chứng*.
    *   Bấm vào nút **Copy** bên cạnh mã Hash để lưu nó vào bộ nhớ tạm.

3.  **Phê duyệt công chứng (`/notary`):**
    *   Bởi vì bạn đang kết nối ví Account #0 (mặc định là Admin/Công chứng viên duy nhất), bạn có quyền phê duyệt.
    *   Vào trang **Cổng Công chứng**, dán mã Hash vừa copy vào và nhấn **Tìm kiếm**.
    *   Nhấn nút **Phê duyệt (Approve)** và ký giao dịch trên MetaMask để hoàn tất đóng dấu đỏ lên Blockchain.

4.  **Xác thực và Xuất chứng chỉ (`/verify`):**
    *   Vào trang **Xác thực**, kéo thả lại file bạn đã upload lúc đầu vào.
    *   Hệ thống sẽ tính toán mã hash và đối chiếu, ngay lập tức hiển thị nhãn xanh **Đã Công chứng / Nguyên bản**.
    *   Nhấn nút **Xuất Chứng chỉ PDF** để tải về tờ chứng nhận pháp lý điện tử tuyệt đẹp được ký số bằng Blockchain.

---

## 🔒 Các Giải pháp Đặc biệt đã được tích hợp

Dự án này đã giải quyết triệt để các hạn chế bảo mật của trình duyệt khi chạy thử nghiệm trên IP mạng nội bộ (Insecure Context):
1.  **Bỏ qua Web Crypto API bị chặn:** Sử dụng thư viện thuần JavaScript `js-sha256` để băm nhỏ dữ liệu trực tiếp trên trình duyệt kể cả khi không chạy HTTPS.
2.  **Khắc phục lỗi Copy Clipboard:** Tự động phát hiện môi trường bảo mật của trình duyệt và sử dụng kỹ thuật tạo phần tử DOM ảo dự phòng (Fallback) khi API `navigator.clipboard` bị khóa.
3.  **Khắc phục lỗi Xuất PDF:** Thay thế toàn bộ mã màu Tailwind CSS hiện đại (OKLCH/LAB) bằng các màu HEX tiêu chuẩn để tránh làm sập bộ thư viện vẽ PDF `html2canvas`.
