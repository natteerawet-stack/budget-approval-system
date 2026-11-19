import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock3,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Filter,
  History,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  Paperclip,
  Plus,
  Settings,
  ShieldCheck,
  UserRound,
  Wallet,
  LogOut,
  X,
  XCircle,
} from "lucide-react";
import "./App.css";

type Page =
  | "overview"
  | "create"
  | "mine"
  | "approvals"
  | "budgets"
  | "history"
  | "reports"
  | "details"
  | "settings";

type UserRole =
  | "พนักงาน"
  | "หัวหน้าแผนก"
  | "ฝ่ายการเงิน"
  | "ผู้บริหาร"
  | "คณะกรรมการบริหาร"
  | "แอดมิน";

type ApprovalRole =
  | "หัวหน้าแผนก"
  | "ผู้บริหาร"
  | "คณะกรรมการบริหาร"
  | "ฝ่ายการเงิน";

type SessionUser = {
  username: string;
  role: UserRole;
  displayName: string;
  department: string;
};

type RequestStatus =
  | "รออนุมัติ"
  | "อนุมัติแล้ว"
  | "ไม่อนุมัติ"
  | "กำลังดำเนินการ";
type RequestUrgency = "ปกติ" | "เร่งด่วน" | "เร่งด่วนมาก";
type RequestReimbursementType = "เบิกล่วงหน้า" | "เบิกย้อนหลัง";

type ProjectBudgetCategory = {
  id: string;
  name: string;
  amount: number;
  used: number;
};

type ProjectBudgetAllocation = {
  projectId: string;
  category: string;
  amount: number;
};

type BudgetProject = {
  id: string;
  name: string;
  department: string;
  categories: ProjectBudgetCategory[];
};

type RequestEvidence = {
  name: string;
  size: number;
  type: string;
  file: File;
};

type ApprovalLimits = {
  tier1Max: number;
  tier2Max: number;
  tier3Max: number;
};

type BudgetRequest = {
  id: string;
  title: string;
  department: string;
  category: string;
  budgetCategory?: string;
  amount: number;
  date: string;
  status: RequestStatus;
  purpose: string;
  requesterRole: UserRole;
  requesterUsername?: string;
  approvalStage?: ApprovalRole;
  requestedDate?: string;
  urgency?: RequestUrgency;
  urgencyReason?: string;
  reimbursementType?: RequestReimbursementType;
  projectId?: string;
  projectName?: string;
  budgetAllocations?: ProjectBudgetAllocation[];
  approvalPath?: ApprovalRole[];
  attachments?: RequestEvidence[];
};

type RequestForm = {
  title: string;
  projectName: string;
  category: string;
  customCategory: string;
  isOtherCategory: boolean;
  amount: string;
  purpose: string;
  requestedDate: string;
  urgency: RequestUrgency;
  urgencyReason: string;
  reimbursementType: RequestReimbursementType;
  projectId: string;
  attachments: RequestEvidence[];
};

const initialRequests: BudgetRequest[] = [
  {
    id: "2569-024",
    title: "ค่าเดินทางเข้าพบลูกค้าและประชุมโครงการ",
    department: "ฝ่ายขาย",
    category: "การเดินทางและรับรองลูกค้า",
    amount: 24500,
    date: "18 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose:
      "ค่าเดินทางและที่พักสำหรับทีมขายในการเข้าพบลูกค้าและหารือรายละเอียดโครงการ",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
    approvalStage: "หัวหน้าแผนก",
  },
  {
    id: "2569-023",
    title: "อบรมทักษะการเจรจาต่อรองสำหรับทีมขาย",
    department: "ฝ่ายขาย",
    category: "การฝึกอบรม",
    amount: 57500,
    date: "16 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "พัฒนาทักษะการนำเสนอและการเจรจาต่อรองให้พนักงานที่ดูแลลูกค้า",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
  },
  {
    id: "2569-022",
    title: "ต่ออายุระบบจัดการงานและเอกสารออนไลน์",
    department: "ฝ่ายขาย",
    category: "ซอฟต์แวร์และระบบงาน",
    amount: 82000,
    date: "14 พ.ย. 2569",
    status: "กำลังดำเนินการ",
    purpose:
      "ต่ออายุสิทธิ์ใช้งานระบบสำหรับทีมงาน เพื่อจัดเก็บเอกสารและติดตามงานร่วมกัน",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
  },
  {
    id: "2569-021",
    title: "ผลิตสื่อเปิดตัวสินค้าและแคมเปญออนไลน์",
    department: "ฝ่ายขาย",
    category: "การตลาดและประชาสัมพันธ์",
    amount: 36000,
    date: "12 พ.ย. 2569",
    status: "ไม่อนุมัติ",
    purpose:
      "จัดทำภาพและวิดีโอสำหรับประชาสัมพันธ์สินค้าใหม่ผ่านช่องทางออนไลน์ของบริษัท",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
  },
  {
    id: "2569-020",
    title: "จัดซื้อโน้ตบุ๊กสำหรับพนักงานใหม่",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "อุปกรณ์สำนักงาน",
    amount: 64900,
    date: "10 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "จัดหาอุปกรณ์ทำงานให้พนักงานใหม่ที่เริ่มงานในไตรมาสถัดไป",
    requesterRole: "ฝ่ายการเงิน",
    requesterUsername: "ฝ่ายการเงิน",
  },
  {
    id: "2569-019",
    title: "พัฒนาระบบ CRM เชื่อมต่อฐานข้อมูลลูกค้า",
    department: "ฝ่ายขาย",
    category: "ซอฟต์แวร์และระบบงาน",
    amount: 125000,
    date: "08 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose:
      "เชื่อมข้อมูลการขายและประวัติลูกค้า เพื่อให้ทีมขายติดตามโอกาสทางธุรกิจได้สะดวกขึ้น",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
    approvalStage: "ผู้บริหาร",
  },
  {
    id: "2569-018",
    title: "โครงการพัฒนาช่องทางขายสินค้าออนไลน์",
    department: "ฝ่ายบริหารทั่วไป",
    category: "โครงการพัฒนาธุรกิจ",
    amount: 180000,
    date: "05 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "ขยายช่องทางจำหน่ายและเพิ่มโอกาสเข้าถึงลูกค้าผ่านแพลตฟอร์มออนไลน์",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
    approvalStage: "ผู้บริหาร",
  },
];

const navGroups = [
  {
    label: "เมนูหลัก",
    items: [
      {
        id: "overview" as const,
        label: "ภาพรวมงบประมาณ",
        icon: LayoutDashboard,
      },
      { id: "create" as const, label: "สร้างคำขอใหม่", icon: FilePlus2 },
      { id: "mine" as const, label: "คำขอของฉัน", icon: FileText },
      {
        id: "approvals" as const,
        label: "พิจารณาคำขอ",
        icon: CheckCheck,
        badge: "3",
      },
    ],
  },
  {
    label: "งบประมาณและโครงการ",
    items: [{ id: "budgets" as const, label: "จัดการโครงการ", icon: Wallet }],
  },
  {
    label: "ประวัติและรายงาน",
    items: [
      { id: "history" as const, label: "ประวัติการพิจารณา", icon: History },
      {
        id: "reports" as const,
        label: "ส่งออกรายงาน",
        icon: ChartNoAxesColumnIncreasing,
      },
    ],
  },
  {
    label: "ระบบ",
    items: [{ id: "settings" as const, label: "ตั้งค่าระบบ", icon: Settings }],
  },
];

const roles: UserRole[] = [
  "พนักงาน",
  "หัวหน้าแผนก",
  "ฝ่ายการเงิน",
  "ผู้บริหาร",
  "คณะกรรมการบริหาร",
  "แอดมิน",
];

const roleDepartments: Record<UserRole, string> = {
  พนักงาน: "ฝ่ายขาย",
  หัวหน้าแผนก: "ฝ่ายขาย",
  ฝ่ายการเงิน: "ฝ่ายบัญชีและการเงิน",
  ผู้บริหาร: "ฝ่ายบริหารทั่วไป",
  คณะกรรมการบริหาร: "ฝ่ายบริหารทั่วไป",
  แอดมิน: "ฝ่ายบริหารทั่วไป",
};

const budgetCategories = [
  "อุปกรณ์สำนักงาน",
  "ซอฟต์แวร์และระบบงาน",
  "การฝึกอบรม",
  "การเดินทางและรับรองลูกค้า",
  "การตลาดและประชาสัมพันธ์",
  "โครงการพัฒนาธุรกิจ",
  "ค่าใช้จ่ายอื่น ๆ",
];
const OTHER_CATEGORY_VALUE = "__other__";

const urgencyLevels: RequestUrgency[] = ["ปกติ", "เร่งด่วน", "เร่งด่วนมาก"];
const reimbursementTypes: RequestReimbursementType[] = [
  "เบิกล่วงหน้า",
  "เบิกย้อนหลัง",
];

const initialApprovalLimits: ApprovalLimits = {
  tier1Max: 3000,
  tier2Max: 30000,
  tier3Max: 300000,
};

const initialProjects: BudgetProject[] = [
  {
    id: "sales-growth",
    name: "โครงการขยายฐานลูกค้าองค์กร",
    department: "ฝ่ายขาย",
    categories: [
      {
        id: "sales-travel",
        name: "การเดินทางและรับรองลูกค้า",
        amount: 55000,
        used: 20000,
      },
      { id: "sales-training", name: "การฝึกอบรม", amount: 35000, used: 8000 },
      {
        id: "sales-marketing",
        name: "การตลาดและประชาสัมพันธ์",
        amount: 40000,
        used: 4000,
      },
      {
        id: "sales-software",
        name: "ซอฟต์แวร์และระบบงาน",
        amount: 20000,
        used: 2500,
      },
      {
        id: "sales-equipment",
        name: "อุปกรณ์สำนักงาน",
        amount: 30000,
        used: 0,
      },
      {
        id: "sales-business",
        name: "โครงการพัฒนาธุรกิจ",
        amount: 20000,
        used: 0,
      },
    ],
  },
  {
    id: "finance-systems",
    name: "โครงการพัฒนาระบบบัญชี",
    department: "ฝ่ายบัญชีและการเงิน",
    categories: [
      {
        id: "finance-software",
        name: "ซอฟต์แวร์และระบบงาน",
        amount: 30000,
        used: 12000,
      },
      {
        id: "finance-equipment",
        name: "อุปกรณ์สำนักงาน",
        amount: 30000,
        used: 7500,
      },
      { id: "finance-training", name: "การฝึกอบรม", amount: 10000, used: 3000 },
    ],
  },
  {
    id: "general-operations",
    name: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    department: "ฝ่ายบริหารทั่วไป",
    categories: [
      {
        id: "general-equipment",
        name: "อุปกรณ์สำนักงาน",
        amount: 30000,
        used: 5000,
      },
      {
        id: "general-business",
        name: "โครงการพัฒนาธุรกิจ",
        amount: 20000,
        used: 2500,
      },
      {
        id: "general-marketing",
        name: "การตลาดและประชาสัมพันธ์",
        amount: 4000,
        used: 500,
      },
    ],
  },
];

const mockDisplayNames: Record<UserRole, string> = {
  พนักงาน: "วรัญญา พูลสวัสดิ์",
  หัวหน้าแผนก: "ธนกร วัฒนชัย",
  ฝ่ายการเงิน: "ปรียาภรณ์ ศิริกุล",
  ผู้บริหาร: "ณัฐวุฒิ ภูมิรักษ์",
  คณะกรรมการบริหาร: "อรทัย กิตติมงคล",
  แอดมิน: "ปกรณ์ นาคะ",
};

const getApprovalPath = (
  amount: number,
  limits: ApprovalLimits,
  requesterRole?: UserRole,
): ApprovalRole[] => {
  const stages: ApprovalRole[] =
    amount <= limits.tier1Max
      ? ["ฝ่ายการเงิน"]
      : amount <= limits.tier2Max
        ? ["หัวหน้าแผนก", "ฝ่ายการเงิน"]
        : amount <= limits.tier3Max
          ? ["หัวหน้าแผนก", "ผู้บริหาร", "ฝ่ายการเงิน"]
          : ["หัวหน้าแผนก", "ผู้บริหาร", "คณะกรรมการบริหาร", "ฝ่ายการเงิน"];

  return stages.filter(
    (stage) =>
      !(requesterRole === "หัวหน้าแผนก" && stage === "หัวหน้าแผนก") &&
      !(requesterRole === "ผู้บริหาร" && stage === "ผู้บริหาร"),
  );
};

const getApprovalStageLabel = (stage: ApprovalRole) => {
  if (stage === "ผู้บริหาร") return "ผอ.ฝ่าย";
  if (stage === "คณะกรรมการบริหาร") return "กรรมการผู้จัดการ";
  if (stage === "ฝ่ายการเงิน") return "บัญชีตรวจสอบและการเงินทำจ่าย";
  return stage;
};

const getCommittedProjectCategoryAmount = (
  project: BudgetProject,
  category: ProjectBudgetCategory,
  requests: BudgetRequest[],
) =>
  category.used +
  requests
    .reduce((total, request) => {
      if (request.status === "ไม่อนุมัติ") return total;
      if (request.budgetAllocations) {
        return (
          total +
          request.budgetAllocations
            .filter(
              (allocation) =>
                allocation.projectId === project.id &&
                allocation.category === category.name,
            )
            .reduce((amount, allocation) => amount + allocation.amount, 0)
        );
      }
      return request.projectId === project.id &&
        (request.budgetCategory ?? request.category) === category.name
        ? total + request.amount
        : total;
    }, 0);

const getDepartmentCategoryBudget = (
  department: string,
  categoryName: string,
  projects: BudgetProject[],
  requests: BudgetRequest[],
) => {
  const projectCategories = projects.flatMap((project) =>
    project.department === department
      ? project.categories
          .filter((category) => category.name === categoryName)
          .map((category) => ({ project, category }))
      : [],
  );
  const amount = projectCategories.reduce(
    (total, { category }) => total + category.amount,
    0,
  );
  const committed = projectCategories.reduce(
    (total, { project, category }) =>
      total + getCommittedProjectCategoryAmount(project, category, requests),
    0,
  );

  return {
    amount,
    committed,
    remaining: Math.max(0, amount - committed),
  };
};

const roleAccess: Record<UserRole, Page[]> = {
  พนักงาน: ["overview", "create", "mine", "details"],
  หัวหน้าแผนก: [
    "overview",
    "create",
    "mine",
    "approvals",
    "history",
    "details",
  ],
  ฝ่ายการเงิน: [
    "overview",
    "create",
    "mine",
    "approvals",
    "budgets",
    "history",
    "reports",
    "details",
  ],
  ผู้บริหาร: [
    "overview",
    "create",
    "mine",
    "approvals",
    "history",
    "reports",
    "details",
  ],
  คณะกรรมการบริหาร: ["overview", "approvals", "history", "reports", "details"],
  แอดมิน: [
    "overview",
    "create",
    "mine",
    "approvals",
    "budgets",
    "history",
    "reports",
    "details",
    "settings",
  ],
};

const pageTitles: Record<Page, { title: string; subtitle: string }> = {
  overview: {
    title: "ภาพรวมงบประมาณ",
    subtitle: "ติดตามคำขอของคุณและสถานะการพิจารณาล่าสุด",
  },
  create: {
    title: "สร้างคำขอใหม่",
    subtitle: "กรอกรายละเอียดเพื่อส่งคำขอใช้งบประมาณ",
  },
  mine: {
    title: "คำขอของฉัน",
    subtitle: "ติดตามสถานะและรายละเอียดคำขอใช้งบประมาณ",
  },
  approvals: {
    title: "พิจารณาคำขอ",
    subtitle: "ตรวจสอบรายละเอียดและดำเนินการกับคำขอที่รอพิจารณา",
  },
  budgets: {
    title: "จัดการโครงการ",
    subtitle: "สร้างโครงการและจัดสรรวงเงินตามหมวดค่าใช้จ่าย",
  },
  history: {
    title: "ประวัติการพิจารณา",
    subtitle: "รายการคำขอและผลการพิจารณาที่ผ่านมา",
  },
  reports: {
    title: "ส่งออกรายงาน",
    subtitle: "สรุปและส่งออกข้อมูลการใช้งบประมาณ",
  },
  details: {
    title: "รายละเอียดคำขอ",
    subtitle: "ตรวจสอบข้อมูลและความคืบหน้าของคำขอ",
  },
  settings: {
    title: "ตั้งค่าระบบ",
    subtitle: "จัดการบทบาทและสิทธิ์การเข้าถึง",
  },
};

const money = (amount: number) =>
  new Intl.NumberFormat("th-TH", { maximumFractionDigits: 0 }).format(amount);

const formatFileSize = (size: number) =>
  size < 1024
    ? `${size} B`
    : size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(1)} MB`;

const formatLocalDateInputValue = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

const getRequestedDateError = (
  reimbursementType: RequestReimbursementType,
  requestedDate: string,
  today: string,
) => {
  if (!requestedDate) return "กรุณาเลือกวันที่ต้องการใช้งบประมาณ";
  if (reimbursementType === "เบิกล่วงหน้า" && requestedDate < today) {
    return "การเบิกล่วงหน้าต้องเลือกวันที่วันนี้หรือหลังจากวันนี้";
  }
  if (reimbursementType === "เบิกย้อนหลัง" && requestedDate >= today) {
    return "การเบิกย้อนหลังต้องเลือกวันที่ก่อนวันนี้";
  }
  return "";
};

const roleDescriptions: Record<UserRole, string> = {
  พนักงาน: "สร้างและติดตามคำขอของตนเอง",
  หัวหน้าแผนก: "ตรวจสอบและพิจารณาคำขอในแผนก",
  ฝ่ายการเงิน: "ตรวจสอบคำขอและดำเนินการจ่ายเงิน",
  ผู้บริหาร: "ติดตามภาพรวมและพิจารณาคำขอ",
  คณะกรรมการบริหาร: "ติดตามผลและพิจารณาระดับคณะกรรมการ",
  แอดมิน: "เข้าถึงทุกหน้าและตั้งค่าระบบ",
};

const canDecide = (role: UserRole) =>
  role === "หัวหน้าแผนก" ||
  role === "ฝ่ายการเงิน" ||
  role === "ผู้บริหาร" ||
  role === "คณะกรรมการบริหาร" ||
  role === "แอดมิน";

const pendingForRole = (requests: BudgetRequest[], role: UserRole) =>
  requests.filter(
    (request) =>
      request.status === "รออนุมัติ" &&
      (role === "แอดมิน" || request.approvalStage === role),
  );

function getRequestsForRole(requests: BudgetRequest[], user: SessionUser) {
  if (user.role === "พนักงาน") {
    return requests.filter(
      (request) =>
        request.requesterRole === user.role &&
        (!request.requesterUsername ||
          request.requesterUsername === user.username),
    );
  }
  if (user.role === "หัวหน้าแผนก") {
    return requests.filter((request) => request.department === "ฝ่ายขาย");
  }
  return requests;
}

function StatusPill({ status }: { status: RequestStatus }) {
  const icon =
    status === "อนุมัติแล้ว" ? (
      <CircleCheck size={14} />
    ) : status === "ไม่อนุมัติ" ? (
      <XCircle size={14} />
    ) : status === "กำลังดำเนินการ" ? (
      <ArrowUpRight size={14} />
    ) : (
      <Clock3 size={14} />
    );

  return (
    <span className={`status-pill ${statusClass(status)}`}>
      {icon}
      {status}
    </span>
  );
}

function statusClass(status: RequestStatus) {
  if (status === "อนุมัติแล้ว") return "is-approved";
  if (status === "ไม่อนุมัติ") return "is-rejected";
  if (status === "กำลังดำเนินการ") return "is-active";
  return "is-pending";
}

function StatCard({
  label,
  value,
  note,
  icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  note: ReactNode;
  icon: ReactNode;
  tone?: string;
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </article>
  );
}

function LoginScreen({ onLogin }: { onLogin: (user: SessionUser) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password) {
      setError("กรุณากรอกรหัสผ่าน");
      return;
    }
    if (!username.trim()) {
      setError("กรุณากรอกชื่อผู้ใช้");
      return;
    }
    const role = roles.find(
      (candidate) => candidate === username.trim() && candidate === password,
    );
    if (!role) {
      setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      return;
    }
    onLogin({
      username: role,
      role,
      displayName: mockDisplayNames[role],
      department: roleDepartments[role],
    });
  };

  return (
    <div className="login-screen">
      <main className="login-main">
        <form className="login-card" onSubmit={submit}>
          <div className="login-card-heading">
            <span className="login-card-mark">
              <Wallet size={20} />
            </span>
          </div>
          <h2>เข้าสู่ระบบ</h2>
          <p className="login-card-subtitle">
            กรอกข้อมูลเพื่อเข้าสู่ระบบจัดการงบประมาณ
          </p>

          <label className="field login-field">
            <span>ชื่อผู้ใช้</span>
            <span className="login-input-wrap">
              <UserRound size={17} />
              <input
                autoComplete="username"
                type="text"
                value={username}
                aria-invalid={Boolean(error)}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setError("");
                }}
                placeholder="กรอกชื่อบทบาท"
              />
            </span>
          </label>

          <label className="field login-field">
            <span>รหัสผ่าน</span>
            <span className="login-input-wrap">
              <LockKeyhole className="password-lock" size={16} />
              <input
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                value={password}
                aria-invalid={Boolean(error)}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder="กรอกรหัสผ่าน"
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button className="button button-primary login-submit" type="submit">
            เข้าสู่ระบบ <ChevronRight size={17} />
          </button>
        </form>
        <span className="login-copyright">
          © 2569 BudgetFlow · ระบบคำขอและอนุมัติงบประมาณ
        </span>
      </main>
    </div>
  );
}

function ProfileDialog({
  user,
  onClose,
}: {
  user: SessionUser;
  onClose: () => void;
}) {
  return (
    <div
      className="profile-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="profile-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
      >
        <button
          className="profile-close"
          aria-label="ปิดโปรไฟล์"
          onClick={onClose}
        >
          <X size={18} />
        </button>
        <div className="profile-heading">
          <span className="profile-dialog-avatar">
            {user.displayName.slice(0, 1)}
          </span>
          <div>
            <h2 id="profile-title">{user.displayName}</h2>
            <p>
              {user.role} · {roleDescriptions[user.role]}
            </p>
          </div>
        </div>
        <div className="profile-info">
          <span>ชื่อผู้ใช้</span>
          <strong>{user.username}</strong>
        </div>
        <div className="profile-info">
          <span>แผนก</span>
          <strong>{user.department}</strong>
        </div>
        <div className="profile-access">
          <h3>เมนูที่เข้าถึงได้</h3>
          <div>
            {roleAccess[user.role]
              .filter((page) => page !== "details")
              .map((page) => (
                <span key={page}>{pageTitles[page].title}</span>
              ))}
          </div>
        </div>
        <button
          className="button button-outline profile-done"
          onClick={onClose}
        >
          ปิด
        </button>
      </section>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [page, setPage] = useState<Page>("overview");
  const [requests, setRequests] = useState(initialRequests);
  const [selectedRequestId, setSelectedRequestId] = useState(
    initialRequests[0].id,
  );
  const [returnPage, setReturnPage] = useState<Page>("mine");
  const [statusFilter, setStatusFilter] = useState("ทั้งหมด");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [modal, setModal] = useState<"approve" | "reject" | null>(null);
  const [notice, setNotice] = useState("");
  const [decisionNote, setDecisionNote] = useState("");
  const [projects, setProjects] = useState(initialProjects);
  const [approvalLimits, setApprovalLimits] = useState(initialApprovalLimits);
  const [requestDateBounds, setRequestDateBounds] = useState({
    today: "",
    yesterday: "",
  });
  const [form, setForm] = useState<RequestForm>({
    title: "",
    projectName: "",
    category: "",
    customCategory: "",
    isOtherCategory: false,
    amount: "",
    purpose: "",
    requestedDate: "",
    urgency: "ปกติ",
    urgencyReason: "",
    reimbursementType: "เบิกล่วงหน้า",
    projectId: "",
    attachments: [],
  });
  const selectedRequest =
    requests.find((request) => request.id === selectedRequestId) ?? requests[0];

  const roleRequests = useMemo(
    () => (user ? getRequestsForRole(requests, user) : []),
    [requests, user],
  );

  const myRequests = useMemo(
    () =>
      user
        ? requests.filter(
            (request) => request.requesterUsername === user.username,
          )
        : [],
    [requests, user],
  );

  const filteredRequests = useMemo(() => {
    return roleRequests.filter(
      (request) =>
        statusFilter === "ทั้งหมด" || request.status === statusFilter,
    );
  }, [roleRequests, statusFilter]);

  const filteredMyRequests = useMemo(() => {
    return myRequests.filter(
      (request) =>
        statusFilter === "ทั้งหมด" || request.status === statusFilter,
    );
  }, [myRequests, statusFilter]);

  const navigate = (nextPage: Page) => {
    if (!user || !roleAccess[user.role].includes(nextPage)) {
      showNotice("บทบาทของคุณไม่มีสิทธิ์เข้าถึงหน้านี้");
      return;
    }
    setPage(nextPage);
    setMobileNavOpen(false);
    setNotice("");
    setStatusFilter("ทั้งหมด");
    if (nextPage === "create") {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      setRequestDateBounds({
        today: formatLocalDateInputValue(today),
        yesterday: formatLocalDateInputValue(yesterday),
      });
      const departmentProjects = projects.filter(
        (project) => project.department === user.department,
      );
      setForm((current) => {
        const categoryNames = [
          ...budgetCategories,
          ...departmentProjects.flatMap((project) =>
            project.categories.map((category) => category.name),
          ),
        ].filter((name) => name !== "ค่าใช้จ่ายอื่น ๆ");
        return {
          ...current,
          category: categoryNames.includes(current.category)
            ? current.category
            : categoryNames[0] ?? budgetCategories[0],
          projectId: "",
          customCategory: "",
          isOtherCategory: false,
        };
      });
    }
    if (nextPage === "approvals") {
      const firstPending = pendingForRole(roleRequests, user.role)[0];
      if (firstPending) setSelectedRequestId(firstPending.id);
    }
  };

  const openDetails = (request: BudgetRequest) => {
    if (
      !user ||
      !roleAccess[user.role].includes("details") ||
      !roleRequests.some((item) => item.id === request.id)
    ) {
      showNotice("คุณไม่มีสิทธิ์ดูรายละเอียดคำขอนี้");
      return;
    }
    setSelectedRequestId(request.id);
    setReturnPage(page === "details" ? "mine" : page);
    setPage("details");
    setNotice("");
  };

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const notifyRequestedDateError = () => {
    const error = getRequestedDateError(
      form.reimbursementType,
      form.requestedDate,
      formatLocalDateInputValue(new Date()),
    );
    if (error) showNotice(error);
  };

  const logout = () => {
    setUser(null);
    setPage("overview");
    setMobileNavOpen(false);
    setProfileOpen(false);
    setModal(null);
    setNotice("");
    setDecisionNote("");
  };

  const submitRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !roleAccess[user.role].includes("create")) {
      showNotice("บทบาทของคุณไม่มีสิทธิ์สร้างคำขอ");
      return;
    }
    const dateError = getRequestedDateError(
      form.reimbursementType,
      form.requestedDate,
      formatLocalDateInputValue(new Date()),
    );
    if (dateError) {
      showNotice(dateError);
      return;
    }
    const projectName = form.projectName.trim();
    if (!projectName) {
      showNotice("กรุณาระบุชื่อโครงการ");
      return;
    }
    const categoryName = form.isOtherCategory
      ? form.customCategory.trim()
      : form.category;
    if (!categoryName) {
      showNotice("กรุณาระบุหมวดค่าใช้จ่าย");
      return;
    }
    const categoryBudget = getDepartmentCategoryBudget(
      user.department,
      form.category,
      projects,
      requests,
    );
    if (Number(form.amount) > categoryBudget.remaining) {
      showNotice(
        `วงเงินคงเหลือในหมวดนี้ไม่เพียงพอ (คงเหลือ ฿${money(categoryBudget.remaining)})`,
      );
      return;
    }
    let remainingToAllocate = Number(form.amount);
    const budgetAllocations: ProjectBudgetAllocation[] = [];
    for (const project of projects.filter(
      (item) => item.department === user.department,
    )) {
      for (const category of project.categories.filter(
        (item) => item.name === form.category,
      )) {
        const available = Math.max(
          0,
          category.amount -
            getCommittedProjectCategoryAmount(project, category, requests),
        );
        const allocationAmount = Math.min(remainingToAllocate, available);
        if (allocationAmount > 0) {
          budgetAllocations.push({
            projectId: project.id,
            category: category.name,
            amount: allocationAmount,
          });
          remainingToAllocate -= allocationAmount;
        }
      }
    }
    const requesterRole: UserRole =
      user.role === "แอดมิน" ? "พนักงาน" : user.role;
    const approvalPath = getApprovalPath(
      Number(form.amount),
      approvalLimits,
      requesterRole,
    );
    const request: BudgetRequest = {
      id: `2569-${String(
        Math.max(...requests.map((item) => Number(item.id.split("-")[1])), 24) +
          1,
      ).padStart(3, "0")}`,
      title: form.title,
      department: user.department,
      category: categoryName,
      budgetCategory: form.category,
      budgetAllocations,
      amount: Number(form.amount),
      date: new Intl.DateTimeFormat("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date()),
      status: "รออนุมัติ",
      purpose: form.purpose,
      requesterRole,
      requesterUsername: user.username,
      approvalStage: approvalPath[0],
      approvalPath,
      requestedDate: form.requestedDate || undefined,
      urgency: form.urgency,
      urgencyReason:
        form.urgency !== "ปกติ"
          ? form.urgencyReason.trim() || undefined
          : undefined,
      reimbursementType: form.reimbursementType,
      projectId: undefined,
      projectName,
      attachments: form.attachments,
    };
    setRequests((current) => [request, ...current]);
    setSelectedRequestId(request.id);
    setForm({
      title: "",
      projectName: "",
      category: form.category,
      customCategory: "",
      isOtherCategory: false,
      amount: "",
      purpose: "",
      requestedDate: "",
      urgency: "ปกติ",
      urgencyReason: "",
      reimbursementType: "เบิกล่วงหน้า",
      projectId: "",
      attachments: [],
    });
    setPage("mine");
    showNotice("ส่งคำขอเรียบร้อยแล้ว");
  };

  const completeDecision = () => {
    const requestToDecide = roleRequests.find(
      (request) => request.id === selectedRequestId,
    );
    const approvalPath =
      requestToDecide?.approvalPath ??
      (requestToDecide
        ? getApprovalPath(requestToDecide.amount, approvalLimits)
        : []);
    const currentStageIndex = requestToDecide
      ? requestToDecide.approvalStage
        ? approvalPath.indexOf(requestToDecide.approvalStage)
        : -1
      : -1;
    if (
      !user ||
      !canDecide(user.role) ||
      !roleAccess[user.role].includes("approvals") ||
      !requestToDecide ||
      currentStageIndex < 0 ||
      requestToDecide.requesterUsername === user.username ||
      (user.role !== "แอดมิน" && requestToDecide.approvalStage !== user.role)
    ) {
      setModal(null);
      showNotice("บทบาทของคุณไม่มีสิทธิ์พิจารณาคำขอ");
      return;
    }

    const nextStage =
      modal === "approve" ? approvalPath[currentStageIndex + 1] : undefined;
    const nextStatus: RequestStatus =
      modal === "approve"
        ? nextStage
          ? "รออนุมัติ"
          : "อนุมัติแล้ว"
        : "ไม่อนุมัติ";

    setRequests((current) =>
      current.map((request) =>
        request.id === selectedRequestId
          ? {
              ...request,
              status: nextStatus,
              approvalStage:
                nextStatus === "ไม่อนุมัติ"
                  ? requestToDecide.approvalStage
                  : nextStage,
            }
          : request,
      ),
    );
    setModal(null);
    setDecisionNote("");
    setPage("approvals");
    showNotice(
      nextStatus === "ไม่อนุมัติ"
        ? "บันทึกผลไม่อนุมัติเรียบร้อยแล้ว"
        : nextStage
          ? `อนุมัติแล้วและส่งต่อไปยัง${getApprovalStageLabel(nextStage)}`
          : requestToDecide.approvalStage === "ฝ่ายการเงิน"
            ? "ตรวจสอบและยืนยันการจ่ายเงินเรียบร้อยแล้ว"
            : "บันทึกผลอนุมัติขั้นสุดท้ายเรียบร้อยแล้ว",
    );
  };

  const exportCsv = () => {
    const rows = [
      [
        "เลขที่คำขอ",
        "รายการ",
        "หน่วยงาน",
        "โครงการ",
        "หมวดค่าใช้จ่าย",
        "จำนวนเงิน",
        "วันที่ส่งคำขอ",
        "วันที่ต้องการใช้งบประมาณ",
        "ประเภทการเบิก",
        "ความเร่งด่วน",
        "เหตุผลเร่งด่วน",
        "หลักฐาน",
        "สถานะ",
      ],
      ...filteredRequests.map((request) => [
        request.id,
        request.title,
        request.department,
        request.projectName ?? "",
        request.category,
        String(request.amount),
        request.date,
        request.requestedDate ?? "",
        request.reimbursementType ?? "",
        request.urgency ?? "ปกติ",
        request.urgencyReason ?? "",
        request.attachments?.map((attachment) => attachment.name).join("; ") ??
          "",
        request.status,
      ]),
    ];
    const csv = `\uFEFF${rows
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\r\n")}`;
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "budget-report-2569.csv";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotice("ส่งออกรายงานเรียบร้อยแล้ว");
  };

  const title = pageTitles[page];

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return (
    <div className="app-shell">
      {mobileNavOpen && (
        <button
          className="nav-backdrop"
          aria-label="ปิดเมนู"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileNavOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <button className="brand-home" onClick={() => navigate("overview")}>
            <span className="brand-mark">
              <Wallet size={19} />
            </span>
            <span className="brand-text">
              <strong>BudgetFlow</strong>
              <small>ระบบงบประมาณ</small>
            </span>
          </button>
          <button
            className="sidebar-close"
            aria-label="ปิดเมนู"
            onClick={() => {
              setMobileNavOpen(false);
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-year">
          <span>ปีงบประมาณ</span>
          <button>2569</button>
        </div>

        <nav className="side-nav" aria-label="เมนูหลัก">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(({ id }) =>
              roleAccess[user.role].includes(id),
            );
            if (!visibleItems.length) return null;
            return (
              <div className="nav-group" key={group.label}>
                <span className="nav-heading">{group.label}</span>
                {visibleItems.map(({ id, label, icon: Icon, ...item }) => (
                  <button
                    className={`nav-item ${page === id ? "selected" : ""}`}
                    key={id}
                    onClick={() => navigate(id)}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{label}</span>
                    {"badge" in item && item.badge ? (
                      <span className="nav-badge">
                        {id === "approvals"
                          ? pendingForRole(roleRequests, user.role).length
                          : item.badge}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-button" onClick={logout}>
            <LogOut size={16} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label="เปิดเมนู"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumbs">
            <span>ระบบงบประมาณ</span>
            <ChevronRight size={15} />
            <strong>{title.title}</strong>
          </div>
          <div className="topbar-actions">
            <button
              className="top-icon notification-button"
              aria-label="การแจ้งเตือน"
              onClick={() => showNotice("ไม่มีการแจ้งเตือนใหม่")}
            >
              <Bell size={19} />
              <i />
            </button>
            <span className="topbar-divider" />
            <button
              className="profile-button"
              aria-label="ดูโปรไฟล์"
              aria-haspopup="dialog"
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen(true)}
            >
              <span className="profile-avatar">
                {user.displayName.slice(0, 1)}
              </span>
              <span className="profile-label">{user.displayName}</span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              {page === "details" && (
                <button
                  className="back-link"
                  onClick={() => navigate(returnPage)}
                >
                  <ArrowLeft size={15} /> กลับไปยังรายการคำขอ
                </button>
              )}
              <h1>
                {page === "details"
                  ? `คำขอเลขที่ ${selectedRequest.id}`
                  : title.title}
              </h1>
              <p>
                {page === "details"
                  ? "รายละเอียดคำขอและประวัติการดำเนินการ"
                  : title.subtitle}
              </p>
            </div>
            {page !== "create" && page !== "details" && (
              <div className="heading-actions">
                {page === "reports" && (
                  <button className="button button-outline" onClick={exportCsv}>
                    <Download size={16} /> ส่งออก CSV
                  </button>
                )}
                {page !== "reports" &&
                  roleAccess[user.role].includes("create") && (
                    <button
                      className="button button-primary"
                      onClick={() => navigate("create")}
                    >
                      <Plus size={17} /> สร้างคำขอใหม่
                    </button>
                  )}
              </div>
            )}
          </div>

          {notice && (
            <div className="toast" role="status">
              <CircleCheck size={18} />
              {notice}
              <button aria-label="ปิด" onClick={() => setNotice("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {page === "overview" && (
            <Overview
              myRequests={myRequests}
              role={user.role}
              onOpen={openDetails}
              onNavigate={navigate}
            />
          )}
          {page === "create" && (
            <CreateRequest
              form={form}
              department={user.department}
              projects={projects.filter(
                (project) => project.department === user.department,
              )}
              requests={requests}
              approvalLimits={approvalLimits}
              requesterRole={user.role === "แอดมิน" ? "พนักงาน" : user.role}
              dateBounds={requestDateBounds}
              setForm={setForm}
              onSubmit={submitRequest}
              onDateInvalid={notifyRequestedDateError}
              onCancel={() => navigate("mine")}
            />
          )}
          {page === "mine" && (
            <RequestList
              requests={filteredMyRequests}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onOpen={openDetails}
              title="คำขอของฉัน"
              description="ติดตามคำขอที่คุณส่ง"
            />
          )}
          {page === "approvals" && (
            <ApprovalQueue
              requests={filteredRequests}
              role={user.role}
              onOpen={openDetails}
              onReview={(request) => {
                setSelectedRequestId(request.id);
                setReturnPage("approvals");
                setPage("details");
              }}
            />
          )}
          {page === "budgets" && (
            <Budgets
              department={user.department}
              projects={projects.filter(
                (project) => project.department === user.department,
              )}
              requests={requests}
              canManage={user.role === "ฝ่ายการเงิน" || user.role === "แอดมิน"}
              onCreateProject={(project) =>
                setProjects((current) => [...current, project])
              }
            />
          )}
          {page === "history" && (
            <HistoryPage
              requests={filteredRequests.filter(
                (request) => request.status !== "รออนุมัติ",
              )}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onOpen={openDetails}
              onExport={exportCsv}
            />
          )}
          {page === "reports" && (
            <Reports
              requests={filteredRequests}
              onExport={exportCsv}
              onOpen={openDetails}
            />
          )}
          {page === "settings" && (
            <SettingsPage
              approvalLimits={approvalLimits}
              onSaveApprovalLimits={(limits) => {
                setApprovalLimits(limits);
                showNotice("บันทึกช่วงวงเงินอนุมัติเรียบร้อยแล้ว");
              }}
            />
          )}
          {page === "details" && selectedRequest && (
            <RequestDetails
              request={selectedRequest}
              approvalLimits={approvalLimits}
              onApprove={() => setModal("approve")}
              onReject={() => setModal("reject")}
              canDecide={
                canDecide(user.role) &&
                selectedRequest.status === "รออนุมัติ" &&
                selectedRequest.requesterUsername !== user.username &&
                (user.role === "แอดมิน" ||
                  selectedRequest.approvalStage === user.role)
              }
            />
          )}
        </div>
        <footer className="page-footer">
          <span>BudgetFlow · ระบบคำขอและอนุมัติงบประมาณ</span>
          <span>ปีงบประมาณ 2569</span>
        </footer>
      </main>

      {modal && (
        <Modal
          type={modal}
          request={selectedRequest}
          note={decisionNote}
          setNote={setDecisionNote}
          onClose={() => {
            setModal(null);
            setDecisionNote("");
          }}
          onConfirm={completeDecision}
        />
      )}
      {profileOpen && (
        <ProfileDialog user={user} onClose={() => setProfileOpen(false)} />
      )}
    </div>
  );
}

function Overview({
  myRequests,
  role,
  onOpen,
  onNavigate,
}: {
  myRequests: BudgetRequest[];
  role: UserRole;
  onOpen: (request: BudgetRequest) => void;
  onNavigate: (page: Page) => void;
}) {
  const pendingCount = myRequests.filter(
    (request) => request.status === "รออนุมัติ",
  ).length;
  const inProgressCount = myRequests.filter(
    (request) => request.status === "กำลังดำเนินการ",
  ).length;
  const approvedCount = myRequests.filter(
    (request) => request.status === "อนุมัติแล้ว",
  ).length;
  const rejectedCount = myRequests.filter(
    (request) => request.status === "ไม่อนุมัติ",
  ).length;
  return (
    <>
      <section className="overview-grid second-row">
        <article className="panel requests-panel">
          <div className="panel-heading">
            <div>
              <h2>คำขอของฉัน</h2>
              <p>สถานะจะอัปเดตทันทีเมื่อมีการพิจารณาคำขอ</p>
            </div>
            {roleAccess[role].includes("mine") ? (
              <button className="text-link" onClick={() => onNavigate("mine")}>
                ดูทั้งหมด <ChevronRight size={15} />
              </button>
            ) : null}
          </div>
          <RequestTable
            requests={myRequests.slice(0, 4)}
            onOpen={onOpen}
            compact
          />
        </article>

        <article className="panel pending-panel my-status-panel">
          <div className="panel-heading">
            <div>
              <h2>สถานะคำขอของฉัน</h2>
              <p>ติดตามผลการพิจารณาล่าสุด</p>
            </div>
            <span className="count-badge">{myRequests.length} รายการ</span>
          </div>
          {myRequests.length > 0 ? (
            <div className="my-status-list">
              {(
                [
                  ["รออนุมัติ", pendingCount],
                  ["กำลังดำเนินการ", inProgressCount],
                  ["อนุมัติแล้ว", approvedCount],
                  ["ไม่อนุมัติ", rejectedCount],
                ] as const
              ).map(([status, count]) => (
                <div key={status}>
                  <StatusPill status={status} />
                  <strong>{count} รายการ</strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="ยังไม่มีคำขอของคุณ" />
          )}
        </article>
      </section>
    </>
  );
}

function CreateRequest({
  form,
  department,
  projects,
  requests,
  approvalLimits,
  requesterRole,
  dateBounds,
  setForm,
  onSubmit,
  onDateInvalid,
  onCancel,
}: {
  form: RequestForm;
  department: string;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  approvalLimits: ApprovalLimits;
  requesterRole: UserRole;
  dateBounds: { today: string; yesterday: string };
  setForm: (form: RequestForm) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDateInvalid: () => void;
  onCancel: () => void;
}) {
  const categoryNames = Array.from(
    new Set([
      ...budgetCategories,
      ...projects.flatMap((project) =>
        project.categories.map((category) => category.name),
      ),
    ]),
  ).filter((name) => name !== "ค่าใช้จ่ายอื่น ๆ");
  const availableCategories = categoryNames.map((name) => ({
    id: name,
    name,
    ...getDepartmentCategoryBudget(department, name, projects, requests),
  }));
  const selectedCategory = availableCategories.find(
    (category) => category.name === form.category,
  );
  const categoryCommitted = selectedCategory?.committed ?? 0;
  const categoryRemaining = selectedCategory?.remaining ?? 0;
  const categoryProgress =
    selectedCategory && selectedCategory.amount > 0
      ? Math.min(
          100,
          Math.round((categoryCommitted / selectedCategory.amount) * 100),
        )
      : 0;
  const approvalPath =
    Number(form.amount) > 0
      ? getApprovalPath(Number(form.amount), approvalLimits, requesterRole)
      : [];
  const update = (key: keyof typeof form, value: string) =>
    setForm({ ...form, [key]: value });
  const updateProjectName = (projectName: string) => {
    setForm({ ...form, projectName });
  };
  const updateUrgency = (urgency: RequestUrgency) =>
    setForm({
      ...form,
      urgency,
      urgencyReason: urgency === "ปกติ" ? "" : form.urgencyReason,
    });

  return (
    <form className="create-layout" onSubmit={onSubmit}>
      <div className="form-column">
        <section className="panel form-panel">
          <div className="form-section-title form-request-title">
            <div className="form-section-copy">
              <span className="step-number">1</span>
              <div>
                <h2>ข้อมูลคำขอ</h2>
                <p>ระบุรายละเอียดเบื้องต้นของคำขอ</p>
              </div>
            </div>
            <div className="form-year">
              <span>ปีงบประมาณ</span>
              <strong>
                <CalendarDays size={15} />
                2569
              </strong>
            </div>
          </div>
          <div className="form-grid">
            <label className="field full-field">
              <span>
                ชื่อรายการคำขอ <i>*</i>
              </span>
              <input
                required
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="เช่น ขออนุมัติซื้อโปรแกรมสำหรับทำงาน"
              />
            </label>
            <label className="field">
              <span>แผนกของคุณ</span>
              <div className="read-only-field">
                <Building2 size={16} />
                {department}
              </div>
            </label>
            <label className="field">
              <span>
                โครงการ <i>*</i>
              </span>
              <input
                required
                value={form.projectName}
                onChange={(event) => updateProjectName(event.target.value)}
                placeholder="พิมพ์ชื่อโครงการ"
              />
              <small className="date-hint">
                ชื่อโครงการใช้ระบุว่าจะนำเงินหมวดนี้ไปใช้กับโครงการใด
              </small>
            </label>
            <label className="field">
              <span>
                หมวดค่าใช้จ่าย <i>*</i>
              </span>
              <select
                required
                value={form.isOtherCategory ? OTHER_CATEGORY_VALUE : form.category}
                onChange={(event) => {
                  const isOtherCategory =
                    event.target.value === OTHER_CATEGORY_VALUE;
                  setForm({
                    ...form,
                    category: isOtherCategory
                      ? form.category
                      : event.target.value,
                    customCategory: "",
                    isOtherCategory,
                    attachments: [],
                  });
                }}
              >
                {availableCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
                <option value={OTHER_CATEGORY_VALUE}>อื่นๆ (พิมพ์ระบุ)</option>
              </select>
            </label>
            {form.isOtherCategory && (
              <>
                <label className="field">
                  <span>
                    ระบุหมวดค่าใช้จ่าย <i>*</i>
                  </span>
                  <input
                    required
                    value={form.customCategory}
                    onChange={(event) =>
                      update("customCategory", event.target.value)
                    }
                    placeholder="พิมพ์ชื่อหมวดค่าใช้จ่าย"
                  />
                </label>
                <label className="field">
                  <span>
                    เลือกหมวดค่าใช้จ่าย <i>*</i>
                  </span>
                  <select
                    required
                    value={form.category}
                    onChange={(event) => update("category", event.target.value)}
                  >
                    {availableCategories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <fieldset className="urgency-field full-field reimbursement-field">
              <legend>ประเภทการเบิก</legend>
              <div
                className="reimbursement-options"
                role="group"
                aria-label="เลือกประเภทการเบิก"
              >
                {reimbursementTypes.map((type) => (
                  <button
                    className={`reimbursement-option ${form.reimbursementType === type ? "selected" : ""}`}
                    key={type}
                    type="button"
                    aria-pressed={form.reimbursementType === type}
                    onClick={() => update("reimbursementType", type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="field">
              <span>
                จำนวนเงินที่ขอ (บาท) <i>*</i>
              </span>
              <div className="input-with-suffix">
                <input
                  required
                  type="number"
                  min="1"
                  value={form.amount}
                  onChange={(event) => update("amount", event.target.value)}
                  placeholder="0.00"
                />
                <span>บาท</span>
              </div>
              <small className="date-hint">
                {selectedCategory
                  ? `หมวดนี้มีวงเงิน ฿${money(selectedCategory.amount)} คงเหลือ ฿${money(categoryRemaining)}`
                  : "เลือกหมวดค่าใช้จ่ายเพื่อดูวงเงิน"}
              </small>
            </label>
            <label className="field">
              <span>วันที่ต้องการใช้งบประมาณ</span>
              <input
                type="date"
                required
                min={
                  form.reimbursementType === "เบิกล่วงหน้า"
                    ? dateBounds.today
                    : undefined
                }
                max={
                  form.reimbursementType === "เบิกย้อนหลัง"
                    ? dateBounds.yesterday
                    : undefined
                }
                value={form.requestedDate}
                onChange={(event) =>
                  update("requestedDate", event.target.value)
                }
                onInvalid={(event) => {
                  event.preventDefault();
                  onDateInvalid();
                }}
              />
              <small className="date-hint">
                {form.reimbursementType === "เบิกล่วงหน้า"
                  ? "เบิกล่วงหน้า: เลือกวันนี้หรือวันที่ในอนาคต"
                  : "เบิกย้อนหลัง: เลือกวันที่ก่อนวันนี้"}
              </small>
            </label>
            <fieldset className="urgency-field full-field">
              <legend>ระดับความเร่งด่วน</legend>
              <div
                className="urgency-options"
                role="group"
                aria-label="เลือกระดับความเร่งด่วน"
              >
                {urgencyLevels.map((level, index) => (
                  <button
                    className={`urgency-option urgency-${index} ${form.urgency === level ? "selected" : ""}`}
                    key={level}
                    type="button"
                    aria-pressed={form.urgency === level}
                    onClick={() => updateUrgency(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </fieldset>
            {form.urgency !== "ปกติ" && (
              <label className="field full-field urgency-reason-field">
                <span>
                  เหตุผลที่ต้องการดำเนินการเร่งด่วน <i>*</i>
                </span>
                <textarea
                  required
                  rows={3}
                  value={form.urgencyReason}
                  onChange={(event) =>
                    update("urgencyReason", event.target.value)
                  }
                  placeholder="ระบุเหตุผลและผลกระทบหากไม่สามารถดำเนินการได้ตามกำหนด"
                />
              </label>
            )}
            <label className="field full-field">
              <span>
                รายละเอียดและวัตถุประสงค์ <i>*</i>
              </span>
              <textarea
                required
                rows={5}
                value={form.purpose}
                onChange={(event) => update("purpose", event.target.value)}
                placeholder="อธิบายเหตุผลและความจำเป็นของการใช้งบประมาณ"
              />
            </label>
          </div>
          <div className="form-attachments">
            <div className="form-section-title">
              <span className="step-number muted-step">2</span>
              <div>
                <h2>หลักฐานค่าใช้จ่าย</h2>
                <p>
                  {form.projectName && selectedCategory
                    ? `${form.projectName} · ${form.isOtherCategory ? form.customCategory || "อื่นๆ" : selectedCategory.name}`
                    : "แนบหลักฐานที่เกี่ยวข้องกับหมวดค่าใช้จ่าย"}
                </p>
              </div>
            </div>
            <label className="upload-area">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={(event) => {
                  const attachments = Array.from(
                    event.currentTarget.files ?? [],
                  ).map((file) => ({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    file,
                  }));
                  setForm({
                    ...form,
                    attachments: [...form.attachments, ...attachments],
                  });
                  event.currentTarget.value = "";
                }}
              />
              <span className="upload-icon">
                <Paperclip size={19} />
              </span>
              <strong>คลิกเพื่อเลือกไฟล์</strong>
              <span>เลือกหลักฐานได้มากกว่า 1 รายการ · PDF, JPG, PNG</span>
            </label>
            {form.attachments.length > 0 && (
              <div className="selected-attachments" aria-live="polite">
                {form.attachments.map((attachment, index) => (
                  <div
                    className="selected-attachment"
                    key={`${attachment.name}-${index}`}
                  >
                    <FileText size={14} />
                    <span>{attachment.name}</span>
                    <small>{formatFileSize(attachment.size)}</small>
                    <button
                      type="button"
                      className="row-action"
                      aria-label={`นำ ${attachment.name} ออก`}
                      onClick={() =>
                        setForm({
                          ...form,
                          attachments: form.attachments.filter(
                            (_, attachmentIndex) => attachmentIndex !== index,
                          ),
                        })
                      }
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        <div className="form-actions">
          <button
            type="button"
            className="button button-outline"
            onClick={onCancel}
          >
            ยกเลิก
          </button>
          <button type="submit" className="button button-primary">
            <Check size={16} />
            ส่งคำขอ
          </button>
        </div>
      </div>
      <aside className="form-sidebar">
        <section className="panel available-budget">
          <div className="panel-heading">
            <div>
              <h2>วงเงินตามหมวดค่าใช้จ่าย</h2>
              <p>รวมวงเงินทุกโครงการในแผนก</p>
            </div>
            <Wallet size={20} />
          </div>
          <strong className="available-amount">
          ฿{money(categoryRemaining)}
          </strong>
          <span className="available-caption">
            {selectedCategory
              ? `คงเหลือในหมวด ${selectedCategory.name} จาก ฿${money(selectedCategory.amount)}`
            : "เลือกหมวดค่าใช้จ่ายเพื่อดูวงเงิน"}
          </span>
          <div className="progress-track">
            <span style={{ width: `${categoryProgress}%` }} />
          </div>
          {selectedCategory && (
            <div className="progress-caption">
              <span>จัดสรรแล้ว ฿{money(categoryCommitted)}</span>
              <span>{categoryProgress}%</span>
            </div>
          )}
        </section>
        <section className="panel request-tips">
          <div className="tips-title">
            <CircleAlert size={18} />
            <h2>คำแนะนำ</h2>
          </div>
          <ul>
            <li>กรอกข้อมูลให้ครบถ้วนและถูกต้อง</li>
            <li>ระบุเหตุผลและความจำเป็นให้ชัดเจน</li>
            <li>แนบเอกสารประกอบเพื่อช่วยในการพิจารณา</li>
          </ul>
        </section>
        <div className="workflow-card">
          <strong>ขั้นตอนการพิจารณา</strong>
          <WorkflowStep number="1" label="ส่งคำขอ" active />
          {approvalPath.length > 0 ? (
            approvalPath.map((stage, index) => (
              <WorkflowStep
                key={stage}
                number={String(index + 2)}
                label={getApprovalStageLabel(stage)}
              />
            ))
          ) : (
            <small className="workflow-hint">
              ระบุจำนวนเงินเพื่อดูขั้นอนุมัติ
            </small>
          )}
        </div>
      </aside>
    </form>
  );
}

function WorkflowStep({
  number,
  label,
  active = false,
}: {
  number: string;
  label: string;
  active?: boolean;
}) {
  return (
    <div className={`workflow-step ${active ? "active" : ""}`}>
      <span>{number}</span>
      <small>{label}</small>
    </div>
  );
}

function RequestList({
  requests,
  statusFilter,
  setStatusFilter,
  onOpen,
  title,
  description,
}: {
  requests: BudgetRequest[];
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  onOpen: (request: BudgetRequest) => void;
  title: string;
  description: string;
}) {
  return (
    <section className="panel data-panel">
      <div className="panel-heading table-panel-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <ListToolbar
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />
      <RequestTable requests={requests} onOpen={onOpen} />
      <TableFooter count={requests.length} />
    </section>
  );
}

function ListToolbar({
  statusFilter,
  setStatusFilter,
}: {
  statusFilter?: string;
  setStatusFilter?: (value: string) => void;
}) {
  return (
    <div className="list-toolbar">
      {setStatusFilter && (
        <label className="filter-select">
          <Filter size={16} />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option>ทั้งหมด</option>
            <option>รออนุมัติ</option>
            <option>อนุมัติแล้ว</option>
            <option>ไม่อนุมัติ</option>
            <option>กำลังดำเนินการ</option>
          </select>
          <ChevronDown size={14} />
        </label>
      )}
    </div>
  );
}

function RequestTable({
  requests,
  onOpen,
  compact = false,
}: {
  requests: BudgetRequest[];
  onOpen: (request: BudgetRequest) => void;
  compact?: boolean;
}) {
  if (!requests.length) return <EmptyState text="ไม่พบรายการคำขอ" />;
  return (
    <div className={`table-scroll ${compact ? "compact-table" : ""}`}>
      <table className="request-table">
        <thead>
          <tr>
            <th>เลขที่คำขอ</th>
            <th>รายการ</th>
            <th>หน่วยงาน</th>
            <th>จำนวนเงิน</th>
            <th>วันที่ส่ง</th>
            <th>สถานะ</th>
            <th>
              <span className="sr-only">รายละเอียด</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id}>
              <td>
                <span className="request-id">#{request.id}</span>
              </td>
              <td>
                <button
                  className="request-title-link"
                  onClick={() => onOpen(request)}
                >
                  {request.title}
                </button>
                <small className="table-subtext">{request.category}</small>
              </td>
              <td>{request.department}</td>
              <td className="amount-cell">฿{money(request.amount)}</td>
              <td>{request.date}</td>
              <td>
                <StatusPill status={request.status} />
                {request.status === "รออนุมัติ" && request.approvalStage && (
                  <small className="table-subtext">
                    ขั้น{getApprovalStageLabel(request.approvalStage)}
                  </small>
                )}
              </td>
              <td>
                <button
                  className="row-action"
                  aria-label={`ดูรายละเอียด ${request.id}`}
                  onClick={() => onOpen(request)}
                >
                  <Eye size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TableFooter({ count }: { count: number }) {
  return (
    <div className="table-footer">
      <span>
        แสดง <strong>{count}</strong> รายการ
      </span>
      <div className="pagination">
        <button disabled aria-label="หน้าก่อนหน้า">
          <ChevronRight className="rotate-left" size={16} />
        </button>
        <button className="current-page">1</button>
        <button disabled>2</button>
        <button disabled aria-label="หน้าถัดไป">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function ApprovalQueue({
  requests,
  role,
  onOpen,
  onReview,
}: {
  requests: BudgetRequest[];
  role: UserRole;
  onOpen: (request: BudgetRequest) => void;
  onReview: (request: BudgetRequest) => void;
}) {
  const pending = pendingForRole(requests, role);
  const stageDescription =
    role === "หัวหน้าแผนก"
      ? "คำขอจากแผนกของคุณ"
      : role === "ผู้บริหาร"
        ? "คำขอที่ผ่านการตรวจสอบจากหัวหน้าแผนก"
        : role === "คณะกรรมการบริหาร"
          ? "คำขอที่เสนอเพื่อพิจารณาในระดับคณะกรรมการ"
          : role === "ฝ่ายการเงิน"
            ? "คำขอที่รอการตรวจสอบและจ่ายเงิน"
            : "คำขอที่รอพิจารณาในทุกขั้นตอน";
  return (
    <>
      <div className="approval-summary">
        <div className="approval-summary-icon">
          <Clock3 size={19} />
        </div>
        <div>
          <strong>{pending.length} รายการ</strong>
          <span>{stageDescription}</span>
        </div>
        <div className="approval-summary-note">
          โปรดตรวจสอบรายละเอียดและเอกสารประกอบก่อนดำเนินการ
        </div>
      </div>
      <section className="panel data-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>รายการคำขอที่รอพิจารณา</h2>
            <p>{stageDescription} · เรียงตามวันที่ส่งคำขอล่าสุด</p>
          </div>
        </div>
        {pending.length ? (
          <div className="table-scroll">
            <table className="request-table approval-table">
              <thead>
                <tr>
                  <th>เลขที่คำขอ</th>
                  <th>รายการ</th>
                  <th>หน่วยงาน</th>
                  <th>จำนวนเงิน</th>
                  <th>วันที่ส่ง</th>
                  <th>สถานะ</th>
                  <th>ดำเนินการ</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <span className="request-id">#{request.id}</span>
                    </td>
                    <td>
                      <button
                        className="request-title-link"
                        onClick={() => onOpen(request)}
                      >
                        {request.title}
                      </button>
                      <small className="table-subtext">
                        {request.category}
                      </small>
                    </td>
                    <td>{request.department}</td>
                    <td className="amount-cell">฿{money(request.amount)}</td>
                    <td>{request.date}</td>
                    <td>
                      <StatusPill status={request.status} />
                      {request.approvalStage && (
                        <small className="table-subtext">
                          ขั้น{getApprovalStageLabel(request.approvalStage)}
                        </small>
                      )}
                    </td>
                    <td>
                      <button
                        className="button button-primary button-small"
                        onClick={() => onReview(request)}
                      >
                        พิจารณา
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState text="ไม่มีคำขอที่รอพิจารณา" />
        )}
      </section>
    </>
  );
}

function Budgets({
  department,
  projects,
  requests,
  canManage,
  onCreateProject,
}: {
  department: string;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  canManage: boolean;
  onCreateProject: (project: BudgetProject) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [categoryDrafts, setCategoryDrafts] = useState([
    { name: budgetCategories[0], amount: "" },
  ]);
  const [error, setError] = useState("");

  const createProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const categories = categoryDrafts.map((category) => ({
      name: category.name,
      amount: Number(category.amount),
    }));
    if (
      categories.some((category) => !category.name || category.amount <= 0) ||
      new Set(categories.map((category) => category.name)).size !==
        categories.length
    ) {
      setError("กรุณาระบุหมวดค่าใช้จ่ายที่ไม่ซ้ำกันและวงเงินมากกว่า 0");
      return;
    }

    const projectId = `project-${Date.now()}`;
    onCreateProject({
      id: projectId,
      name: projectName.trim(),
      department,
      categories: categories.map((category, index) => ({
        ...category,
        id: `${projectId}-category-${index + 1}`,
        used: 0,
      })),
    });
    setProjectName("");
    setCategoryDrafts([{ name: budgetCategories[0], amount: "" }]);
    setError("");
    setCreating(false);
  };

  return (
    <>
      <section className="panel data-panel project-budget-manager">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>โครงการและงบประมาณ · {department}</h2>
            <p>วงเงินแสดงตามโครงการและหมวดค่าใช้จ่ายของแผนกนี้</p>
          </div>
          {canManage && (
            <button
              className="button button-primary"
              onClick={() => setCreating((value) => !value)}
            >
              <Plus size={16} />
              สร้างโครงการ
            </button>
          )}
        </div>
      </section>
      {creating && canManage && (
        <form
          className="panel data-panel project-create-form"
          onSubmit={createProject}
        >
          <div className="panel-heading">
            <div>
              <h2>สร้างโครงการและกำหนดงบประมาณ</h2>
              <p>โครงการนี้จะผูกกับแผนก{department}</p>
            </div>
            <button
              className="row-action"
              type="button"
              aria-label="ยกเลิกการสร้างโครงการ"
              onClick={() => setCreating(false)}
            >
              <X size={17} />
            </button>
          </div>
          <label className="field project-name-field">
            <span>
              ชื่อโครงการ <i>*</i>
            </span>
            <input
              required
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              placeholder="เช่น โครงการพัฒนาระบบบริการลูกค้า"
            />
          </label>
          <div className="project-category-editor">
            <div className="project-category-heading">
              <strong>หมวดค่าใช้จ่ายและวงเงิน</strong>
              <button
                className="text-link"
                type="button"
                disabled={categoryDrafts.length >= budgetCategories.length}
                onClick={() =>
                  setCategoryDrafts((current) => [
                    ...current,
                    {
                      name:
                        budgetCategories.find(
                          (name) =>
                            !current.some((category) => category.name === name),
                        ) ?? budgetCategories[0],
                      amount: "",
                    },
                  ])
                }
              >
                <Plus size={15} />
                เพิ่มหมวด
              </button>
            </div>
            {categoryDrafts.map((category, index) => (
              <div className="project-category-row" key={index}>
                <label className="field">
                  <span>หมวดค่าใช้จ่าย</span>
                  <select
                    value={category.name}
                    onChange={(event) =>
                      setCategoryDrafts((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, name: event.target.value }
                            : item,
                        ),
                      )
                    }
                  >
                    {budgetCategories.map((name) => (
                      <option
                        key={name}
                        disabled={categoryDrafts.some(
                          (other, otherIndex) =>
                            otherIndex !== index && other.name === name,
                        )}
                      >
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>วงเงิน (บาท)</span>
                  <input
                    required
                    type="number"
                    min="1"
                    value={category.amount}
                    onChange={(event) =>
                      setCategoryDrafts((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, amount: event.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="0"
                  />
                </label>
                {categoryDrafts.length > 1 && (
                  <button
                    className="row-action remove-category"
                    type="button"
                    aria-label="ลบหมวดค่าใช้จ่าย"
                    onClick={() =>
                      setCategoryDrafts((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {error && (
            <p className="settings-error" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button
              className="button button-outline"
              type="button"
              onClick={() => setCreating(false)}
            >
              ยกเลิก
            </button>
            <button className="button button-primary" type="submit">
              <Check size={16} />
              บันทึกโครงการ
            </button>
          </div>
        </form>
      )}
      {projects.length === 0 ? (
        <section className="panel data-panel">
          <EmptyState text="ยังไม่มีโครงการงบประมาณในแผนกนี้" />
        </section>
      ) : (
        projects.map((project) => {
          const total = project.categories.reduce(
            (sum, category) => sum + category.amount,
            0,
          );
          const committed = project.categories.reduce(
            (sum, category) =>
              sum +
              getCommittedProjectCategoryAmount(project, category, requests),
            0,
          );
          return (
            <section
              className="panel data-panel project-budget-card"
              key={project.id}
            >
              <div className="panel-heading table-panel-heading">
                <div>
                  <h2>{project.name}</h2>
                  <p>
                    {department} · วงเงินรวม ฿{money(total)} · ใช้/ผูกพัน ฿
                    {money(committed)} · คงเหลือ ฿
                    {money(Math.max(0, total - committed))}
                  </p>
                </div>
              </div>
              <div className="table-scroll">
                <table className="request-table budget-table">
                  <thead>
                    <tr>
                      <th>หมวดค่าใช้จ่าย</th>
                      <th>วงเงิน</th>
                      <th>ใช้/ผูกพัน</th>
                      <th>คงเหลือ</th>
                      <th>การใช้งบ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {project.categories.map((category) => {
                      const used = getCommittedProjectCategoryAmount(
                        project,
                        category,
                        requests,
                      );
                      const percent =
                        category.amount > 0
                          ? Math.min(
                              100,
                              Math.round((used / category.amount) * 100),
                            )
                          : 0;
                      return (
                        <tr key={category.id}>
                          <td>{category.name}</td>
                          <td className="amount-cell">
                            ฿{money(category.amount)}
                          </td>
                          <td>฿{money(used)}</td>
                          <td className="amount-cell">
                            ฿{money(Math.max(0, category.amount - used))}
                          </td>
                          <td>
                            <div className="table-progress">
                              <span style={{ width: `${percent}%` }} />
                            </div>
                            <small className="percent-label">{percent}%</small>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })
      )}
    </>
  );
}

function HistoryPage({
  requests,
  statusFilter,
  setStatusFilter,
  onOpen,
  onExport,
}: {
  requests: BudgetRequest[];
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  onOpen: (request: BudgetRequest) => void;
  onExport: () => void;
}) {
  return (
    <section className="panel data-panel">
      <div className="panel-heading table-panel-heading">
        <div>
          <h2>ประวัติการพิจารณาคำขอ</h2>
          <p>รายการคำขอที่ดำเนินการแล้ว</p>
        </div>
        <button className="button button-outline" onClick={onExport}>
          <Download size={16} />
          ดาวน์โหลด
        </button>
      </div>
      <div className="history-filters">
        <button
          className={`filter-chip ${statusFilter === "ทั้งหมด" ? "selected" : ""}`}
          onClick={() => setStatusFilter("ทั้งหมด")}
        >
          ทั้งหมด
        </button>
        <button
          className={`filter-chip ${statusFilter === "อนุมัติแล้ว" ? "selected" : ""}`}
          onClick={() => setStatusFilter("อนุมัติแล้ว")}
        >
          อนุมัติแล้ว
        </button>
        <button
          className={`filter-chip ${statusFilter === "ไม่อนุมัติ" ? "selected" : ""}`}
          onClick={() => setStatusFilter("ไม่อนุมัติ")}
        >
          ไม่อนุมัติ
        </button>
      </div>
      <RequestTable requests={requests} onOpen={onOpen} />
      <TableFooter count={requests.length} />
    </section>
  );
}

function Reports({
  requests,
  onExport,
  onOpen,
}: {
  requests: BudgetRequest[];
  onExport: () => void;
  onOpen: (request: BudgetRequest) => void;
}) {
  const approved = requests.filter(
    (request) => request.status === "อนุมัติแล้ว",
  );
  const pending = requests.filter((request) => request.status === "รออนุมัติ");
  return (
    <>
      <section className="panel report-filter-panel">
        <div className="report-filter-copy">
          <span className="report-icon">
            <ChartNoAxesColumnIncreasing size={20} />
          </span>
          <div>
            <h2>กำหนดรายงาน</h2>
            <p>เลือกช่วงเวลาและรูปแบบข้อมูลที่ต้องการ</p>
          </div>
        </div>
        <div className="report-controls">
          <label className="field">
            <span>ปีงบประมาณ</span>
            <select defaultValue="2569">
              <option>2569</option>
              <option>2568</option>
            </select>
          </label>
          <label className="field">
            <span>ประเภทรายงาน</span>
            <select defaultValue="ภาพรวมงบประมาณ">
              <option>ภาพรวมงบประมาณ</option>
              <option>ประวัติคำขอ</option>
              <option>ผลการพิจารณา</option>
            </select>
          </label>
          <button
            className="button button-primary report-run"
            onClick={onExport}
          >
            <Download size={16} />
            ส่งออกรายงาน
          </button>
        </div>
      </section>
      <section className="report-summary-grid">
        <StatCard
          label="คำขอทั้งหมด"
          value={String(requests.length)}
          note="รายการในช่วงเวลาที่เลือก"
          icon={<FileText size={20} />}
        />
        <StatCard
          label="อนุมัติแล้ว"
          value={String(approved.length)}
          note="คำขอที่ผ่านการพิจารณา"
          icon={<CircleCheck size={20} />}
          tone="green"
        />
        <StatCard
          label="รอพิจารณา"
          value={String(pending.length)}
          note="รายการที่ยังไม่สรุปผล"
          icon={<Clock3 size={20} />}
          tone="orange"
        />
        <StatCard
          label="ยอดขอรวม"
          value={`฿${money(requests.reduce((sum, item) => sum + item.amount, 0))}`}
          note="ยอดเงินตามคำขอทั้งหมด"
          icon={<Wallet size={20} />}
          tone="purple"
        />
      </section>
      <section className="overview-grid report-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <h2>การใช้งบประมาณรายเดือน</h2>
              <p>เปรียบเทียบงบประมาณที่ใช้ในปี 2569</p>
            </div>
            <button className="select-button">
              ปี 2569 <ChevronDown size={14} />
            </button>
          </div>
          <div className="bar-chart" aria-label="กราฟการใช้งบประมาณรายเดือน">
            {[42, 58, 36, 75, 52, 86, 62, 47, 70, 55, 38, 63].map(
              (height, index) => (
                <div className="bar-group" key={index}>
                  <span style={{ height: `${height}%` }} />
                  <small>
                    {
                      [
                        "ม.ค.",
                        "ก.พ.",
                        "มี.ค.",
                        "เม.ย.",
                        "พ.ค.",
                        "มิ.ย.",
                        "ก.ค.",
                        "ส.ค.",
                        "ก.ย.",
                        "ต.ค.",
                        "พ.ย.",
                        "ธ.ค.",
                      ][index]
                    }
                  </small>
                </div>
              ),
            )}
          </div>
        </article>
        <article className="panel report-status-panel">
          <div className="panel-heading">
            <div>
              <h2>สถานะคำขอ</h2>
              <p>สรุปผลการพิจารณา</p>
            </div>
          </div>
          <div className="report-status-list">
            <div>
              <span className="status-dot approved-dot" />
              อนุมัติแล้ว<strong>{approved.length}</strong>
            </div>
            <div>
              <span className="status-dot pending-dot" />
              รอพิจารณา<strong>{pending.length}</strong>
            </div>
            <div>
              <span className="status-dot rejected-dot" />
              ไม่อนุมัติ
              <strong>
                {
                  requests.filter((request) => request.status === "ไม่อนุมัติ")
                    .length
                }
              </strong>
            </div>
          </div>
          <button
            className="button button-outline full-width"
            onClick={onExport}
          >
            <ArrowDownToLine size={16} />
            ดาวน์โหลดรายงาน CSV
          </button>
        </article>
      </section>
      <section className="panel data-panel report-table-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>รายละเอียดคำขอในรายงาน</h2>
            <p>ข้อมูลที่รวมอยู่ในรายงานปัจจุบัน</p>
          </div>
          <button className="text-link" onClick={onExport}>
            ส่งออกทั้งหมด <ChevronRight size={15} />
          </button>
        </div>
        <RequestTable requests={requests.slice(0, 5)} onOpen={onOpen} compact />
      </section>
    </>
  );
}

function SettingsPage({
  approvalLimits,
  onSaveApprovalLimits,
}: {
  approvalLimits: ApprovalLimits;
  onSaveApprovalLimits: (limits: ApprovalLimits) => void;
}) {
  const [draftLimits, setDraftLimits] = useState(approvalLimits);
  const [error, setError] = useState("");
  const permissionPages: { id: Page; label: string }[] = [
    { id: "overview", label: "ภาพรวม" },
    { id: "create", label: "สร้างคำขอ" },
    { id: "mine", label: "คำขอของฉัน" },
    { id: "approvals", label: "พิจารณา" },
    { id: "budgets", label: "โครงการและงบประมาณ" },
    { id: "history", label: "ประวัติ" },
    { id: "reports", label: "รายงาน" },
    { id: "settings", label: "ตั้งค่าระบบ" },
  ];

  const saveApprovalLimits = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      draftLimits.tier1Max <= 0 ||
      draftLimits.tier2Max <= draftLimits.tier1Max ||
      draftLimits.tier3Max <= draftLimits.tier2Max
    ) {
      setError("กรุณากำหนดวงเงินที่เพิ่มขึ้นตามลำดับทั้ง 3 ขั้น");
      return;
    }
    setError("");
    onSaveApprovalLimits(draftLimits);
  };

  return (
    <>
      <section className="panel data-panel approval-threshold-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>ช่วงวงเงินและขั้นอนุมัติ</h2>
            <p>กำหนดเพดานวงเงินแต่ละระดับ ระบบจะคำนวณขั้นอนุมัติให้คำขอใหม่</p>
          </div>
        </div>
        <form className="approval-limit-form" onSubmit={saveApprovalLimits}>
          <label className="field">
            <span>ขั้น 1: ไม่ต้องผ่านหัวหน้า (ไม่เกินบาท)</span>
            <input
              type="number"
              min="1"
              step="1"
              value={draftLimits.tier1Max}
              onChange={(event) =>
                setDraftLimits({
                  ...draftLimits,
                  tier1Max: Number(event.target.value),
                })
              }
            />
          </label>
          <label className="field">
            <span>ขั้น 2: หัวหน้าอนุมัติ ถึง (บาท)</span>
            <input
              type="number"
              min="1"
              step="1"
              value={draftLimits.tier2Max}
              onChange={(event) =>
                setDraftLimits({
                  ...draftLimits,
                  tier2Max: Number(event.target.value),
                })
              }
            />
          </label>
          <label className="field">
            <span>ขั้น 3: ผอ.ฝ่ายอนุมัติ ถึง (บาท)</span>
            <input
              type="number"
              min="1"
              step="1"
              value={draftLimits.tier3Max}
              onChange={(event) =>
                setDraftLimits({
                  ...draftLimits,
                  tier3Max: Number(event.target.value),
                })
              }
            />
          </label>
          <div className="approval-threshold-summary">
            <span>
              ≤ ฿{money(draftLimits.tier1Max)}: บัญชีตรวจสอบและการเงินทำจ่าย
            </span>
            <span>
              ฿{money(draftLimits.tier1Max + 1)}–฿{money(draftLimits.tier2Max)}:
              หัวหน้าแผนก → บัญชี/การเงิน
            </span>
            <span>
              ฿{money(draftLimits.tier2Max + 1)}–฿{money(draftLimits.tier3Max)}:
              หัวหน้าแผนก → ผอ.ฝ่าย → บัญชี/การเงิน
            </span>
            <span>
              &gt; ฿{money(draftLimits.tier3Max)}: หัวหน้าแผนก → ผอ.ฝ่าย →
              กรรมการผู้จัดการ → บัญชี/การเงิน
            </span>
          </div>
          {error && (
            <p className="settings-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-primary" type="submit">
            <Check size={16} />
            บันทึกช่วงวงเงิน
          </button>
        </form>
      </section>
      <section className="panel data-panel role-settings">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>บทบาทและสิทธิ์การเข้าถึง</h2>
            <p>ตรวจสอบเมนูที่ผู้ใช้แต่ละบทบาทสามารถใช้งานได้</p>
          </div>
          <span className="count-badge">
            <ShieldCheck size={14} /> 6 บทบาท
          </span>
        </div>
        <div className="table-scroll">
          <table className="request-table permission-table">
            <thead>
              <tr>
                <th>บทบาท</th>
                {permissionPages.map((item) => (
                  <th key={item.id}>{item.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role}>
                  <td>
                    <span className="role-name-cell">{role}</span>
                    <small className="table-subtext">
                      {roleDescriptions[role]}
                    </small>
                  </td>
                  {permissionPages.map((item) => (
                    <td className="permission-cell" key={item.id}>
                      {roleAccess[role].includes(item.id) ? (
                        <CircleCheck size={16} aria-label="อนุญาต" />
                      ) : (
                        <span aria-label="ไม่มีสิทธิ์">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="settings-notice">
          <CircleAlert size={16} />
          <span>
            การกำหนดสิทธิ์นี้เป็นตัวอย่างใน frontend เท่านั้น
            ต้องตรวจสอบสิทธิ์ซ้ำบน backend ก่อนใช้งานจริง
          </span>
        </div>
      </section>
    </>
  );
}

function RequestDetails({
  request,
  approvalLimits,
  onApprove,
  onReject,
  canDecide: allowDecision,
}: {
  request: BudgetRequest;
  approvalLimits: ApprovalLimits;
  onApprove: () => void;
  onReject: () => void;
  canDecide: boolean;
}) {
  const approvalStages =
    request.approvalPath ?? getApprovalPath(request.amount, approvalLimits);
  const currentStageIndex = request.approvalStage
    ? approvalStages.indexOf(request.approvalStage)
    : -1;

  return (
    <div className="details-layout">
      <div className="details-main">
        <section className="panel details-card">
          <div className="details-title-row">
            <div>
              <span className="request-id">คำขอ #{request.id}</span>
              <h2>{request.title}</h2>
              <span className="details-date">
                <CalendarDays size={14} />
                ส่งคำขอเมื่อ {request.date}
              </span>
            </div>
            <StatusPill status={request.status} />
          </div>
          <div className="details-rule" />
          <div className="details-field-grid">
            <DetailField label="หน่วยงาน" value={request.department} />
            <DetailField label="หมวดงบประมาณ" value={request.category} />
            <DetailField label="ปีงบประมาณ" value="2569" />
            <DetailField
              label="วันที่ต้องการใช้งบประมาณ"
              value={
                request.requestedDate
                  ? new Intl.DateTimeFormat("th-TH", {
                      dateStyle: "long",
                    }).format(new Date(`${request.requestedDate}T00:00:00`))
                  : "ไม่ได้ระบุ"
              }
            />
            <DetailField
              label="ประเภทการเบิก"
              value={request.reimbursementType ?? "ไม่ได้ระบุ"}
            />
            <DetailField
              label="ความเร่งด่วน"
              value={request.urgency ?? "ปกติ"}
            />
            {request.urgencyReason && (
              <DetailField
                label="เหตุผลที่ต้องการดำเนินการเร่งด่วน"
                value={request.urgencyReason}
              />
            )}
            <DetailField
              label="จำนวนเงินที่ขอ"
              value={`฿${money(request.amount)}`}
              strong
            />
          </div>
          <div className="details-purpose">
            <strong>รายละเอียดและวัตถุประสงค์</strong>
            <p>{request.purpose}</p>
          </div>
        </section>
        <section className="panel attachment-list">
          <div className="panel-heading">
            <div>
              <h2>หลักฐานค่าใช้จ่าย</h2>
              <p>
                {request.projectName ?? "ไม่ได้ระบุโครงการ"} ·{" "}
                {request.category}
              </p>
            </div>
            <span className="count-badge">
              {request.attachments?.length ?? 0} ไฟล์
            </span>
          </div>
          {request.attachments?.length ? (
            request.attachments.map((attachment, index) => (
              <div
                className="attachment-file"
                key={`${attachment.name}-${index}`}
              >
                <span className="file-icon">
                  <FileText size={19} />
                </span>
                <span>
                  <strong>{attachment.name}</strong>
                  <small>
                    {attachment.type || "ไฟล์แนบ"} ·{" "}
                    {formatFileSize(attachment.size)}
                  </small>
                </span>
                <button
                  type="button"
                  className="row-action"
                  aria-label={`ดาวน์โหลด ${attachment.name}`}
                  onClick={() => {
                    const url = URL.createObjectURL(attachment.file);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = attachment.name;
                    link.click();
                    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                  }}
                >
                  <Download size={16} />
                </button>
              </div>
            ))
          ) : (
            <EmptyState text="ไม่มีหลักฐานแนบสำหรับหมวดค่าใช้จ่ายนี้" />
          )}
        </section>
        <section className="panel timeline-panel">
          <div className="panel-heading">
            <div>
              <h2>ประวัติการดำเนินการ</h2>
              <p>ความคืบหน้าของคำขอ</p>
            </div>
          </div>
          <div className="timeline">
            <div className="timeline-entry done">
              <span className="timeline-mark">
                <Check size={13} />
              </span>
              <div>
                <strong>ส่งคำขอเรียบร้อย</strong>
                <small>{request.date} · ส่งคำขอเพื่อพิจารณา</small>
              </div>
            </div>
            {approvalStages.map((stage, index) => {
              const isDone =
                request.status === "อนุมัติแล้ว" ||
                (currentStageIndex >= 0 && index < currentStageIndex);
              const isCurrent =
                currentStageIndex === index &&
                (request.status === "รออนุมัติ" ||
                  request.status === "ไม่อนุมัติ");
              return (
                <div
                  className={`timeline-entry ${isDone ? "done" : isCurrent ? "current" : ""}`}
                  key={stage}
                >
                  <span className="timeline-mark">
                    {isDone ? (
                      <Check size={13} />
                    ) : isCurrent ? (
                      <Clock3 size={13} />
                    ) : (
                      <span />
                    )}
                  </span>
                  <div>
                    <strong>{getApprovalStageLabel(stage)}</strong>
                    <small>
                      {isDone
                        ? "ผ่านการพิจารณาแล้ว"
                        : isCurrent && request.status === "ไม่อนุมัติ"
                          ? "ไม่อนุมัติในขั้นตอนนี้"
                          : isCurrent
                            ? "รอการพิจารณาในขั้นตอนนี้"
                            : "รอการพิจารณาในขั้นก่อนหน้า"}
                    </small>
                  </div>
                </div>
              );
            })}
            {request.status === "ไม่อนุมัติ" && !request.approvalStage && (
              <div className="timeline-entry current">
                <span className="timeline-mark">
                  <X size={13} />
                </span>
                <div>
                  <strong>ไม่อนุมัติ</strong>
                  <small>บันทึกผลการพิจารณาแล้ว</small>
                </div>
              </div>
            )}
            {request.status === "อนุมัติแล้ว" && (
              <div className="timeline-entry done">
                <span className="timeline-mark">
                  <Check size={13} />
                </span>
                <div>
                  <strong>อนุมัติครบทุกขั้นตอน</strong>
                  <small>คำขอผ่านการพิจารณาแล้ว</small>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
      <aside className="details-side">
        <section className="panel detail-amount">
          <span>จำนวนเงินที่ขอ</span>
          <strong>฿{money(request.amount)}</strong>
          <small>โครงการ {request.projectName ?? "ไม่ได้ระบุ"}</small>
          <small>หมวด {request.category}</small>
          {request.status === "รออนุมัติ" && allowDecision && (
            <div className="decision-actions">
              <button
                className="button button-primary full-width"
                onClick={onApprove}
              >
                <Check size={16} />
                {request.approvalStage === "ฝ่ายการเงิน"
                  ? "ตรวจสอบและยืนยันการจ่าย"
                  : "อนุมัติคำขอ"}
              </button>
              <button
                className="button button-danger full-width"
                onClick={onReject}
              >
                <X size={16} />
                ไม่อนุมัติ
              </button>
            </div>
          )}
        </section>
        <section className="panel info-card">
          <div className="tips-title">
            <CircleAlert size={17} />
            <h2>ข้อมูลการพิจารณา</h2>
          </div>
          <p>โปรดตรวจสอบรายละเอียดคำขอและเอกสารประกอบให้ครบถ้วนก่อนบันทึกผล</p>
        </section>
        <div className="workflow-card detail-workflow">
          <strong>ขั้นตอนการพิจารณา</strong>
          <WorkflowStep number="1" label="ส่งคำขอ" active />
          {approvalStages.map((stage, index) => (
            <WorkflowStep
              key={stage}
              number={String(index + 2)}
              label={getApprovalStageLabel(stage)}
              active={
                request.status === "อนุมัติแล้ว" ||
                (currentStageIndex >= 0 &&
                  index <= currentStageIndex &&
                  (request.status === "รออนุมัติ" ||
                  request.status === "ไม่อนุมัติ"
                    ? index < currentStageIndex
                    : true))
              }
            />
          ))}
          <WorkflowStep
            number={String(approvalStages.length + 2)}
            label="เสร็จสิ้น"
            active={request.status === "อนุมัติแล้ว"}
          />
        </div>
      </aside>
    </div>
  );
}

function DetailField({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="detail-field">
      <span>{label}</span>
      <strong className={strong ? "highlight-value" : ""}>{value}</strong>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="empty-state">
      <span>
        <FileText size={22} />
      </span>
      <strong>{text}</strong>
    </div>
  );
}

function Modal({
  type,
  request,
  note,
  setNote,
  onClose,
  onConfirm,
}: {
  type: "approve" | "reject";
  request: BudgetRequest;
  note: string;
  setNote: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const isApprove = type === "approve";
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button className="modal-close" aria-label="ปิด" onClick={onClose}>
          <X size={18} />
        </button>
        <span className={`modal-icon ${isApprove ? "green" : "red"}`}>
          {isApprove ? <CircleCheck size={24} /> : <CircleAlert size={24} />}
        </span>
        <h2 id="modal-title">
          {isApprove
            ? request.approvalStage === "ฝ่ายการเงิน"
              ? "ยืนยันการตรวจสอบและจ่ายเงิน"
              : "ยืนยันการอนุมัติคำขอ"
            : "ไม่อนุมัติคำขอ"}
        </h2>
        <p className="modal-description">{`คำขอ #${request.id} · ${request.title}`}</p>
        <div className="modal-request-summary">
          <span>จำนวนเงินที่ขอ</span>
          <strong>฿{money(request.amount)}</strong>
        </div>
        <label className="field modal-field">
          <span>{isApprove ? "หมายเหตุ (ถ้ามี)" : "เหตุผลที่ไม่อนุมัติ"}</span>
          <textarea
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={
              isApprove
                ? "เพิ่มหมายเหตุสำหรับคำขอนี้"
                : "ระบุเหตุผลเพื่อแจ้งให้ผู้ขอทราบ"
            }
          />
        </label>
        <div className="modal-actions">
          <button className="button button-outline" onClick={onClose}>
            ยกเลิก
          </button>
          <button
            className={`button ${isApprove ? "button-primary" : "button-danger"}`}
            onClick={onConfirm}
          >
            {isApprove
              ? request.approvalStage === "ฝ่ายการเงิน"
                ? "ยืนยันการจ่าย"
                : "ยืนยันอนุมัติ"
              : "ยืนยันไม่อนุมัติ"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default App;
