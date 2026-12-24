import { useEffect, useState } from "react";

type Page =
  | "الرئيسية"
  | "الجمعيات"
  | "المشتركين"
  | "الأقساط"
  | "الإيصالات"
  | "التقارير";

type Association = {
  id: number;
  name: string;
  amount: number;
  members: number;
  months: number;
  startDate: string;
};

type Member = {
  id: number;
  associationId: number;
  name: string;
  phone: string;
  turn: number;
};

type PaymentRecord = {
  id: string;
  receiptNumber?: string;
  associationId: number;
  memberId: number;
  month: number;
  paid: boolean;
  paidAt: string;
};

const ASSOC_STORAGE_KEY = "gam3ety_associations_v1";
const MEMBERS_STORAGE_KEY = "gam3ety_members_v1";
const PAYMENTS_STORAGE_KEY = "gam3ety_payments_v1";

const STYLES_CSS = `
  *, *::before, *::after {
    box-sizing: border-box;
  }

  :root {
    --bg-top: #eef4ff;
    --bg-bottom: #f4f6fa;
    --surface: #ffffff;
    --surface-subtle: #f8fafc;
    --sidebar-bg: #0f172a;
    --text-main: #0f172a;
    --text-muted: #64748b;
    --border: #e2e8f0;
    --accent: #1d4ed8;
    --accent-hover: #1e40af;
    --purple-bg: #ede9fe;
    --purple-fg: #5b21b6;
    --blue-bg: #dbeafe;
    --blue-fg: #1d4ed8;
    --green-bg: #dcfce7;
    --green-fg: #15803d;
    --orange-bg: #ffedd5;
    --orange-fg: #c2410c;
    --radius-sm: 10px;
    --radius-md: 16px;
    --shadow-sm: 0 4px 16px rgba(15, 23, 42, 0.04);
    --shadow-md: 0 12px 32px rgba(15, 23, 42, 0.08);
  }

  html, body, #root {
    margin: 0;
    padding: 0;
    min-height: 100vh;
    font-family: 'Tajawal', 'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif;
    color: var(--text-main);
    background:
      radial-gradient(circle at 12% 8%, rgba(29, 78, 216, 0.08), transparent 36%),
      radial-gradient(circle at 88% 18%, rgba(14, 165, 233, 0.08), transparent 34%),
      linear-gradient(180deg, var(--bg-top) 0%, var(--bg-bottom) 42%, #f1f5f9 100%);
  }

  .app {
    display: flex;
    min-height: 100vh;
    width: 100%;
  }

  .sidebar {
    width: 268px;
    flex-shrink: 0;
    background: linear-gradient(180deg, var(--sidebar-bg) 0%, #0b1220 100%);
    color: #e2e8f0;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    border-left: 1px solid rgba(255, 255, 255, 0.06);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 4px 8px 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    margin-bottom: 10px;
  }

  .brand h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    color: #fff;
    line-height: 1.2;
  }

  .brand span {
    font-size: 12px;
    color: #94a3b8;
  }

  .brand-icon {
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    border-radius: 12px;
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
    color: #fff;
    display: grid;
    place-items: center;
    box-shadow: 0 8px 18px rgba(29, 78, 216, 0.35);
  }

  .menu-title {
    font-size: 12px;
    font-weight: 700;
    color: #94a3b8;
    padding: 6px 12px;
    margin-top: 2px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 11px 14px;
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: #cbd5e1;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    text-align: right;
    cursor: pointer;
    transition: background 0.16s ease, color 0.16s ease;
  }

  .menu-item:hover {
    background: rgba(255, 255, 255, 0.07);
    color: #fff;
  }

  .menu-item.selected {
    background: linear-gradient(90deg, rgba(59, 130, 246, 0.24), rgba(29, 78, 216, 0.12));
    color: #fff;
    box-shadow: inset -3px 0 0 #60a5fa;
  }

  .sidebar-bottom {
    margin-top: auto;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .sidebar-bottom > div:last-child {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .sidebar-bottom strong {
    font-size: 13px;
    color: #f8fafc;
    white-space: nowrap;
  }

  .sidebar-bottom span {
    font-size: 11px;
    color: #94a3b8;
    white-space: nowrap;
  }

  .admin-avatar {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    border-radius: 10px;
    background: #1e293b;
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: #93c5fd;
    display: grid;
    place-items: center;
    font-weight: 700;
  }

  .main {
    flex: 1;
    min-width: 0;
    padding: 26px 32px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .topbar h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.2px;
  }

  .topbar p {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--text-muted);
  }

  .admin-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid var(--border);
    font-size: 13px;
    font-weight: 700;
    color: var(--text-main);
    box-shadow: var(--shadow-sm);
  }

  .admin-label span {
    color: #16a34a;
    font-size: 10px;
  }

  .welcome,
  .stat-card,
  .form-card,
  .table-card {
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-sm);
  }

  .welcome {
    padding: 22px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .welcome h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
  }

  .welcome p {
    margin: 6px 0 0;
    font-size: 14px;
    color: var(--text-muted);
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }

  .stat-card {
    padding: 20px;
    min-width: 0;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }

  .stat-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }

  .stat-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    display: grid;
    place-items: center;
    margin-bottom: 14px;
  }

  .stat-icon.purple { background: var(--purple-bg); color: var(--purple-fg); }
  .stat-icon.blue { background: var(--blue-bg); color: var(--blue-fg); }
  .stat-icon.green { background: var(--green-bg); color: var(--green-fg); }
  .stat-icon.orange { background: var(--orange-bg); color: var(--orange-fg); }

  .stat-card p {
    margin: 0 0 8px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-muted);
  }

  .stat-card h2 {
    margin: 0;
    font-size: 26px;
    font-weight: 800;
    line-height: 1.2;
  }

  .stat-card small {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-muted);
  }

  .form-card,
  .table-card {
    padding: 22px 24px;
  }

  .form-heading,
  .table-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
    flex-wrap: wrap;
  }

  .form-heading h2,
  .table-heading h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
  }

  .table-heading p {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--text-muted);
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 14px;
  }

  .form-grid label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    font-weight: 700;
    color: var(--text-main);
  }

  input, select {
    width: 100%;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--surface-subtle);
    color: var(--text-main);
    font-family: inherit;
    font-size: 14px;
    outline: none;
    transition: border-color 0.15s ease, background 0.15s ease;
  }

  .welcome select,
  .table-heading select {
    width: auto;
    min-width: 165px;
    background: #fff;
  }

  input:focus, select:focus {
    border-color: var(--accent);
    background: #fff;
  }

  .form-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 18px;
    flex-wrap: wrap;
  }

  .primary-btn,
  .secondary-btn,
  .close-btn {
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    border-radius: var(--radius-sm);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
    transition: background 0.15s ease, opacity 0.15s ease;
  }

  .primary-btn {
    padding: 10px 18px;
    border: 0;
    background: var(--accent);
    color: #fff;
  }

  .primary-btn:hover:not(:disabled) {
    background: var(--accent-hover);
  }

  .secondary-btn {
    padding: 9px 14px;
    border: 1px solid var(--border);
    background: #fff;
    color: var(--text-main);
  }

  .secondary-btn:hover:not(:disabled) {
    background: var(--surface-subtle);
  }

  .close-btn {
    width: 34px;
    height: 34px;
    border: 1px solid var(--border);
    background: var(--surface-subtle);
    color: var(--text-main);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .table-wrap {
    width: 100%;
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }

  th, td {
    padding: 12px 14px;
    text-align: right;
    border-bottom: 1px solid var(--border);
    vertical-align: middle;
  }

  th {
    font-size: 12px;
    font-weight: 800;
    color: var(--text-muted);
    background: var(--surface-subtle);
  }

  .status {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    background: var(--green-bg);
    color: var(--green-fg);
  }

  .empty {
    text-align: center;
    padding: 42px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .empty h3 {
    margin: 0;
    font-size: 17px;
  }

  .empty p {
    margin: 0 0 8px;
    color: var(--text-muted);
    font-size: 14px;
  }

  footer {
    margin-top: auto;
    padding-top: 12px;
    text-align: center;
    font-size: 12px;
    color: var(--text-muted);
  }

  @media (max-width: 1100px) {
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 820px) {
    .app {
      flex-direction: column;
    }
    .sidebar {
      width: 100%;
      border-left: 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .main {
      padding: 18px 16px;
    }
    .stats {
      grid-template-columns: 1fr;
    }
  }

  @media print {
    .sidebar,
    .topbar,
    .welcome button,
    .welcome select,
    .form-actions,
    .close-btn {
      display: none !important;
    }
    body, #root {
      background: #fff !important;
    }
    .main {
      padding: 0 !important;
    }
  }
`;

function AppIcon({
  name,
  size = 18,
}: {
  name:
    | "home"
    | "associations"
    | "members"
    | "installments"
    | "receipts"
    | "reports"
    | "wallet"
    | "check";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
          <path d="M9.5 20v-6h5v6" />
        </svg>
      );
    case "associations":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M3 10h18" />
          <path d="M9 10v10" />
        </svg>
      );
    case "members":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "installments":
      return (
        <svg {...common}>
          <rect x="2" y="5" width="20" height="14" rx="2.5" />
          <path d="M2 10h20" />
          <path d="M6 15h4" />
        </svg>
      );
    case "receipts":
      return (
        <svg {...common}>
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
          <path d="M9.5 8.5h5" />
          <path d="M9.5 12.5h5" />
          <path d="M9.5 16.5h3" />
        </svg>
      );
    case "reports":
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="M7 16v-5" />
          <path d="M12 16V7" />
          <path d="M17 16v-3" />
        </svg>
      );
    case "wallet":
      return (
        <svg {...common}>
          <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          <path d="M21 12h-6a2 2 0 0 0 0 4h6v-4Z" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.3 2.3 4.7-5.1" />
        </svg>
      );
  }
}

const MENU_PAGES: {
  label: Page;
  icon: Parameters<typeof AppIcon>[0]["name"];
}[] = [
  { label: "الرئيسية", icon: "home" },
  { label: "الجمعيات", icon: "associations" },
  { label: "المشتركين", icon: "members" },
  { label: "الأقساط", icon: "installments" },
  { label: "الإيصالات", icon: "receipts" },
  { label: "التقارير", icon: "reports" },
];

function loadFromStorage<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function buildReceiptNumber(
  index: number,
  assocId: number,
  memberId: number,
  month: number
): string {
  const year = new Date().getFullYear();
  const rawSeq = String(index + 1);
  const seq =
    rawSeq.length >= 4 ? rawSeq : `${"0".repeat(4 - rawSeq.length)}${rawSeq}`;
  const tail = `${String(assocId).slice(-2)}${String(memberId).slice(
    -2
  )}M${month}`;
  return `RCP-${year}-${seq}-${tail}`;
}

function convertArabicDigits(input: string): string {
  const arabicMap: Record<string, string> = {
    "٠": "0",
    "١": "1",
    "٢": "2",
    "٣": "3",
    "٤": "4",
    "٥": "5",
    "٦": "6",
    "٧": "7",
    "٨": "8",
    "٩": "9",
  };
  return input.replace(/[٠-٩]/g, (ch) => arabicMap[ch] || ch);
}

function normalizePhoneForWhatsApp(rawPhone: string): string {
  const converted = convertArabicDigits(rawPhone || "");
  let digits = converted.replace(/\D/g, "");
  if (!digits) return "";

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("01") && digits.length >= 10) {
    return `20${digits.slice(1)}`;
  }
  if (digits.startsWith("1") && digits.length === 10) {
    return `20${digits}`;
  }
  if (digits.startsWith("20") && digits.length >= 11) {
    return digits;
  }
  if (digits.length >= 10 && !digits.startsWith("0")) {
    return digits;
  }

  return "";
}

function openExternalUrl(url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function drawReceiptImage(receipt: {
  receiptNumber: string;
  assocName: string;
  memberName: string;
  memberPhone: string;
  month: number;
  amount: number;
  paidAt: string;
}): Promise<Blob | null> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      resolve(null);
      return;
    }

    ctx.direction = "rtl";
    ctx.textAlign = "right";

    ctx.fillStyle = "#f3f5f9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(36, 36, canvas.width - 72, 92);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Tahoma, Arial, sans-serif";
    ctx.fillText("إيصال سداد قسط — جمعيتي", canvas.width - 68, 92);

    ctx.font = "20px Tahoma, Arial, sans-serif";
    ctx.fillStyle = "#dbeafe";
    ctx.fillText(`رقم: ${receipt.receiptNumber}`, 310, 90);

    const rows: [string, string][] = [
      ["الجمعية", receipt.assocName],
      ["المشترك", `${receipt.memberName} (${receipt.memberPhone})`],
      ["الشهر", `الشهر ${receipt.month}`],
      ["قيمة القسط", `${receipt.amount.toLocaleString("en-US")} جنيه`],
      ["تاريخ الدفع", receipt.paidAt || "—"],
    ];

    let y = 190;
    rows.forEach(([label, value]) => {
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 22px Tahoma, Arial, sans-serif";
      ctx.fillText(`${label}:`, canvas.width - 68, y);

      ctx.fillStyle = "#0f172a";
      ctx.font = "22px Tahoma, Arial, sans-serif";
      ctx.fillText(value, canvas.width - 250, y);

      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(68, y + 22);
      ctx.lineTo(canvas.width - 68, y + 22);
      ctx.stroke();

      y += 58;
    });

    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

function App() {
  const [associations, setAssociations] = useState<Association[]>(() =>
    loadFromStorage<Association>(ASSOC_STORAGE_KEY)
  );
  const [membersList, setMembersList] = useState<Member[]>(() =>
    loadFromStorage<Member>(MEMBERS_STORAGE_KEY)
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const loaded = loadFromStorage<PaymentRecord>(PAYMENTS_STORAGE_KEY);
    let needsNumber = false;
    const normalized = loaded.map((item, idx) => {
      if (item.receiptNumber) return item;
      needsNumber = true;
      return {
        ...item,
        receiptNumber: buildReceiptNumber(
          idx,
          item.associationId,
          item.memberId,
          item.month
        ),
      };
    });
    return needsNumber ? normalized : loaded;
  });

  const [activePage, setActivePage] = useState<Page>("الرئيسية");

  const [showForm, setShowForm] = useState(false);
  const [editingAssocId, setEditingAssocId] = useState<number | null>(null);
  const [assocError, setAssocError] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [members, setMembers] = useState("");
  const [months, setMonths] = useState("");
  const [startDate, setStartDate] = useState("");

  const [showMemberForm, setShowMemberForm] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<number | null>(null);
  const [selectedAssocId, setSelectedAssocId] = useState<string>("");
  const [filterAssocId, setFilterAssocId] = useState<string>("all");
  const [memberName, setMemberName] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberTurn, setMemberTurn] = useState("1");
  const [memberError, setMemberError] = useState("");

  const [paymentAssocId, setPaymentAssocId] = useState<string>("");
  const [paymentMonth, setPaymentMonth] = useState<number>(1);

  const [receiptAssocFilter, setReceiptAssocFilter] = useState<string>("all");
  const [receiptMonthFilter, setReceiptMonthFilter] = useState<string>("all");
  const [printingReceiptId, setPrintingReceiptId] = useState<string>("");
  const [receiptNotice, setReceiptNotice] = useState<string>("");

  const [reportAssocFilter, setReportAssocFilter] = useState<string>("all");

  useEffect(() => {
    try {
      localStorage.setItem(ASSOC_STORAGE_KEY, JSON.stringify(associations));
    } catch {
      // تجاهل أخطاء التخزين المؤقتة
    }
  }, [associations]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(membersList));
    } catch {
      // تجاهل أخطاء التخزين المؤقتة
    }
  }, [membersList]);

  useEffect(() => {
    try {
      localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(payments));
    } catch {
      // تجاهل أخطاء التخزين المؤقتة
    }
  }, [payments]);

  useEffect(() => {
    if (!printingReceiptId) return;
    const handleAfterPrint = () => {
      setPrintingReceiptId("");
    };
    window.addEventListener("afterprint", handleAfterPrint);
    const timer = window.setTimeout(() => {
      window.print();
    }, 60);

    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
      window.clearTimeout(timer);
    };
  }, [printingReceiptId]);

  useEffect(() => {
    if (associations.length === 0) {
      setPaymentAssocId("");
      return;
    }
    const exists = associations.some((a) => String(a.id) === paymentAssocId);
    if (!exists) {
      setPaymentAssocId(String(associations[0].id));
      setPaymentMonth(1);
    }
  }, [associations, paymentAssocId]);

  const totalMembersPlanned = associations.reduce(
    (sum, item) => sum + item.members,
    0
  );
  const totalMonthly = associations.reduce(
    (sum, item) => sum + item.amount * item.members,
    0
  );

  function getAssocMemberCount(assocId: number) {
    return membersList.filter((m) => m.associationId === assocId).length;
  }

  function isAssocFull(assoc: Association) {
    return getAssocMemberCount(assoc.id) >= assoc.members;
  }

  function getFirstAvailableTurn(
    assocId: number,
    maxTurns: number,
    excludeMemberId?: number | null
  ) {
    const taken = new Set(
      membersList
        .filter((m) => m.associationId === assocId && m.id !== excludeMemberId)
        .map((m) => m.turn)
    );
    for (let turn = 1; turn <= maxTurns; turn++) {
      if (!taken.has(turn)) return turn;
    }
    return 1;
  }

  const hasAvailableAssocForNewMember = associations.some(
    (a) => !isAssocFull(a)
  );

  function resetAssociationForm() {
    setEditingAssocId(null);
    setAssocError("");
    setName("");
    setAmount("");
    setMembers("");
    setMonths("");
    setStartDate("");
    setShowForm(false);
  }

  function openCreateAssociationForm() {
    setEditingAssocId(null);
    setAssocError("");
    setName("");
    setAmount("");
    setMembers("");
    setMonths("");
    setStartDate("");
    setShowForm(true);
  }

  function startEditAssociation(item: Association) {
    setEditingAssocId(item.id);
    setAssocError("");
    setName(item.name);
    setAmount(String(item.amount));
    setMembers(String(item.members));
    setMonths(String(item.months));
    setStartDate(item.startDate);
    setShowForm(true);
  }

  function saveAssociation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const nextMembersCount = Number(members);

    if (editingAssocId !== null) {
      const assocMembers = membersList.filter(
        (m) => m.associationId === editingAssocId
      );
      const highestTurn = assocMembers.reduce(
        (max, m) => (m.turn > max ? m.turn : max),
        0
      );

      if (
        nextMembersCount < assocMembers.length ||
        nextMembersCount < highestTurn
      ) {
        setAssocError(
          `لا يمكن تقليل عدد المشتركين إلى ${nextMembersCount} لوجود ${
            assocMembers.length
          } مشترك مسجل وأعلى دور قبض هو الشهر ${Math.max(
            assocMembers.length,
            highestTurn
          )}.`
        );
        return;
      }

      setAssociations((prev) =>
        prev.map((item) =>
          item.id === editingAssocId
            ? {
                ...item,
                name: name.trim(),
                amount: Number(amount),
                members: nextMembersCount,
                months: Number(months),
                startDate,
              }
            : item
        )
      );
      resetAssociationForm();
      return;
    }

    const newAssociation: Association = {
      id: Date.now(),
      name: name.trim(),
      amount: Number(amount),
      members: nextMembersCount,
      months: Number(months),
      startDate,
    };

    setAssociations((prev) => [...prev, newAssociation]);
    resetAssociationForm();
  }

  function deleteAssociation(id: number) {
    setAssociations((prev) => prev.filter((item) => item.id !== id));
    setMembersList((prev) => prev.filter((m) => m.associationId !== id));
    setPayments((prev) => prev.filter((p) => p.associationId !== id));
    if (editingAssocId === id) {
      resetAssociationForm();
    }
  }

  function openMemberForm() {
    const firstAvailableAssoc = associations.find((a) => !isAssocFull(a));
    setEditingMemberId(null);
    if (firstAvailableAssoc) {
      setSelectedAssocId(String(firstAvailableAssoc.id));
      const nextTurn = getFirstAvailableTurn(
        firstAvailableAssoc.id,
        firstAvailableAssoc.members
      );
      setMemberTurn(String(nextTurn));
    } else {
      setSelectedAssocId("");
      setMemberTurn("1");
    }
    setMemberName("");
    setMemberPhone("");
    setMemberError("");
    setShowMemberForm(true);
  }

  function startEditMember(member: Member) {
    setEditingMemberId(member.id);
    setSelectedAssocId(String(member.associationId));
    setMemberName(member.name);
    setMemberPhone(member.phone);
    setMemberTurn(String(member.turn));
    setMemberError("");
    setShowMemberForm(true);
  }

  function closeMemberForm() {
    setEditingMemberId(null);
    setMemberName("");
    setMemberPhone("");
    setMemberTurn("1");
    setMemberError("");
    setShowMemberForm(false);
  }

  function saveMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedAssocId) return;

    const assocId = Number(selectedAssocId);
    const targetAssoc = associations.find((a) => a.id === assocId);
    const turnNumber = Number(memberTurn);

    if (!targetAssoc) return;

    if (turnNumber < 1 || turnNumber > targetAssoc.members) {
      setMemberError(
        `دور القبض يجب أن يكون بين 1 و ${targetAssoc.members} حسب عدد المشتركين المسموح في الجمعية.`
      );
      return;
    }

    const existingCountInTarget = membersList.filter(
      (m) => m.associationId === assocId && m.id !== editingMemberId
    ).length;

    const isAddingToNewAssoc =
      editingMemberId === null ||
      membersList.find((m) => m.id === editingMemberId)?.associationId !==
        assocId;

    if (isAddingToNewAssoc && existingCountInTarget >= targetAssoc.members) {
      setMemberError(
        `عدد المشتركين في جمعية "${targetAssoc.name}" اكتمل (${targetAssoc.members}/${targetAssoc.members}). لا يمكن إضافة مشترك جديد.`
      );
      return;
    }

    const duplicateMember = membersList.find(
      (m) =>
        m.associationId === assocId &&
        m.turn === turnNumber &&
        m.id !== editingMemberId
    );

    if (duplicateMember) {
      setMemberError(
        `الدور رقم ${turnNumber} محجوز بالفعل للمشترك "${duplicateMember.name}" في هذه الجمعية. اختر شهراً آخر.`
      );
      return;
    }

    if (editingMemberId !== null) {
      const previousMember = membersList.find((m) => m.id === editingMemberId);
      setMembersList((prev) =>
        prev.map((m) =>
          m.id === editingMemberId
            ? {
                ...m,
                associationId: assocId,
                name: memberName.trim(),
                phone: memberPhone.trim(),
                turn: turnNumber,
              }
            : m
        )
      );

      if (previousMember && previousMember.associationId !== assocId) {
        setPayments((prev) =>
          prev.map((p) =>
            p.memberId === editingMemberId
              ? {
                  ...p,
                  id: `${assocId}-${editingMemberId}-${p.month}`,
                  associationId: assocId,
                }
              : p
          )
        );
      }

      closeMemberForm();
      return;
    }

    const newMember: Member = {
      id: Date.now(),
      associationId: assocId,
      name: memberName.trim(),
      phone: memberPhone.trim(),
      turn: turnNumber,
    };

    setMembersList((prev) => [...prev, newMember]);
    closeMemberForm();
  }

  function deleteMember(id: number) {
    setMembersList((prev) => prev.filter((m) => m.id !== id));
    setPayments((prev) => prev.filter((p) => p.memberId !== id));
    if (editingMemberId === id) {
      closeMemberForm();
    }
  }

  function getPaymentRecord(assocId: number, memberId: number, month: number) {
    const key = `${assocId}-${memberId}-${month}`;
    return payments.find((p) => p.id === key);
  }

  function togglePayment(assocId: number, memberId: number, month: number) {
    const key = `${assocId}-${memberId}-${month}`;
    const today = new Date().toISOString().split("T")[0];

    setPayments((prev) => {
      const existing = prev.find((p) => p.id === key);
      if (!existing) {
        const nextReceiptNumber = buildReceiptNumber(
          prev.length,
          assocId,
          memberId,
          month
        );
        return [
          ...prev,
          {
            id: key,
            receiptNumber: nextReceiptNumber,
            associationId: assocId,
            memberId,
            month,
            paid: true,
            paidAt: today,
          },
        ];
      }
      return prev.map((p) =>
        p.id === key
          ? {
              ...p,
              receiptNumber:
                p.receiptNumber ||
                buildReceiptNumber(prev.length, assocId, memberId, month),
              paid: !p.paid,
              paidAt: !p.paid ? today : "",
            }
          : p
      );
    });
  }

  const filteredMembers =
    filterAssocId === "all"
      ? membersList
      : membersList.filter((m) => m.associationId === Number(filterAssocId));

  function getAssociationName(assocId: number) {
    const found = associations.find((a) => a.id === assocId);
    return found ? found.name : "جمعية محذوفة";
  }

  const currentPaymentAssoc =
    associations.find((a) => String(a.id) === paymentAssocId) || null;
  const currentAssocMembers = currentPaymentAssoc
    ? membersList
        .filter((m) => m.associationId === currentPaymentAssoc.id)
        .slice()
        .sort((a, b) => a.turn - b.turn)
    : [];

  const monthsOptions: number[] = [];
  if (currentPaymentAssoc) {
    for (let i = 1; i <= currentPaymentAssoc.months; i++) {
      monthsOptions.push(i);
    }
  }

  const paidCount = currentPaymentAssoc
    ? currentAssocMembers.filter((m) => {
        const rec = getPaymentRecord(
          currentPaymentAssoc.id,
          m.id,
          paymentMonth
        );
        return rec ? rec.paid : false;
      }).length
    : 0;

  const collectedAmount = currentPaymentAssoc
    ? paidCount * currentPaymentAssoc.amount
    : 0;
  const expectedAmount = currentPaymentAssoc
    ? currentAssocMembers.length * currentPaymentAssoc.amount
    : 0;
  const remainingAmount = expectedAmount - collectedAmount;
  const winnerMember = currentPaymentAssoc
    ? currentAssocMembers.find((m) => m.turn === paymentMonth) || null
    : null;

  const paidReceipts = payments
    .filter((p) => p.paid)
    .filter((p) =>
      receiptAssocFilter === "all"
        ? true
        : p.associationId === Number(receiptAssocFilter)
    )
    .filter((p) =>
      receiptMonthFilter === "all"
        ? true
        : p.month === Number(receiptMonthFilter)
    )
    .map((p, idx) => {
      const assoc = associations.find((a) => a.id === p.associationId);
      const member = membersList.find((m) => m.id === p.memberId);
      const rawPhone = member ? member.phone : "";
      const whatsappPhone = normalizePhoneForWhatsApp(rawPhone);
      return {
        record: p,
        receiptNumber:
          p.receiptNumber ||
          buildReceiptNumber(idx, p.associationId, p.memberId, p.month),
        assocName: assoc ? assoc.name : "جمعية محذوفة",
        amount: assoc ? assoc.amount : 0,
        memberName: member ? member.name : "مشترك محذوف",
        memberPhone: rawPhone || "—",
        whatsappPhone,
      };
    });

  const maxMonthsForReceipt = associations.reduce(
    (max, a) => (a.months > max ? a.months : max),
    1
  );
  const receiptMonthsOptions: number[] = [];
  for (let i = 1; i <= maxMonthsForReceipt; i++) {
    receiptMonthsOptions.push(i);
  }

  const receiptsTotalAmount = paidReceipts.reduce(
    (sum, r) => sum + r.amount,
    0
  );

  const reportAssociations =
    reportAssocFilter === "all"
      ? associations
      : associations.filter((a) => a.id === Number(reportAssocFilter));

  const reportRows = reportAssociations.map((assoc) => {
    const assocMembers = membersList
      .filter((m) => m.associationId === assoc.id)
      .slice()
      .sort((a, b) => a.turn - b.turn);

    const plannedTotal = assoc.amount * assoc.members * assoc.months;
    const paidRecordsForAssoc = payments.filter(
      (p) => p.associationId === assoc.id && p.paid
    );
    const collectedTotal = paidRecordsForAssoc.length * assoc.amount;
    const remainingTotal = Math.max(0, plannedTotal - collectedTotal);
    const collectionRate =
      plannedTotal > 0
        ? Math.min(100, Math.round((collectedTotal / plannedTotal) * 100))
        : 0;

    const monthsSchedule = Array.from({ length: assoc.months }, (_, idx) => {
      const m = idx + 1;
      const winner = assocMembers.find((mem) => mem.turn === m) || null;
      const paidForMonth = assocMembers.filter((mem) => {
        const rec = getPaymentRecord(assoc.id, mem.id, m);
        return rec ? rec.paid : false;
      }).length;
      return {
        month: m,
        winnerName: winner ? winner.name : "غير محدد",
        paidCount: paidForMonth,
        totalMembers: assocMembers.length,
      };
    });

    return {
      assoc,
      registeredCount: assocMembers.length,
      plannedTotal,
      collectedTotal,
      remainingTotal,
      collectionRate,
      monthsSchedule,
      members: assocMembers,
    };
  });

  const reportTotalPlanned = reportRows.reduce(
    (sum, r) => sum + r.plannedTotal,
    0
  );
  const reportTotalCollected = reportRows.reduce(
    (sum, r) => sum + r.collectedTotal,
    0
  );
  const reportTotalRemaining = reportRows.reduce(
    (sum, r) => sum + r.remainingTotal,
    0
  );
  const reportOverallRate =
    reportTotalPlanned > 0
      ? Math.min(
          100,
          Math.round((reportTotalCollected / reportTotalPlanned) * 100)
        )
      : 0;

  function exportReportCsv() {
    const headers = [
      "الجمعية",
      "المشتركون المسجلون",
      "العدد المخطط",
      "قيمة القسط",
      "المدة (شهر)",
      "إجمالي الجمعية",
      "المحصّل",
      "المتبقي",
      "نسبة التحصيل (%)",
    ];

    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...reportRows.map((r) =>
        [
          r.assoc.name,
          r.registeredCount,
          r.assoc.members,
          r.assoc.amount,
          r.assoc.months,
          r.plannedTotal,
          r.collectedTotal,
          r.remainingTotal,
          r.collectionRate,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    const csvContent = "\uFEFF" + lines.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gam3ety-report-${
      new Date().toISOString().split("T")[0]
    }.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function sendReceiptImageToWhatsApp(
    receipt: (typeof paidReceipts)[number]
  ) {
    setReceiptNotice("");

    if (!receipt.whatsappPhone) {
      setReceiptNotice(
        `رقم الهاتف المسجل للمشترك "${receipt.memberName}" (${receipt.memberPhone}) غير مكتمل للربط التلقائي بواتساب.`
      );
      return;
    }

    const payload = {
      receiptNumber: receipt.receiptNumber,
      assocName: receipt.assocName,
      memberName: receipt.memberName,
      memberPhone: receipt.memberPhone,
      month: receipt.record.month,
      amount: receipt.amount,
      paidAt: receipt.record.paidAt,
    };

    const blob = await drawReceiptImage(payload);
    const fileName = `${receipt.receiptNumber}.png`;

    if (blob) {
      const file = new File([blob], fileName, { type: "image/png" });
      const nav = navigator as Navigator & {
        canShare?: (data: { files?: File[] }) => boolean;
        share?: (data: {
          files?: File[];
          title?: string;
          text?: string;
        }) => Promise<void>;
      };

      if (nav.canShare && nav.share && nav.canShare({ files: [file] })) {
        try {
          await nav.share({
            files: [file],
            title: `إيصال ${receipt.receiptNumber}`,
          });
          return;
        } catch {
          // نكمل بالتنزيل + فتح واتساب إذا تم إلغاء المشاركة
        }
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    const waUrl = `https://api.whatsapp.com/send?phone=${receipt.whatsappPhone}`;
    openExternalUrl(waUrl);
    setReceiptNotice(
      `تم حفظ الصورة (${fileName}) وفتح شات +${receipt.whatsappPhone} — ارفق الصورة من التنزيلات (واتساب ويب لا يدعم إرفاق الصور تلقائياً من الرابط).`
    );
  }

  const selectedAssocObj = associations.find(
    (a) => String(a.id) === selectedAssocId
  );
  const selectedAssocIsFullForNew =
    selectedAssocObj && editingMemberId === null
      ? isAssocFull(selectedAssocObj)
      : false;

  const turnOptions: number[] = [];
  if (selectedAssocObj) {
    for (let t = 1; t <= selectedAssocObj.members; t++) {
      turnOptions.push(t);
    }
  }

  const takenTurnsMap = new Map<number, string>();
  if (selectedAssocObj) {
    membersList
      .filter(
        (m) =>
          m.associationId === selectedAssocObj.id && m.id !== editingMemberId
      )
      .forEach((m) => takenTurnsMap.set(m.turn, m.name));
  }

  return (
    <div className="app" dir="rtl">
      <style>{STYLES_CSS}</style>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <AppIcon name="wallet" size={22} />
          </div>
          <div>
            <h2>جمعيتي</h2>
            <span>إدارة الجمعيات المالية</span>
          </div>
        </div>

        <div className="menu-title">القائمة الرئيسية</div>

        {MENU_PAGES.map((page) => (
          <button
            key={page.label}
            className={`menu-item ${
              activePage === page.label ? "selected" : ""
            }`}
            onClick={() => {
              setActivePage(page.label);
              resetAssociationForm();
              closeMemberForm();
              setReceiptNotice("");
            }}
          >
            <AppIcon name={page.icon} size={18} />
            {page.label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="admin-avatar">م</div>
          <div>
            <strong>مدير النظام</strong>
            <span>المسؤول الرئيسي</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{activePage === "الرئيسية" ? "لوحة التحكم" : activePage}</h1>
            <p>أهلاً بك في نظام إدارة جمعيتي</p>
          </div>
          <div className="admin-label">
            مدير النظام <span>●</span>
          </div>
        </header>

        {activePage === "الرئيسية" || activePage === "الجمعيات" ? (
          <>
            <section className="welcome">
              <div>
                <h2>أهلاً بك في جمعيتي</h2>
                <p>تابع جمعياتك ومشتركينك وأقساطك من مكان واحد.</p>
              </div>
              <button
                className="primary-btn"
                onClick={openCreateAssociationForm}
              >
                + إنشاء جمعية جديدة
              </button>
            </section>

            <section className="stats">
              <div className="stat-card">
                <div className="stat-icon purple">
                  <AppIcon name="associations" size={20} />
                </div>
                <p>الجمعيات النشطة</p>
                <h2>{associations.length}</h2>
              </div>
              <div className="stat-card">
                <div className="stat-icon blue">
                  <AppIcon name="members" size={20} />
                </div>
                <p>المشتركين المسجلين</p>
                <h2>
                  {membersList.length} <small>/ {totalMembersPlanned}</small>
                </h2>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">
                  <AppIcon name="wallet" size={20} />
                </div>
                <p>إجمالي الأقساط الشهرية</p>
                <h2>
                  {totalMonthly.toLocaleString("en-US")} <small>جنيه</small>
                </h2>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange">
                  <AppIcon name="receipts" size={20} />
                </div>
                <p>إجمالي الجمعيات</p>
                <h2>{associations.length}</h2>
              </div>
            </section>

            {showForm && (
              <section className="form-card">
                <div className="form-heading">
                  <h2>
                    {editingAssocId !== null
                      ? "تعديل الجمعية"
                      : "إنشاء جمعية جديدة"}
                  </h2>
                  <button className="close-btn" onClick={resetAssociationForm}>
                    ✕
                  </button>
                </div>

                {assocError && (
                  <div
                    role="alert"
                    style={{
                      marginBottom: "14px",
                      padding: "10px 14px",
                      borderRadius: "var(--radius-sm)",
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    {assocError}
                  </div>
                )}

                <form onSubmit={saveAssociation}>
                  <div className="form-grid">
                    <label>
                      اسم الجمعية
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="مثال: جمعية الموظفين"
                      />
                    </label>
                    <label>
                      قيمة القسط الشهري (جنيه)
                      <input
                        required
                        type="number"
                        min="1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="1000"
                      />
                    </label>
                    <label>
                      عدد المشتركين
                      <input
                        required
                        type="number"
                        min="2"
                        value={members}
                        onChange={(e) => {
                          setMembers(e.target.value);
                          setAssocError("");
                        }}
                        placeholder="10"
                      />
                    </label>
                    <label>
                      مدة الجمعية بالشهور
                      <input
                        required
                        type="number"
                        min="1"
                        value={months}
                        onChange={(e) => setMonths(e.target.value)}
                        placeholder="10"
                      />
                    </label>
                    <label>
                      تاريخ بداية الجمعية
                      <input
                        required
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </label>
                  </div>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={resetAssociationForm}
                    >
                      إلغاء
                    </button>
                    <button type="submit" className="primary-btn">
                      {editingAssocId !== null
                        ? "حفظ التعديلات"
                        : "حفظ الجمعية"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="table-card">
              <div className="table-heading">
                <div>
                  <h2>الجمعيات الخاصة بي</h2>
                  <p>عرض وإدارة جميع الجمعيات</p>
                </div>
                <button
                  className="secondary-btn"
                  onClick={openCreateAssociationForm}
                >
                  + جمعية جديدة
                </button>
              </div>

              {associations.length === 0 ? (
                <div className="empty">
                  <div>
                    <AppIcon name="associations" size={28} />
                  </div>
                  <h3>لسه مفيش جمعيات</h3>
                  <p>ابدأ بإنشاء أول جمعية ليك على جمعيتي.</p>
                  <button
                    className="primary-btn"
                    onClick={openCreateAssociationForm}
                  >
                    إنشاء أول جمعية
                  </button>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>اسم الجمعية</th>
                        <th>القسط الشهري</th>
                        <th>المشتركون</th>
                        <th>المدة</th>
                        <th>تاريخ البداية</th>
                        <th>الحالة</th>
                        <th>إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {associations.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.name}</strong>
                          </td>
                          <td>{item.amount.toLocaleString("en-US")} جنيه</td>
                          <td>
                            {getAssocMemberCount(item.id)} / {item.members}
                          </td>
                          <td>{item.months} شهر</td>
                          <td>{item.startDate}</td>
                          <td>
                            <span className="status">
                              {isAssocFull(item) ? "مكتملة" : "محفوظ محلياً"}
                            </span>
                          </td>
                          <td>
                            <div
                              style={{
                                display: "flex",
                                gap: "8px",
                                flexWrap: "wrap",
                              }}
                            >
                              <button
                                type="button"
                                className="secondary-btn"
                                onClick={() => startEditAssociation(item)}
                              >
                                تعديل
                              </button>
                              <button
                                type="button"
                                className="secondary-btn"
                                onClick={() => deleteAssociation(item.id)}
                              >
                                حذف
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : activePage === "المشتركين" ? (
          <>
            <section className="welcome">
              <div>
                <h2>إدارة المشتركين</h2>
                <p>أضف المشتركين واربط كل واحد بجمعيته ودوره في القبض.</p>
              </div>
              <button
                className="primary-btn"
                disabled={
                  associations.length === 0 || !hasAvailableAssocForNewMember
                }
                onClick={openMemberForm}
              >
                + إضافة مشترك جديد
              </button>
            </section>

            {associations.length > 0 && !hasAvailableAssocForNewMember && (
              <div
                role="status"
                style={{
                  padding: "12px 16px",
                  borderRadius: "var(--radius-sm)",
                  background: "#fffbeb",
                  border: "1px solid #fde68a",
                  color: "#92400e",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                اكتمل عدد المشتركين في جميع الجمعيات المسجلة. يمكنك تعديل
                المشتركين الحاليين أو زيادة عدد الجمعية من صفحة الجمعيات.
              </div>
            )}

            {showMemberForm && (
              <section className="form-card">
                <div className="form-heading">
                  <h2>
                    {editingMemberId !== null
                      ? "تعديل بيانات المشترك"
                      : "إضافة مشترك جديد"}
                  </h2>
                  <button className="close-btn" onClick={closeMemberForm}>
                    ✕
                  </button>
                </div>

                {(memberError || selectedAssocIsFullForNew) && (
                  <div
                    role="alert"
                    style={{
                      marginBottom: "14px",
                      padding: "10px 14px",
                      borderRadius: "var(--radius-sm)",
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    {memberError ||
                      `عدد المشتركين في جمعية "${selectedAssocObj?.name}" اكتمل (${selectedAssocObj?.members}/${selectedAssocObj?.members}).`}
                  </div>
                )}

                <form onSubmit={saveMember}>
                  <div className="form-grid">
                    <label>
                      الجمعية
                      <select
                        required
                        value={selectedAssocId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setSelectedAssocId(nextId);
                          setMemberError("");
                          const nextAssoc = associations.find(
                            (a) => String(a.id) === nextId
                          );
                          if (nextAssoc && editingMemberId === null) {
                            const nextTurn = getFirstAvailableTurn(
                              nextAssoc.id,
                              nextAssoc.members
                            );
                            setMemberTurn(String(nextTurn));
                          }
                        }}
                      >
                        {associations.map((a) => {
                          const count = getAssocMemberCount(a.id);
                          const full = count >= a.members;
                          return (
                            <option
                              key={a.id}
                              value={a.id}
                              disabled={editingMemberId === null && full}
                            >
                              {a.name} ({count}/{a.members} مشترك
                              {full ? " - مكتملة" : ""})
                            </option>
                          );
                        })}
                      </select>
                    </label>
                    <label>
                      اسم المشترك
                      <input
                        required
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                        placeholder="مثال: أحمد محمد"
                      />
                    </label>
                    <label>
                      رقم الهاتف
                      <input
                        required
                        value={memberPhone}
                        onChange={(e) => setMemberPhone(e.target.value)}
                        placeholder="01xxxxxxxxx"
                      />
                    </label>
                    <label>
                      ترتيب القبض (الشهر)
                      <select
                        required
                        value={memberTurn}
                        onChange={(e) => {
                          setMemberTurn(e.target.value);
                          setMemberError("");
                        }}
                      >
                        {turnOptions.map((t) => {
                          const takenBy = takenTurnsMap.get(t);
                          return (
                            <option
                              key={t}
                              value={t}
                              disabled={Boolean(takenBy)}
                            >
                              الشهر {t}
                              {takenBy ? ` (محجوز: ${takenBy})` : ""}
                            </option>
                          );
                        })}
                      </select>
                    </label>
                  </div>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={closeMemberForm}
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="primary-btn"
                      disabled={selectedAssocIsFullForNew}
                    >
                      {editingMemberId !== null
                        ? "حفظ التعديلات"
                        : "حفظ المشترك"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="table-card">
              <div className="table-heading">
                <div>
                  <h2>قائمة المشتركين</h2>
                  <p>إجمالي المعروض: {filteredMembers.length} مشترك</p>
                </div>
                {associations.length > 0 && (
                  <select
                    value={filterAssocId}
                    onChange={(e) => setFilterAssocId(e.target.value)}
                  >
                    <option value="all">كل الجمعيات</option>
                    {associations.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {associations.length === 0 ? (
                <div className="empty">
                  <div>
                    <AppIcon name="associations" size={28} />
                  </div>
                  <h3>لا توجد جمعيات بعد</h3>
                  <p>أنشئ جمعية أولاً لكي تتمكن من إضافة المشتركين فيها.</p>
                  <button
                    className="primary-btn"
                    onClick={() => setActivePage("الجمعيات")}
                  >
                    الانتقال للجمعيات
                  </button>
                </div>
              ) : filteredMembers.length === 0 ? (
                <div className="empty">
                  <div>
                    <AppIcon name="members" size={28} />
                  </div>
                  <h3>لسه مفيش مشتركين</h3>
                  <p>ابدأ بإضافة أول مشترك في الجمعية.</p>
                  <button
                    className="primary-btn"
                    disabled={!hasAvailableAssocForNewMember}
                    onClick={openMemberForm}
                  >
                    إضافة أول مشترك
                  </button>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>اسم المشترك</th>
                        <th>رقم الهاتف</th>
                        <th>الجمعية</th>
                        <th>دور القبض</th>
                        <th>إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMembers
                        .slice()
                        .sort((a, b) => a.turn - b.turn)
                        .map((member) => (
                          <tr key={member.id}>
                            <td>
                              <strong>{member.name}</strong>
                            </td>
                            <td>{member.phone}</td>
                            <td>{getAssociationName(member.associationId)}</td>
                            <td>
                              <span className="status">
                                الشهر {member.turn}
                              </span>
                            </td>
                            <td>
                              <div
                                style={{
                                  display: "flex",
                                  gap: "8px",
                                  flexWrap: "wrap",
                                }}
                              >
                                <button
                                  type="button"
                                  className="secondary-btn"
                                  onClick={() => startEditMember(member)}
                                >
                                  تعديل
                                </button>
                                <button
                                  type="button"
                                  className="secondary-btn"
                                  onClick={() => deleteMember(member.id)}
                                >
                                  حذف
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : activePage === "الأقساط" ? (
          <>
            <section className="welcome">
              <div>
                <h2>متابعة الأقساط الشهرية</h2>
                <p>سجّل المدفوعات وتابع المتبقي والمستحق للقبض لكل شهر.</p>
              </div>
              {associations.length > 0 && (
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <select
                    value={paymentAssocId}
                    onChange={(e) => {
                      setPaymentAssocId(e.target.value);
                      setPaymentMonth(1);
                    }}
                  >
                    {associations.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={paymentMonth}
                    onChange={(e) => setPaymentMonth(Number(e.target.value))}
                  >
                    {monthsOptions.map((m) => (
                      <option key={m} value={m}>
                        الشهر {m}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>

            {!currentPaymentAssoc ? (
              <section className="table-card empty">
                <div>
                  <AppIcon name="associations" size={28} />
                </div>
                <h3>لا توجد جمعيات بعد</h3>
                <p>أنشئ جمعية وأضف مشتركين لبدء متابعة الأقساط.</p>
                <button
                  className="primary-btn"
                  onClick={() => setActivePage("الجمعيات")}
                >
                  الانتقال للجمعيات
                </button>
              </section>
            ) : (
              <>
                <section className="stats">
                  <div className="stat-card">
                    <div className="stat-icon green">
                      <AppIcon name="check" size={20} />
                    </div>
                    <p>إجمالي المحصّل (الشهر {paymentMonth})</p>
                    <h2>
                      {collectedAmount.toLocaleString("en-US")}{" "}
                      <small>جنيه</small>
                    </h2>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon orange">
                      <AppIcon name="installments" size={20} />
                    </div>
                    <p>المتبقي للتحصيل</p>
                    <h2>
                      {remainingAmount.toLocaleString("en-US")}{" "}
                      <small>جنيه</small>
                    </h2>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon blue">
                      <AppIcon name="members" size={20} />
                    </div>
                    <p>عدد الدافعين</p>
                    <h2>
                      {paidCount} <small>/ {currentAssocMembers.length}</small>
                    </h2>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon purple">
                      <AppIcon name="wallet" size={20} />
                    </div>
                    <p>المستحق للقبض (الشهر {paymentMonth})</p>
                    <h2 style={{ fontSize: "20px" }}>
                      {winnerMember ? winnerMember.name : "غير محدد"}
                    </h2>
                  </div>
                </section>

                <section className="table-card">
                  <div className="table-heading">
                    <div>
                      <h2>
                        كشف أقساط {currentPaymentAssoc.name} - الشهر{" "}
                        {paymentMonth}
                      </h2>
                      <p>
                        قيمة القسط:{" "}
                        {currentPaymentAssoc.amount.toLocaleString("en-US")}{" "}
                        جنيه
                      </p>
                    </div>
                  </div>

                  {currentAssocMembers.length === 0 ? (
                    <div className="empty">
                      <div>
                        <AppIcon name="members" size={28} />
                      </div>
                      <h3>لا يوجد مشتركين في هذه الجمعية</h3>
                      <p>أضف مشتركين أولاً لتتمكن من تسجيل الأقساط.</p>
                      <button
                        className="primary-btn"
                        onClick={() => setActivePage("المشتركين")}
                      >
                        الانتقال للمشتركين
                      </button>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>المشترك</th>
                            <th>رقم الهاتف</th>
                            <th>دور القبض</th>
                            <th>قيمة القسط</th>
                            <th>الحالة</th>
                            <th>تاريخ الدفع</th>
                            <th>إجراء</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentAssocMembers.map((member) => {
                            const rec = getPaymentRecord(
                              currentPaymentAssoc.id,
                              member.id,
                              paymentMonth
                            );
                            const isPaid = rec ? rec.paid : false;
                            return (
                              <tr key={member.id}>
                                <td>
                                  <strong>{member.name}</strong>
                                  {member.turn === paymentMonth && (
                                    <span
                                      style={{
                                        marginRight: "8px",
                                        fontSize: "11px",
                                        padding: "2px 8px",
                                        borderRadius: "999px",
                                        background: "var(--purple-bg)",
                                        color: "var(--purple-fg)",
                                        fontWeight: 700,
                                      }}
                                    >
                                      قبض الشهر
                                    </span>
                                  )}
                                </td>
                                <td>{member.phone}</td>
                                <td>الشهر {member.turn}</td>
                                <td>
                                  {currentPaymentAssoc.amount.toLocaleString(
                                    "en-US"
                                  )}{" "}
                                  جنيه
                                </td>
                                <td>
                                  <span
                                    className="status"
                                    style={
                                      isPaid
                                        ? undefined
                                        : {
                                            background: "#fee2e2",
                                            color: "#b91c1c",
                                          }
                                    }
                                  >
                                    {isPaid ? "مدفوع" : "غير مدفوع"}
                                  </span>
                                </td>
                                <td>{isPaid && rec ? rec.paidAt : "—"}</td>
                                <td>
                                  <button
                                    type="button"
                                    className={
                                      isPaid ? "secondary-btn" : "primary-btn"
                                    }
                                    onClick={() =>
                                      togglePayment(
                                        currentPaymentAssoc.id,
                                        member.id,
                                        paymentMonth
                                      )
                                    }
                                  >
                                    {isPaid ? "إلغاء الدفع" : "تأكيد الدفع"}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        ) : activePage === "الإيصالات" ? (
          <>
            <section className="welcome">
              <div>
                <h2>الإيصالات المالية</h2>
                <p>
                  إيصالات الأقساط المؤكدة مع مشاركة الصورة مباشرة على الموبايل
                  أو فتح الشات على الويب.
                </p>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <select
                  value={receiptAssocFilter}
                  onChange={(e) => setReceiptAssocFilter(e.target.value)}
                >
                  <option value="all">كل الجمعيات</option>
                  {associations.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <select
                  value={receiptMonthFilter}
                  onChange={(e) => setReceiptMonthFilter(e.target.value)}
                >
                  <option value="all">كل الشهور</option>
                  {receiptMonthsOptions.map((m) => (
                    <option key={m} value={m}>
                      الشهر {m}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {receiptNotice && (
              <div
                role="status"
                style={{
                  padding: "12px 16px",
                  borderRadius: "var(--radius-sm)",
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  color: "#1d4ed8",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                {receiptNotice}
              </div>
            )}

            <section className="stats">
              <div className="stat-card">
                <div className="stat-icon blue">
                  <AppIcon name="receipts" size={20} />
                </div>
                <p>عدد الإيصالات</p>
                <h2>{paidReceipts.length}</h2>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">
                  <AppIcon name="wallet" size={20} />
                </div>
                <p>إجمالي قيمة الإيصالات</p>
                <h2>
                  {receiptsTotalAmount.toLocaleString("en-US")}{" "}
                  <small>جنيه</small>
                </h2>
              </div>
            </section>

            {paidReceipts.length === 0 ? (
              <section className="table-card empty">
                <div>
                  <AppIcon name="receipts" size={28} />
                </div>
                <h3>لا توجد إيصالات مؤكدة بعد</h3>
                <p>
                  ادخل صفحة الأقساط وأكّد دفع قسط لأحد المشتركين ليظهر إيصاله
                  هنا.
                </p>
                <button
                  className="primary-btn"
                  onClick={() => setActivePage("الأقساط")}
                >
                  الانتقال للأقساط
                </button>
              </section>
            ) : (
              <section
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: "16px",
                }}
              >
                {paidReceipts.map((receipt) => {
                  const isPrinting = printingReceiptId === receipt.record.id;
                  return (
                    <article
                      key={receipt.record.id}
                      className={`table-card receipt-card ${
                        isPrinting ? "printing-receipt" : ""
                      }`}
                    >
                      <div
                        className="table-heading"
                        style={{ marginBottom: "12px" }}
                      >
                        <div>
                          <h2 style={{ fontSize: "16px" }}>إيصال سداد قسط</h2>
                          <p>رقم: {receipt.receiptNumber}</p>
                        </div>
                        <span className="status">مدفوع</span>
                      </div>

                      <div style={{ fontSize: "14px", lineHeight: 1.9 }}>
                        <div>
                          <strong>الجمعية:</strong> {receipt.assocName}
                        </div>
                        <div>
                          <strong>المشترك:</strong> {receipt.memberName} (
                          {receipt.memberPhone})
                        </div>
                        <div>
                          <strong>واتساب المرتبط:</strong>{" "}
                          {receipt.whatsappPhone
                            ? `+${receipt.whatsappPhone}`
                            : "غير مكتمل"}
                        </div>
                        <div>
                          <strong>الشهر:</strong> الشهر {receipt.record.month}
                        </div>
                        <div>
                          <strong>القيمة:</strong>{" "}
                          {receipt.amount.toLocaleString("en-US")} جنيه
                        </div>
                        <div>
                          <strong>تاريخ الدفع:</strong>{" "}
                          {receipt.record.paidAt || "—"}
                        </div>
                      </div>

                      <div
                        className="form-actions"
                        style={{ marginTop: "14px" }}
                      >
                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() =>
                            setPrintingReceiptId(receipt.record.id)
                          }
                        >
                          طباعة الإيصال
                        </button>
                        <button
                          type="button"
                          className="primary-btn"
                          style={{ background: "#16a34a" }}
                          disabled={!receipt.whatsappPhone}
                          onClick={() => sendReceiptImageToWhatsApp(receipt)}
                        >
                          واتساب (صورة)
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        ) : (
          <>
            <section className="welcome">
              <div>
                <h2>التقارير المالية</h2>
                <p>متابعة التحصيل، نسب الإنجاز، وجدول أدوار القبض لكل جمعية.</p>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {associations.length > 0 && (
                  <select
                    value={reportAssocFilter}
                    onChange={(e) => setReportAssocFilter(e.target.value)}
                  >
                    <option value="all">كل الجمعيات</option>
                    {associations.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={reportRows.length === 0}
                  onClick={exportReportCsv}
                >
                  تصدير CSV
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  disabled={reportRows.length === 0}
                  onClick={() => window.print()}
                >
                  طباعة التقرير
                </button>
              </div>
            </section>

            <section className="stats">
              <div className="stat-card">
                <div className="stat-icon purple">
                  <AppIcon name="associations" size={20} />
                </div>
                <p>إجمالي قيمة الجمعيات</p>
                <h2>
                  {reportTotalPlanned.toLocaleString("en-US")}{" "}
                  <small>جنيه</small>
                </h2>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">
                  <AppIcon name="check" size={20} />
                </div>
                <p>إجمالي المحصّل</p>
                <h2>
                  {reportTotalCollected.toLocaleString("en-US")}{" "}
                  <small>جنيه</small>
                </h2>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange">
                  <AppIcon name="installments" size={20} />
                </div>
                <p>إجمالي المتبقي</p>
                <h2>
                  {reportTotalRemaining.toLocaleString("en-US")}{" "}
                  <small>جنيه</small>
                </h2>
              </div>
              <div className="stat-card">
                <div className="stat-icon blue">
                  <AppIcon name="reports" size={20} />
                </div>
                <p>نسبة التحصيل العامة</p>
                <h2>{reportOverallRate}%</h2>
              </div>
            </section>

            {reportRows.length === 0 ? (
              <section className="table-card empty">
                <div>
                  <AppIcon name="reports" size={28} />
                </div>
                <h3>لا توجد بيانات للتقرير</h3>
                <p>أنشئ جمعية وأضف مشتركين لظهور التقارير والتحليلات.</p>
                <button
                  className="primary-btn"
                  onClick={() => setActivePage("الجمعيات")}
                >
                  الانتقال للجمعيات
                </button>
              </section>
            ) : (
              <>
                <section className="table-card">
                  <div className="table-heading">
                    <div>
                      <h2>ملخص أداء الجمعيات</h2>
                      <p>مقارنة المخطط بالمحصّل والمتبقي</p>
                    </div>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>الجمعية</th>
                          <th>المشتركون</th>
                          <th>المدة</th>
                          <th>إجمالي الجمعية</th>
                          <th>المحصّل</th>
                          <th>المتبقي</th>
                          <th>نسبة التحصيل</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportRows.map((row) => (
                          <tr key={row.assoc.id}>
                            <td>
                              <strong>{row.assoc.name}</strong>
                            </td>
                            <td>
                              {row.registeredCount} / {row.assoc.members}
                            </td>
                            <td>{row.assoc.months} شهر</td>
                            <td>
                              {row.plannedTotal.toLocaleString("en-US")} جنيه
                            </td>
                            <td>
                              {row.collectedTotal.toLocaleString("en-US")} جنيه
                            </td>
                            <td>
                              {row.remainingTotal.toLocaleString("en-US")} جنيه
                            </td>
                            <td>
                              <span className="status">
                                {row.collectionRate}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {reportRows.map((row) => (
                  <section key={row.assoc.id} className="table-card">
                    <div className="table-heading">
                      <div>
                        <h2>جدول أدوار القبض — {row.assoc.name}</h2>
                        <p>
                          قيمة القسط: {row.assoc.amount.toLocaleString("en-US")}{" "}
                          جنيه • المدة: {row.assoc.months} شهر
                        </p>
                      </div>
                    </div>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>الشهر</th>
                            <th>المستحق للقبض</th>
                            <th>حالة سداد الشهر</th>
                          </tr>
                        </thead>
                        <tbody>
                          {row.monthsSchedule.map((item) => (
                            <tr key={item.month}>
                              <td>الشهر {item.month}</td>
                              <td>
                                <strong>{item.winnerName}</strong>
                              </td>
                              <td>
                                <span className="status">
                                  {item.paidCount} / {item.totalMembers} مدفوع
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ))}
              </>
            )}
          </>
        )}

        <footer>جمعيتي © 2026 - نظام إدارة الجمعيات المالية</footer>
      </main>
    </div>
  );
}

export default App;
