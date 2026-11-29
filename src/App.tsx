import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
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
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  Mail,
  Menu,
  Paperclip,
  Pencil,
  Plus,
  Printer,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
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
  | "fiscal-settings"
  | "budget-report"
  | "history"
  | "reports"
  | "details"
  | "settings"
  | "users";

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

type UserAccount = SessionUser & {
  id: string;
  email: string;
  active: boolean;
  lastActive?: string;
};

type UserForm = Pick<
  UserAccount,
  "username" | "displayName" | "email" | "department" | "role"
>;

type UserAuditEvent = {
  id: string;
  action: string;
  actor: string;
  occurredAt: string;
};

type RequestStatus =
  | "รออนุมัติ"
  | "ขอแก้ไข"
  | "อนุมัติแล้ว"
  | "ไม่อนุมัติ"
  | "กำลังดำเนินการ"
  | "ยกเลิกแล้ว";
type RequestUrgency = "ปกติ" | "เร่งด่วน" | "เร่งด่วนมาก";
type RequestReimbursementType = "เบิกล่วงหน้า" | "เบิกย้อนหลัง";
type PaymentMethod = "เงินโอน" | "เงินสด";

type PaymentDetails =
  | {
      method: "เงินโอน";
      transactionReference?: string;
      recipientBankAccount?: string;
    }
  | {
      method: "เงินสด";
      recipientName?: string;
      voucherNumber?: string;
      citizenIdLast4?: string;
      hasSignedReceipt?: boolean;
    };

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
  fiscalYearId: string;
  categories: ProjectBudgetCategory[];
};

type FiscalYear = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: "เปิด" | "ปิดแล้ว";
};

type BudgetClosingDisposition = "คืนเข้าคลัง" | "ยกไปปีถัดไป" | "อื่น ๆ";

type BudgetClosingRecord = {
  fiscalYearId: string;
  projectId: string;
  projectName: string;
  remainingAmount: number;
  disposition: BudgetClosingDisposition;
  note: string;
  recordedBy: string;
  recordedAt: string;
};

type BudgetClosingDraft = Pick<
  BudgetClosingRecord,
  "disposition" | "note" | "recordedBy" | "recordedAt"
>;

type RequestEvidence = {
  name: string;
  size: number;
  type: string;
  file?: File;
  dataUrl?: string;
};

type ApprovalLimits = {
  tier1Max: number;
  tier2Max: number;
  tier3Max: number;
};

type RoleRequestLimits = Record<UserRole, number>;

type ApprovalHistoryEntry = {
  stage: ApprovalRole;
  reviewerRole: UserRole;
  reviewerName: string;
  decision: "อนุมัติ" | "ไม่อนุมัติ" | "แก้ไข";
  decidedAt: string;
  note: string;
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
  paymentDetails?: PaymentDetails;
  projectId?: string;
  projectName?: string;
  fiscalYearId?: string;
  budgetAllocations?: ProjectBudgetAllocation[];
  approvalPath?: ApprovalRole[];
  approvalHistory?: ApprovalHistoryEntry[];
  attachments?: RequestEvidence[];
  isDemo?: boolean;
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
  paymentMethod: PaymentMethod;
  transactionReference: string;
  recipientBankAccount: string;
  cashRecipientName: string;
  cashVoucherNumber: string;
  cashCitizenId: string;
  cashCitizenIdLast4: string;
  cashHasSignedReceipt: boolean;
  projectId: string;
  attachments: RequestEvidence[];
};

const initialRequests: BudgetRequest[] = [
  {
    id: "2569-024",
    title: "ค่าเดินทางเข้าพบลูกค้าและประชุมโครงการ",
    department: "ฝ่ายขาย",
    category: "การเดินทางและรับรองลูกค้า",
    amount: 30000,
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
    amount: 40000,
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
    amount: 40000,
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
    amount: 30000,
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
    amount: 35000,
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
    amount: 30000,
    date: "08 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose:
      "เชื่อมข้อมูลการขายและประวัติลูกค้า เพื่อให้ทีมขายติดตามโอกาสทางธุรกิจได้สะดวกขึ้น",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
    approvalStage: "หัวหน้าแผนก",
  },
  {
    id: "2569-018",
    title: "โครงการพัฒนาช่องทางขายสินค้าออนไลน์",
    department: "ฝ่ายบริหารทั่วไป",
    category: "โครงการพัฒนาธุรกิจ",
    amount: 20000,
    date: "05 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "ขยายช่องทางจำหน่ายและเพิ่มโอกาสเข้าถึงลูกค้าผ่านแพลตฟอร์มออนไลน์",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
    approvalStage: "หัวหน้าแผนก",
  },
  {
    id: "2569-017",
    title: "จัดอบรมทักษะการบริหารทีมขาย",
    department: "ฝ่ายขาย",
    category: "การฝึกอบรม",
    projectName: "โครงการขยายฐานลูกค้าองค์กร",
    projectId: "sales-growth",
    amount: 20000,
    date: "04 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "พัฒนาทักษะการวางแผนและการดูแลผลการขายของทีม",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
  },
  {
    id: "2569-016",
    title: "จัดซื้อเครื่องมือวิเคราะห์งบประมาณ",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "ซอฟต์แวร์และระบบงาน",
    projectName: "โครงการพัฒนาระบบบัญชี",
    projectId: "finance-systems",
    amount: 15000,
    date: "03 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "รองรับการจัดทำรายงานงบประมาณและติดตามการใช้จ่าย",
    requesterRole: "ฝ่ายการเงิน",
    requesterUsername: "ฝ่ายการเงิน",
    approvalStage: "หัวหน้าแผนก",
  },
  {
    id: "2569-015",
    title: "ปรับปรุงพื้นที่สำนักงานสาขา",
    department: "ฝ่ายบริหารทั่วไป",
    category: "อุปกรณ์สำนักงาน",
    projectName: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    projectId: "general-operations",
    amount: 20000,
    date: "02 พ.ย. 2569",
    status: "กำลังดำเนินการ",
    purpose: "ปรับปรุงพื้นที่ทำงานให้รองรับการใช้งานและการทำงานร่วมกัน",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
    approvalStage: "คณะกรรมการบริหาร",
  },
  {
    id: "2569-014",
    title: "จัดซื้ออุปกรณ์ประชุมและนำเสนอ",
    department: "ฝ่ายบริหารทั่วไป",
    category: "อุปกรณ์สำนักงาน",
    projectName: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    projectId: "general-operations",
    amount: 2500,
    date: "01 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "จัดหาอุปกรณ์สำหรับการประชุมและงานนำเสนอภายใน",
    requesterRole: "พนักงาน",
    requesterUsername: "แอดมิน",
    approvalStage: "ฝ่ายการเงิน",
  },
  {
    id: "2569-025",
    title: "จัดหาอุปกรณ์สำนักงานสำหรับทีมขาย",
    department: "ฝ่ายขาย",
    category: "อุปกรณ์สำนักงาน",
    amount: 28000,
    date: "19 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "จัดหาอุปกรณ์ทำงานเพิ่มเติมสำหรับทีมขายในไตรมาสถัดไป",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
    approvalStage: "หัวหน้าแผนก",
  },
  {
    id: "2569-026",
    title: "ขยายพื้นที่เก็บเอกสารของแผนก",
    department: "ฝ่ายขาย",
    category: "อุปกรณ์สำนักงาน",
    amount: 85000,
    date: "20 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "จัดเตรียมพื้นที่เก็บเอกสารและอุปกรณ์ให้มีความปลอดภัย",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
    approvalStage: "ผู้บริหาร",
  },
  {
    id: "2569-027",
    title: "จัดจ้างที่ปรึกษาตรวจสอบระบบงบประมาณ",
    department: "ฝ่ายบริหารทั่วไป",
    category: "โครงการพัฒนาธุรกิจ",
    amount: 350000,
    date: "21 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "ตรวจสอบและปรับปรุงระบบควบคุมงบประมาณขององค์กร",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
    approvalStage: "คณะกรรมการบริหาร",
  },
  {
    id: "2569-028",
    title: "ตรวจจ่ายค่าเดินทางสำรองสำหรับโครงการเร่งด่วน",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "การเดินทางและรับรองลูกค้า",
    amount: 2800,
    date: "22 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "เบิกสำรองค่าเดินทางสำหรับโครงการที่เริ่มดำเนินการทันที",
    requesterRole: "ฝ่ายการเงิน",
    requesterUsername: "ฝ่ายการเงิน",
    approvalStage: "ฝ่ายการเงิน",
  },
  {
    id: "2569-029",
    title: "อนุมัติแผนลงทุนเทคโนโลยีองค์กร",
    department: "ฝ่ายบริหารทั่วไป",
    category: "ซอฟต์แวร์และระบบงาน",
    amount: 480000,
    date: "23 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "วางระบบเทคโนโลยีและความปลอดภัยเพื่อรองรับการเติบโต",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
    approvalStage: "คณะกรรมการบริหาร",
  },
  {
    id: "2569-030",
    title: "จัดซื้ออุปกรณ์จัดเก็บข้อมูลทีมขาย",
    department: "ฝ่ายขาย",
    category: "อุปกรณ์สำนักงาน",
    projectId: "sales-growth",
    projectName: "โครงการขยายฐานลูกค้าองค์กร",
    amount: 10000,
    date: "20 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "จัดซื้ออุปกรณ์จัดเก็บข้อมูลสำหรับเอกสารลูกค้า",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
    reimbursementType: "เบิกล่วงหน้า",
  },
  {
    id: "2569-031",
    title: "ค่าเดินทางเข้าพบลูกค้าประจำเดือน",
    department: "ฝ่ายขาย",
    category: "การเดินทางและรับรองลูกค้า",
    projectId: "sales-growth",
    projectName: "โครงการขยายฐานลูกค้าองค์กร",
    amount: 12000,
    date: "19 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "สำรองค่าเดินทางเพื่อเข้าพบลูกค้าองค์กร",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
    reimbursementType: "เบิกล่วงหน้า",
  },
  {
    id: "2569-032",
    title: "สำรองจัดซื้ออุปกรณ์ตรวจนับครุภัณฑ์",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "อุปกรณ์สำนักงาน",
    projectId: "finance-systems",
    projectName: "โครงการพัฒนาระบบบัญชี",
    amount: 10000,
    date: "15 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "สำรองค่าใช้จ่ายจัดซื้ออุปกรณ์สำหรับตรวจนับครุภัณฑ์ประจำปี",
    requesterRole: "ฝ่ายการเงิน",
    requesterUsername: "ฝ่ายการเงิน",
    reimbursementType: "เบิกล่วงหน้า",
  },
  {
    id: "2569-033",
    title: "อบรมการจัดทำรายงานบัญชีประจำเดือน",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "การฝึกอบรม",
    projectId: "finance-systems",
    projectName: "โครงการพัฒนาระบบบัญชี",
    amount: 4000,
    date: "18 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "อบรมการใช้งานเครื่องมือและมาตรฐานการจัดทำรายงานบัญชี",
    requesterRole: "ฝ่ายการเงิน",
    requesterUsername: "ฝ่ายการเงิน",
    reimbursementType: "เบิกย้อนหลัง",
  },
  {
    id: "2569-034",
    title: "จัดทำสื่อประชาสัมพันธ์โครงการองค์กร",
    department: "ฝ่ายบริหารทั่วไป",
    category: "โครงการพัฒนาธุรกิจ",
    projectId: "general-operations",
    projectName: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    amount: 6000,
    date: "17 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "จัดทำสื่อประชาสัมพันธ์ความคืบหน้าโครงการภายในองค์กร",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
    reimbursementType: "เบิกล่วงหน้า",
  },
  {
    id: "2569-035",
    title: "จัดซื้ออุปกรณ์เสริมสำหรับห้องประชุม",
    department: "ฝ่ายบริหารทั่วไป",
    category: "การตลาดและประชาสัมพันธ์",
    projectId: "general-operations",
    projectName: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    amount: 2000,
    date: "16 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "จัดหาอุปกรณ์เพื่อสนับสนุนการประชุมและการนำเสนอ",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
    reimbursementType: "เบิกย้อนหลัง",
  },
  {
    id: "2569-036",
    title: "อบรมทักษะการขายสำหรับทีมงาน",
    department: "ฝ่ายขาย",
    category: "การฝึกอบรม",
    projectId: "sales-growth",
    projectName: "โครงการขยายฐานลูกค้าองค์กร",
    amount: 5000,
    date: "14 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "อบรมทักษะการนำเสนอผลิตภัณฑ์และการดูแลลูกค้า",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
    reimbursementType: "เบิกย้อนหลัง",
  },
  {
    id: "2569-037",
    title: "ปรับปรุงอุปกรณ์จัดเก็บเอกสารส่วนกลาง",
    department: "ฝ่ายบริหารทั่วไป",
    category: "อุปกรณ์สำนักงาน",
    projectId: "general-operations",
    projectName: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    amount: 3000,
    date: "12 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "ปรับปรุงอุปกรณ์จัดเก็บเอกสารของหน่วยงาน",
    requesterRole: "แอดมิน",
    requesterUsername: "แอดมิน",
    reimbursementType: "เบิกย้อนหลัง",
  },
  {
    id: "2569-038",
    title: "อบรมการใช้งานระบบบัญชีรุ่นใหม่",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "การฝึกอบรม",
    projectId: "finance-systems",
    projectName: "โครงการพัฒนาระบบบัญชี",
    amount: 2000,
    date: "10 พ.ย. 2569",
    status: "อนุมัติแล้ว",
    purpose: "อบรมการใช้งานระบบบัญชีแก่เจ้าหน้าที่ที่เกี่ยวข้อง",
    requesterRole: "ฝ่ายการเงิน",
    requesterUsername: "ฝ่ายการเงิน",
    reimbursementType: "เบิกล่วงหน้า",
  },
  {
    id: "2569-039",
    title: "จัดซื้ออุปกรณ์สำนักงานสำหรับทีมขาย",
    department: "ฝ่ายขาย",
    category: "อุปกรณ์สำนักงาน",
    projectId: "sales-growth",
    projectName: "โครงการขยายฐานลูกค้าองค์กร",
    amount: 2500,
    date: "21 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "จัดซื้ออุปกรณ์สำนักงานเพิ่มเติมสำหรับการทำงานของทีมขาย",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
    approvalStage: "ฝ่ายการเงิน",
    approvalPath: ["หัวหน้าแผนก", "ฝ่ายการเงิน"],
    approvalHistory: [
      {
        stage: "หัวหน้าแผนก",
        reviewerRole: "หัวหน้าแผนก",
        reviewerName: "หัวหน้าแผนก",
        decision: "อนุมัติ",
        decidedAt: "21 พ.ย. 2569 10:00",
        note: "ตรวจสอบรายละเอียดและเอกสารเบื้องต้นแล้ว",
      },
    ],
  },
  {
    id: "2569-040",
    title: "จัดซื้อวัสดุสำนักงานสำหรับฝ่ายขาย",
    department: "ฝ่ายขาย",
    category: "อุปกรณ์สำนักงาน",
    projectId: "sales-growth",
    projectName: "โครงการขยายฐานลูกค้าองค์กร",
    amount: 4500,
    date: "21 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "คำขอที่หัวหน้าแผนกตรวจสอบแล้วและรอฝ่ายการเงินพิจารณา",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
    approvalStage: "ฝ่ายการเงิน",
    approvalPath: ["หัวหน้าแผนก", "ฝ่ายการเงิน"],
    approvalHistory: [
      {
        stage: "หัวหน้าแผนก",
        reviewerRole: "หัวหน้าแผนก",
        reviewerName: "ธนกร วัฒนชัย",
        decision: "อนุมัติ",
        decidedAt: "21 พ.ย. 2569 09:30",
        note: "อนุมัติตามรายละเอียดและงบประมาณของโครงการ",
      },
    ],
  },
  {
    id: "2569-041",
    title: "ต่ออายุซอฟต์แวร์ระบบบัญชี",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "ซอฟต์แวร์และระบบงาน",
    projectId: "finance-systems",
    projectName: "โครงการพัฒนาระบบบัญชี",
    amount: 12000,
    date: "21 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "คำขอต่ออายุระบบงานที่ผ่านการตรวจสอบจากหัวหน้าแล้ว",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
    approvalStage: "ฝ่ายการเงิน",
    approvalPath: ["หัวหน้าแผนก", "ฝ่ายการเงิน"],
    approvalHistory: [
      {
        stage: "หัวหน้าแผนก",
        reviewerRole: "หัวหน้าแผนก",
        reviewerName: "ธนกร วัฒนชัย",
        decision: "อนุมัติ",
        decidedAt: "21 พ.ย. 2569 09:45",
        note: "ตรวจสอบความจำเป็นและรายละเอียดโครงการแล้ว",
      },
    ],
  },
  {
    id: "2569-042",
    title: "จัดทำสื่อประชาสัมพันธ์สินค้าใหม่",
    department: "ฝ่ายขาย",
    category: "การตลาดและประชาสัมพันธ์",
    projectId: "sales-growth",
    projectName: "โครงการขยายฐานลูกค้าองค์กร",
    amount: 35000,
    date: "21 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "คำขอที่ผ่านการพิจารณาจากหัวหน้าและผู้บริหารแล้ว",
    requesterRole: "แอดมิน",
    requesterUsername: "แอดมิน",
    approvalStage: "ฝ่ายการเงิน",
    approvalPath: ["หัวหน้าแผนก", "ผู้บริหาร", "ฝ่ายการเงิน"],
    approvalHistory: [
      {
        stage: "หัวหน้าแผนก",
        reviewerRole: "หัวหน้าแผนก",
        reviewerName: "ธนกร วัฒนชัย",
        decision: "อนุมัติ",
        decidedAt: "21 พ.ย. 2569 09:00",
        note: "อนุมัติรายละเอียดคำขอ",
      },
      {
        stage: "ผู้บริหาร",
        reviewerRole: "ผู้บริหาร",
        reviewerName: "ณัฐวุฒิ ภูมิรักษ์",
        decision: "อนุมัติ",
        decidedAt: "21 พ.ย. 2569 09:20",
        note: "อนุมัติแผนและความจำเป็นของโครงการ",
      },
    ],
  },
  {
    id: "2569-043",
    title: "พัฒนาระบบบริหารจัดการองค์กร",
    department: "ฝ่ายบริหารทั่วไป",
    category: "อุปกรณ์สำนักงาน",
    budgetCategory: "อุปกรณ์สำนักงาน",
    projectId: "general-operations",
    projectName: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    budgetAllocations: [
      {
        projectId: "general-operations",
        category: "อุปกรณ์สำนักงาน",
        amount: 310000,
      },
    ],
    amount: 310000,
    date: "21 พ.ย. 2569",
    status: "รออนุมัติ",
    purpose: "คำขอวงเงินสูงที่ผ่านหัวหน้าแผนกแล้วและรอคณะกรรมการพิจารณา",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
    approvalStage: "คณะกรรมการบริหาร",
    approvalPath: ["หัวหน้าแผนก", "คณะกรรมการบริหาร", "ฝ่ายการเงิน"],
    approvalHistory: [
      {
        stage: "หัวหน้าแผนก",
        reviewerRole: "หัวหน้าแผนก",
        reviewerName: "หัวหน้าแผนก",
        decision: "อนุมัติ",
        decidedAt: "21 พ.ย. 2569 09:00",
        note: "อนุมัติให้เสนอคณะกรรมการพิจารณา",
      },
    ],
  },
  {
    id: "2569-013",
    title: "จัดซื้อชุดอุปกรณ์สำหรับการประชุมไกล",
    department: "ฝ่ายบริหารทั่วไป",
    category: "อุปกรณ์สำนักงาน",
    amount: 45000,
    date: "31 ต.ค. 2569",
    status: "อนุมัติแล้ว",
    purpose: "รองรับการประชุมระยะไกลและการประสานงานระหว่างหน่วยงาน",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
  },
  {
    id: "2569-012",
    title: "พัฒนาชุดรายงานติดตามงบประมาณ",
    department: "ฝ่ายบัญชีและการเงิน",
    category: "ซอฟต์แวร์และระบบงาน",
    amount: 80000,
    date: "30 ต.ค. 2569",
    status: "อนุมัติแล้ว",
    purpose: "เพิ่มความถูกต้องในการติดตามงบประมาณรายโครงการ",
    requesterRole: "ฝ่ายการเงิน",
    requesterUsername: "ฝ่ายการเงิน",
  },
  {
    id: "2569-011",
    title: "จัดทำแผนการตลาดประจำไตรมาส",
    department: "ฝ่ายขาย",
    category: "การตลาดและประชาสัมพันธ์",
    amount: 27000,
    date: "29 ต.ค. 2569",
    status: "ไม่อนุมัติ",
    purpose: "ขยายการเข้าถึงลูกค้าผ่านแคมเปญและกิจกรรมตลาด",
    requesterRole: "พนักงาน",
    requesterUsername: "พนักงาน",
  },
  {
    id: "2569-010",
    title: "ปรับปรุงระบบบัญชีสำหรับทีมบริหาร",
    department: "ฝ่ายบริหารทั่วไป",
    category: "ซอฟต์แวร์และระบบงาน",
    amount: 120000,
    date: "28 ต.ค. 2569",
    status: "กำลังดำเนินการ",
    purpose: "จัดทำรายงานงบประมาณและสรุปผลที่ใช้งานร่วมกับฝ่ายบริหาร",
    requesterRole: "แอดมิน",
    requesterUsername: "แอดมิน",
  },
  {
    id: "2569-009",
    title: "จัดอบรมแผนงานเชิงกลยุทธ์",
    department: "ฝ่ายบริหารทั่วไป",
    category: "การฝึกอบรม",
    amount: 65000,
    date: "27 ต.ค. 2569",
    status: "อนุมัติแล้ว",
    purpose: "พัฒนาทักษะการวางแผนเชิงกลยุทธ์ให้ผู้บริหารระดับกลาง",
    requesterRole: "ผู้บริหาร",
    requesterUsername: "ผู้บริหาร",
  },
  {
    id: "2569-008",
    title: "จัดซื้ออุปกรณ์ติดตามผลการขาย",
    department: "ฝ่ายขาย",
    category: "อุปกรณ์สำนักงาน",
    amount: 24000,
    date: "26 ต.ค. 2569",
    status: "อนุมัติแล้ว",
    purpose: "เพิ่มประสิทธิภาพการติดตามยอดขายและความคืบหน้าโครงการ",
    requesterRole: "หัวหน้าแผนก",
    requesterUsername: "หัวหน้าแผนก",
  },
];

const initialDemoRequestIds = new Set(initialRequests.map((request) => request.id));

const createDemoEvidence = (request: BudgetRequest): RequestEvidence => {
  const contents = [
    "เอกสารประกอบตัวอย่างสำหรับทดสอบระบบ (ข้อมูลจำลอง)",
    `เลขที่คำขอ: ${request.id}`,
    `รายการ: ${request.title}`,
    `หน่วยงาน: ${request.department}`,
    `โครงการ: ${request.projectName ?? "ไม่ได้ระบุ"}`,
    `หมวด: ${request.category}`,
    `จำนวนเงิน: ${money(request.amount)} บาท`,
    `วัตถุประสงค์: ${request.purpose}`,
  ].join("\n");

  return {
    name: `เอกสารประกอบ-${request.id}.txt`,
    size: new TextEncoder().encode(contents).length,
    type: "text/plain",
    dataUrl: `data:text/plain;charset=utf-8,${encodeURIComponent(contents)}`,
  };
};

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
    label: "งานฝ่ายการเงิน",
    items: [
      {
        id: "fiscal-settings" as const,
        label: "ตั้งค่ารอบปีงบประมาณ",
        icon: CalendarDays,
      },
      {
        id: "budget-report" as const,
        label: "รายงานงบประมาณ",
        icon: ChartNoAxesColumnIncreasing,
      },
    ],
  },
  {
    label: "ประวัติและรายงาน",
    items: [{ id: "history" as const, label: "ประวัติการพิจารณา", icon: History }],
  },
  {
    label: "ระบบ",
    items: [
      { id: "settings" as const, label: "ตั้งค่าระบบ", icon: Settings },
      { id: "users" as const, label: "ผู้ใช้งานและภาพรวม", icon: Users },
    ],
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
const paymentMethods: PaymentMethod[] = ["เงินโอน", "เงินสด"];

const initialApprovalLimits: ApprovalLimits = {
  tier1Max: 3000,
  tier2Max: 30000,
  tier3Max: 300000,
};

const initialRoleRequestLimits: RoleRequestLimits = {
  พนักงาน: 300000,
  หัวหน้าแผนก: 400000,
  ฝ่ายการเงิน: 350000,
  ผู้บริหาร: 800000,
  คณะกรรมการบริหาร: 500000,
  แอดมิน: 1000000,
};

const migrateRoleRequestLimits = (
  limits: RoleRequestLimits,
): RoleRequestLimits => ({
  ...limits,
  พนักงาน:
    limits["พนักงาน"] === 30000 ? 300000 : limits["พนักงาน"],
  หัวหน้าแผนก:
    limits["หัวหน้าแผนก"] === 100000
      ? 400000
      : limits["หัวหน้าแผนก"],
  ฝ่ายการเงิน:
    limits["ฝ่ายการเงิน"] === 200000
      ? 350000
      : limits["ฝ่ายการเงิน"],
  ผู้บริหาร:
    limits["ผู้บริหาร"] === 300000
      ? 800000
      : limits["ผู้บริหาร"],
});

const defaultFiscalYear: FiscalYear = {
  id: "fiscal-year-2569",
  name: "ปีงบ 2569",
  startDate: "2026-01-01",
  endDate: "2026-12-31",
  status: "เปิด",
};

const initialFiscalYears: FiscalYear[] = [defaultFiscalYear];

const migrateRequestFiscalYear = (requests: BudgetRequest[]) =>
  requests.map((request) => ({
    ...request,
    fiscalYearId: request.fiscalYearId ?? defaultFiscalYear.id,
  }));

const migrateProjectFiscalYear = (project: BudgetProject): BudgetProject => ({
  ...project,
  fiscalYearId: project.fiscalYearId ?? defaultFiscalYear.id,
});

const initialProjects: BudgetProject[] = [
  {
    id: "sales-growth",
    name: "โครงการขยายฐานลูกค้าองค์กร",
    department: "ฝ่ายขาย",
    fiscalYearId: defaultFiscalYear.id,
    categories: [
      {
        id: "sales-travel",
        name: "การเดินทางและรับรองลูกค้า",
        amount: 192500,
        used: 20000,
      },
      {
        id: "sales-training",
        name: "การฝึกอบรม",
        amount: 122500,
        used: 8000,
      },
      {
        id: "sales-marketing",
        name: "การตลาดและประชาสัมพันธ์",
        amount: 140000,
        used: 4000,
      },
      {
        id: "sales-software",
        name: "ซอฟต์แวร์และระบบงาน",
        amount: 70000,
        used: 2500,
      },
      {
        id: "sales-equipment",
        name: "อุปกรณ์สำนักงาน",
        amount: 105000,
        used: 0,
      },
      {
        id: "sales-business",
        name: "โครงการพัฒนาธุรกิจ",
        amount: 70000,
        used: 0,
      },
    ],
  },
  {
    id: "finance-systems",
    name: "โครงการพัฒนาระบบบัญชี",
    department: "ฝ่ายบัญชีและการเงิน",
    fiscalYearId: defaultFiscalYear.id,
    categories: [
      {
        id: "finance-software",
        name: "ซอฟต์แวร์และระบบงาน",
        amount: 150000,
        used: 12000,
      },
      {
        id: "finance-equipment",
        name: "อุปกรณ์สำนักงาน",
        amount: 150000,
        used: 7500,
      },
      { id: "finance-training", name: "การฝึกอบรม", amount: 50000, used: 3000 },
    ],
  },
  {
    id: "general-operations",
    name: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    department: "ฝ่ายบริหารทั่วไป",
    fiscalYearId: defaultFiscalYear.id,
    categories: [
      {
        id: "general-equipment",
        name: "อุปกรณ์สำนักงาน",
        amount: 444445,
        used: 5000,
      },
      {
        id: "general-business",
        name: "โครงการพัฒนาธุรกิจ",
        amount: 296296,
        used: 2500,
      },
      {
        id: "general-marketing",
        name: "การตลาดและประชาสัมพันธ์",
        amount: 59259,
        used: 500,
      },
    ],
  },
];

const legacySeedProjectBudgets: Record<
  string,
  Record<string, number>[]
> = {
  "sales-growth": [
    {
      "sales-travel": 55000,
      "sales-training": 35000,
      "sales-marketing": 40000,
      "sales-software": 20000,
      "sales-equipment": 30000,
      "sales-business": 20000,
    },
    {
      "sales-travel": 67901,
      "sales-training": 43210,
      "sales-marketing": 49383,
      "sales-software": 24691,
      "sales-equipment": 37037,
      "sales-business": 24691,
    },
    {
      "sales-travel": 110000,
      "sales-training": 70000,
      "sales-marketing": 80000,
      "sales-software": 40000,
      "sales-equipment": 60000,
      "sales-business": 40000,
    },
  ],
  "finance-systems": [
    {
      "finance-software": 30000,
      "finance-equipment": 30000,
      "finance-training": 10000,
    },
    {
      "finance-software": 37037,
      "finance-equipment": 37037,
      "finance-training": 12346,
    },
  ],
  "general-operations": [
    {
      "general-equipment": 30000,
      "general-business": 20000,
      "general-marketing": 4000,
    },
    {
      "general-equipment": 37037,
      "general-business": 24691,
      "general-marketing": 4939,
    },
  ],
};

const migrateSeedProjectBudgets = (project: BudgetProject): BudgetProject => {
  const legacyCategorySets = legacySeedProjectBudgets[project.id];
  const updatedProject = initialProjects.find(
    (initialProject) => initialProject.id === project.id,
  );
  if (
    !legacyCategorySets ||
    !updatedProject ||
    !legacyCategorySets.some(
      (legacyCategories) =>
        project.categories.length === Object.keys(legacyCategories).length &&
        project.categories.every(
          (category) => legacyCategories[category.id] === category.amount,
        ),
    )
  ) {
    return migrateProjectFiscalYear(project);
  }

  return {
    ...project,
    fiscalYearId: project.fiscalYearId ?? defaultFiscalYear.id,
    categories: project.categories.map((category) => ({
      ...category,
      amount:
        updatedProject.categories.find(
          (updatedCategory) => updatedCategory.id === category.id,
        )?.amount ?? category.amount,
    })),
  };
};

const mockDisplayNames: Record<UserRole, string> = {
  พนักงาน: "วรัญญา พูลสวัสดิ์",
  หัวหน้าแผนก: "ธนกร วัฒนชัย",
  ฝ่ายการเงิน: "ปรียาภรณ์ ศิริกุล",
  ผู้บริหาร: "ณัฐวุฒิ ภูมิรักษ์",
  คณะกรรมการบริหาร: "อรทัย กิตติมงคล",
  แอดมิน: "ปกรณ์ นาคะ",
};

const initialUsers: UserAccount[] = roles.map((role, index) => ({
  id: `demo-${index + 1}`,
  username: role,
  role,
  displayName: mockDisplayNames[role],
  department: roleDepartments[role],
  email: `demo-${index + 1}@budgetflow.local`,
  active: true,
}));

const getApprovalPath = (
  amount: number,
  limits: ApprovalLimits,
  requesterRole?: UserRole,
): ApprovalRole[] => {
  if (amount < limits.tier1Max) {
    return ["ฝ่ายการเงิน"];
  }

  const stages: ApprovalRole[] =
    amount <= limits.tier2Max
      ? ["หัวหน้าแผนก"]
      : amount <= limits.tier3Max
        ? ["หัวหน้าแผนก", "ผู้บริหาร"]
        : ["หัวหน้าแผนก", "ผู้บริหาร", "คณะกรรมการบริหาร"];

  const approvalPath = stages.filter(
    (stage) =>
      !(requesterRole === "หัวหน้าแผนก" && stage === "หัวหน้าแผนก") &&
      !(requesterRole === "ผู้บริหาร" && stage === "ผู้บริหาร") &&
      !(requesterRole === "ฝ่ายการเงิน" && stage === "ฝ่ายการเงิน"),
  );
  const resolvedPath: ApprovalRole[] = approvalPath.length
    ? approvalPath
    : requesterRole === "หัวหน้าแผนก"
      ? ["ผู้บริหาร"]
      : ["หัวหน้าแผนก"];
  return requesterRole === "ฝ่ายการเงิน"
    ? resolvedPath
    : [...resolvedPath, "ฝ่ายการเงิน"];
};

const getApprovalStageLabel = (stage: ApprovalRole) => {
  if (stage === "ผู้บริหาร") return "ผอ.ฝ่าย";
  if (stage === "คณะกรรมการบริหาร") return "กรรมการผู้จัดการ";
  if (stage === "ฝ่ายการเงิน") return "ฝ่ายการเงิน";
  return stage;
};

const migrateLegacyApprovalWorkflow = (requests: BudgetRequest[]) =>
  requests.map((request) => {
    const approvalPath = getApprovalPath(
      request.amount,
      initialApprovalLimits,
      request.requesterRole,
    );
    const approvalPathChanged =
      request.approvalPath?.length !== approvalPath.length ||
      approvalPath.some(
        (stage, index) => request.approvalPath?.[index] !== stage,
      );
    if (request.status !== "รออนุมัติ") return request;
    const approvedStages = new Set(
      request.approvalHistory
        ?.filter((entry) => entry.decision === "อนุมัติ")
        .map((entry) => entry.stage) ?? [],
    );
    const approvalStage =
      approvalPath.find((stage) => !approvedStages.has(stage)) ??
      approvalPath[0];
    if (
      !approvalPathChanged &&
      request.approvalStage === approvalStage
    ) {
      return request;
    }
    return {
      ...request,
      approvalPath,
      approvalStage,
    };
  });

const migrateLegacyPaymentDetails = (requests: BudgetRequest[]) =>
  requests.map((request) => {
    if (
      request.paymentDetails?.method === "เงินโอน" ||
      request.paymentDetails?.method === "เงินสด"
    ) {
      return request;
    }

    const requestDescription =
      `${request.title} ${request.category} ${request.purpose}`.toLowerCase();
    const usesCash =
      /เดินทาง|แท็กซี่|รถโดยสาร|ค่าอาหาร|อาหารว่าง|รับรอง|ที่พัก|เบี้ยเลี้ยง|ค่าน้ำมัน|เงินสด/.test(
        requestDescription,
      );

    return {
      ...request,
      paymentDetails: usesCash
        ? { method: "เงินสด" as const }
        : { method: "เงินโอน" as const },
    };
  });

const migrateLegacyRequestRoles = (requests: BudgetRequest[]) =>
  requests.map((request) => {
    const legacyRequesterRole =
      String(request.requesterRole) === "ฝ่ายบัญชี"
        ? "ฝ่ายการเงิน"
        : request.requesterRole;
    const migratedRequester =
      request.id === "2569-013"
        ? { requesterRole: "พนักงาน" as UserRole, requesterUsername: "พนักงาน" }
        : request.id === "2569-029"
          ? {
              requesterRole: "ผู้บริหาร" as UserRole,
              requesterUsername: "ผู้บริหาร",
            }
          : undefined;
    return {
      ...request,
      requesterRole: migratedRequester?.requesterRole ?? legacyRequesterRole,
      requesterUsername:
        migratedRequester?.requesterUsername ?? request.requesterUsername,
      approvalHistory: request.approvalHistory?.map((entry) => ({
        ...entry,
        reviewerRole:
          String(entry.reviewerRole) === "ฝ่ายบัญชี"
            ? "ฝ่ายการเงิน"
            : entry.reviewerRole,
      })),
    };
  });

const removeSampleRequestLabels = (requests: BudgetRequest[]) =>
  requests.map((request) => {
    if (!["2569-040", "2569-041", "2569-042"].includes(request.id)) {
      return request;
    }
    const title = request.title.replace(/^ตัวอย่าง:\s*/, "");
    const purpose = request.purpose.replace(/^ตัวอย่าง/, "");
    return title === request.title && purpose === request.purpose
      ? request
      : { ...request, title, purpose };
  });

const createDemoApprovalHistory = (
  request: BudgetRequest,
): ApprovalHistoryEntry[] => {
  if (request.approvalHistory?.length) return request.approvalHistory;
  if (
    request.status === "รออนุมัติ" ||
    request.status === "ขอแก้ไข" ||
    request.status === "ยกเลิกแล้ว"
  ) {
    return [];
  }

  const path =
    request.approvalPath ??
    getApprovalPath(request.amount, initialApprovalLimits, request.requesterRole);
  if (!path.length) return [];

  const currentStageIndex = request.approvalStage
    ? path.indexOf(request.approvalStage)
    : -1;
  const completedCount =
    request.status === "ไม่อนุมัติ"
      ? currentStageIndex >= 0
        ? currentStageIndex + 1
        : 1
      : request.status === "กำลังดำเนินการ"
        ? currentStageIndex >= 0
          ? currentStageIndex
          : Math.max(1, path.length - 1)
        : path.length;

  return path.slice(0, completedCount).map((stage, index, stages) => ({
    stage,
    reviewerRole: stage,
    reviewerName: mockDisplayNames[stage],
    decision:
      request.status === "ไม่อนุมัติ" && index === stages.length - 1
        ? "ไม่อนุมัติ"
        : "อนุมัติ",
    decidedAt: `${request.date} 09:00`,
    note:
      request.status === "ไม่อนุมัติ" && index === stages.length - 1
        ? "ไม่อนุมัติตามขั้นตอนการพิจารณา"
        : "อนุมัติตามขั้นตอนการพิจารณา",
  }));
};

const normalizeRequestApprovalHistory = (requests: BudgetRequest[]) =>
  requests.map((request) => ({
    ...request,
    approvalHistory: createDemoApprovalHistory(request),
  }));

const getProjectCategoryRequestAmount = (
  request: BudgetRequest,
  project: BudgetProject,
  category: ProjectBudgetCategory,
) => {
  if (request.budgetAllocations) {
    return request.budgetAllocations
      .filter(
        (allocation) =>
          allocation.projectId === project.id &&
          allocation.category === category.name,
      )
      .reduce((amount, allocation) => amount + allocation.amount, 0);
  }
  return request.projectId === project.id &&
    (request.budgetCategory ?? request.category) === category.name
    ? request.amount
    : 0;
};

const getCommittedProjectCategoryAmount = (
  project: BudgetProject,
  category: ProjectBudgetCategory,
  requests: BudgetRequest[],
) =>
  category.used +
  requests
    .reduce((total, request) => {
    if (
      request.status === "ไม่อนุมัติ" ||
      request.status === "ยกเลิกแล้ว"
    ) {
        return total;
      }
      return (
        total + getProjectCategoryRequestAmount(request, project, category)
      );
    }, 0);

const getBudgetReportCategoryTotals = (
  project: BudgetProject,
  category: ProjectBudgetCategory,
  requests: BudgetRequest[],
) => {
  const eligibleRequests = requests.filter(
    (request) =>
      request.status !== "ไม่อนุมัติ" &&
      request.status !== "ยกเลิกแล้ว",
  );
  const actual = category.used + eligibleRequests
    .filter(
      (request) => request.status === "อนุมัติแล้ว",
    )
    .reduce(
      (total, request) =>
        total + getProjectCategoryRequestAmount(request, project, category),
      0,
    );
  const reserved = eligibleRequests
    .filter(
      (request) => request.status !== "อนุมัติแล้ว",
    )
    .reduce(
      (total, request) =>
        total + getProjectCategoryRequestAmount(request, project, category),
      0,
    );

  return {
    budget: category.amount,
    actual,
    reserved,
    remaining: category.amount - actual - reserved,
    utilization:
      category.amount > 0
        ? Math.round(((actual + reserved) / category.amount) * 100)
        : actual + reserved > 0
          ? Number.POSITIVE_INFINITY
          : 0,
  };
};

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

const getDepartmentTotalBudget = (
  department: string,
  projects: BudgetProject[],
  requests: BudgetRequest[],
) => {
  const departmentProjects = projects.filter(
    (project) => project.department === department,
  );
  const amount = departmentProjects.reduce(
    (total, project) =>
      total +
      project.categories.reduce(
        (projectTotal, category) => projectTotal + category.amount,
        0,
      ),
    0,
  );
  const committed = departmentProjects.reduce(
    (total, project) =>
      total +
      project.categories.reduce(
        (projectTotal, category) =>
          projectTotal +
          getCommittedProjectCategoryAmount(project, category, requests),
        0,
      ),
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
    "fiscal-settings",
    "budget-report",
    "history",
    "details",
  ],
  ผู้บริหาร: [
    "overview",
    "create",
    "mine",
    "approvals",
    "history",
    "details",
  ],
  คณะกรรมการบริหาร: [
    "overview",
    "approvals",
    "history",
    "details",
  ],
  แอดมิน: [
    "overview",
    "approvals",
    "budgets",
    "history",
    "details",
    "settings",
    "users",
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
  "fiscal-settings": {
    title: "ตั้งค่ารอบปีงบประมาณ",
    subtitle: "กำหนดรอบปีงบประมาณและบันทึกการจัดการยอดก่อนปิดงบ",
  },
  "budget-report": {
    title: "รายงานงบประมาณ",
    subtitle: "สรุปงบประมาณ ใช้จริง และยอดสำรองตามโครงการและหมวดค่าใช้จ่าย",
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
  users: {
    title: "ผู้ใช้งานและภาพรวม",
    subtitle: "ภาพรวมผู้ดูแลระบบและจัดการบัญชีผู้ใช้งาน",
  },
};

const money = (amount: number) =>
  new Intl.NumberFormat("th-TH", { maximumFractionDigits: 0 }).format(amount);

const getRoleBudgetUsageLimit = (budgetLimit: number) =>
  Math.floor(budgetLimit * 0.4);

const getRoleDemoUsageTarget = (budgetLimit: number) =>
  Math.floor(budgetLimit * 0.3);

const maskCitizenId = (value: string) =>
  value.length > 4
    ? `${"*".repeat(value.length - 4)}${value.slice(-4)}`
    : "*".repeat(value.length);

const getPaymentSummary = (request: BudgetRequest) => {
  const details = request.paymentDetails;
  if (!details) return "ช่องทางจ่ายยังไม่ระบุ";

  if (details.method === "เงินโอน") {
    return [
      "เงินโอน",
      details.recipientBankAccount
        ? `บัญชีผู้รับ ${details.recipientBankAccount}`
        : "บัญชีผู้รับยังไม่ระบุ",
      request.reimbursementType === "เบิกย้อนหลัง"
        ? details.transactionReference
          ? `อ้างอิง ${details.transactionReference}`
          : "เลขอ้างอิงยังไม่ระบุ"
        : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }

  if (details.method === "เงินสด") {
    return [
      "เงินสด",
      details.recipientName
        ? `ผู้รับ ${details.recipientName}`
        : "ผู้รับยังไม่ระบุ",
      request.reimbursementType === "เบิกย้อนหลัง"
        ? details.voucherNumber
          ? `ใบสำคัญ ${details.voucherNumber}`
          : "เลขใบสำคัญยังไม่ระบุ"
        : "",
      details.hasSignedReceipt === undefined
        ? "ลายเซ็นยังไม่ระบุ"
        : details.hasSignedReceipt
          ? "มีลายเซ็นรับเงิน"
          : "ยังไม่มีลายเซ็นรับเงิน",
    ]
      .filter(Boolean)
      .join(" · ");
  }

  return "ช่องทางจ่ายยังไม่ระบุ";
};

const downloadCsvFile = (rows: string[][], filename: string) => {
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
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const formatActivityDate = (date: Date) =>
  new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);

const parseBudgetDate = (value: string) => {
  const isoDate = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDate) {
    return Date.UTC(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]));
  }
  const thaiDate = value.match(/^(\d{1,2})\s+(\S+)\s+(\d{4})/);
  if (!thaiDate) return 0;
  const month = {
    "ม.ค.": 0,
    "ก.พ.": 1,
    "มี.ค.": 2,
    "เม.ย.": 3,
    "พ.ค.": 4,
    "มิ.ย.": 5,
    "ก.ค.": 6,
    "ส.ค.": 7,
    "ก.ย.": 8,
    "ต.ค.": 9,
    "พ.ย.": 10,
    "ธ.ค.": 11,
  }[thaiDate[2] as string];
  if (month === undefined) return 0;
  const year = Number(thaiDate[3]) - 543;
  return Date.UTC(year, month, Number(thaiDate[1]));
};

const isDateInFiscalYear = (date: string, fiscalYear: FiscalYear) => {
  const parsedDate = parseBudgetDate(date);
  const startDate = parseBudgetDate(fiscalYear.startDate);
  const endDate = parseBudgetDate(fiscalYear.endDate);
  return parsedDate > 0 && parsedDate >= startDate && parsedDate <= endDate;
};

const isRequestInFiscalYear = (request: BudgetRequest, fiscalYear: FiscalYear) =>
  isDateInFiscalYear(request.date, fiscalYear);

const getRequestsInFiscalYear = (
  requests: BudgetRequest[],
  fiscalYear: FiscalYear,
) => requests.filter((request) => isRequestInFiscalYear(request, fiscalYear));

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
  ฝ่ายการเงิน: "ตรวจสอบและพิจารณาคำขอในขั้นฝ่ายการเงิน",
  ผู้บริหาร: "ติดตามภาพรวมและพิจารณาคำขอ",
  คณะกรรมการบริหาร: "ติดตามผลและพิจารณาระดับคณะกรรมการ",
  แอดมิน: "เข้าถึงทุกหน้าและตั้งค่าระบบ",
};

const lastAdminGuardrailMessage =
  "ไม่สามารถดำเนินการได้ ต้องมีผู้ดูแลระบบ (แอดมิน) ที่เปิดใช้งานอยู่อย่างน้อย 1 บัญชีในระบบ";

const canDecide = (role: UserRole) =>
  role === "หัวหน้าแผนก" ||
  role === "ฝ่ายการเงิน" ||
  role === "ผู้บริหาร" ||
  role === "คณะกรรมการบริหาร" ||
  role === "แอดมิน";

const hasPositiveRequestAmount = (request: BudgetRequest) =>
  Number.isFinite(Number(request.amount)) && Number(request.amount) > 0;

const hasApprovedPriorStages = (
  request: BudgetRequest,
  approvalPath: ApprovalRole[],
  currentStage: ApprovalRole,
) => {
  const currentStageIndex = approvalPath.indexOf(currentStage);
  if (currentStageIndex < 0) return false;
  if (currentStageIndex === 0) {
    return (
      currentStage !== "ฝ่ายการเงิน" ||
      request.amount < initialApprovalLimits.tier1Max
    );
  }
  const approvedStages = new Set(
    request.approvalHistory
      ?.filter((entry) => entry.decision === "อนุมัติ")
      .map((entry) => entry.stage) ?? [],
  );
  return approvalPath
    .slice(0, currentStageIndex)
    .every((stage) => approvedStages.has(stage));
};

const pendingForRole = (requests: BudgetRequest[], role: UserRole) => {
  const approvalRole = role;
  return requests.filter(
    (request) =>
      hasPositiveRequestAmount(request) &&
      request.status === "รออนุมัติ" &&
      (approvalRole === "แอดมิน" ||
        (request.approvalStage === approvalRole &&
          hasApprovedPriorStages(
            request,
            request.approvalPath ??
              getApprovalPath(request.amount, initialApprovalLimits, request.requesterRole),
            request.approvalStage,
          ))),
  );
};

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

function getHistoryRequestsForRole(
  requests: BudgetRequest[],
  user: SessionUser,
) {
  return requests.filter((request) => {
    if (!hasPositiveRequestAmount(request)) return false;
    const hasApprovalHistory = Boolean(request.approvalHistory?.length);
    if (user.role === "แอดมิน") {
      return hasApprovalHistory || request.status !== "รออนุมัติ";
    }
    if (user.role === "พนักงาน") {
      return (
        request.requesterRole === user.role &&
        (!request.requesterUsername || request.requesterUsername === user.username) &&
        (hasApprovalHistory || request.status !== "รออนุมัติ")
      );
    }
    return Boolean(
      request.approvalHistory?.some(
        (entry) => entry.reviewerRole === user.role,
      ),
    );
  });
}

const DEMO_REQUEST_COUNT = 18;

const getMyRequestsForRole = (
  requests: BudgetRequest[],
  user: SessionUser,
  projects: BudgetProject[],
  idStart = 100,
) => {
  if (user.role === "คณะกรรมการบริหาร") return [];

  const mine = requests.filter(
    (request) =>
      hasPositiveRequestAmount(request) &&
      request.requesterRole === user.role &&
      request.requesterUsername === user.username,
  );
  if (mine.length >= DEMO_REQUEST_COUNT) {
    return mine.slice(0, DEMO_REQUEST_COUNT);
  }

  const roleTemplate = {
    พนักงาน: {
      department: "ฝ่ายขาย",
      projectName: "โครงการขยายฐานลูกค้าองค์กร",
    },
    หัวหน้าแผนก: {
      department: "ฝ่ายขาย",
      projectName: "โครงการขยายฐานลูกค้าองค์กร",
    },
    ฝ่ายการเงิน: {
      department: "ฝ่ายบัญชีและการเงิน",
      projectName: "โครงการพัฒนาระบบบัญชี",
    },
    ผู้บริหาร: {
      department: "ฝ่ายบริหารทั่วไป",
      projectName: "โครงการเพิ่มประสิทธิภาพการดำเนินงาน",
    },
    คณะกรรมการบริหาร: {
      department: "ฝ่ายบริหารทั่วไป",
      projectName: "โครงการพัฒนาช่องทางขายสินค้าออนไลน์",
    },
    แอดมิน: {
      department: "ฝ่ายบริหารทั่วไป",
      projectName: "โครงการบริหารจัดการระบบ",
    },
  }[user.role];

  const categoryNames = [
    "อุปกรณ์สำนักงาน",
    "ซอฟต์แวร์และระบบงาน",
    "การฝึกอบรม",
    "การเดินทางและรับรองลูกค้า",
    "การตลาดและประชาสัมพันธ์",
    "โครงการพัฒนาธุรกิจ",
  ];
  const statuses: RequestStatus[] = [
    "รออนุมัติ",
    "อนุมัติแล้ว",
    "กำลังดำเนินการ",
    "ไม่อนุมัติ",
  ];
  const titles = [
    "จัดซื้ออุปกรณ์ทำงาน",
    "พัฒนาระบบงานภายใน",
    "อบรมพนักงาน",
    "ประชุมและรับรองลูกค้า",
    "จัดทำแคมเปญประชาสัมพันธ์",
    "พัฒนาธุรกิจใหม่",
  ];
  const unique = new Map(mine.map((request) => [request.id, request]));
  const departmentTotal = getDepartmentTotalBudget(
    roleTemplate.department,
    projects,
    requests,
  ).amount;
  const roleDemoUsageTarget = getRoleDemoUsageTarget(
    initialRoleRequestLimits[user.role],
  );
  const existingAmount = mine
    .filter(
      (request) =>
        request.status !== "ไม่อนุมัติ" &&
        request.status !== "ยกเลิกแล้ว",
    )
    .reduce((total, request) => total + request.amount, 0);
  const slotsToFill = Math.max(0, DEMO_REQUEST_COUNT - mine.length);
  const remainingAmount = Math.max(
    0,
    Math.min(departmentTotal, roleDemoUsageTarget) - existingAmount,
  );
  const generatedAmount =
    slotsToFill > 0 ? Math.floor(remainingAmount / slotsToFill) : 0;
  if (generatedAmount <= 0) {
    return Array.from(unique.values()).slice(0, DEMO_REQUEST_COUNT);
  }

  for (let index = mine.length; unique.size < DEMO_REQUEST_COUNT; index++) {
    const sequence = index + 1;
    const status = statuses[index % statuses.length];
    const category = categoryNames[index % categoryNames.length];
    const id = `2569-${String(idStart + sequence - 1).padStart(3, "0")}`;
    const day = 18 - (index % 18);
    const date = `${day} พ.ย. 2569`;
    unique.set(id, {
      id,
      title: `${titles[index % titles.length]}ประจำงบประมาณ`,
      department: roleTemplate.department,
      category,
      projectName: roleTemplate.projectName,
      amount: generatedAmount,
      date,
      status,
      purpose: `รายการ${titles[index % titles.length]}เพื่อสนับสนุนการดำเนินงานของ${roleTemplate.department}`,
      requesterRole: user.role,
      requesterUsername: user.username,
      isDemo: true,
      approvalStage:
        status === "รออนุมัติ"
          ? user.role === "พนักงาน"
            ? "หัวหน้าแผนก"
            : "ฝ่ายการเงิน"
          : undefined,
    });
  }

  return Array.from(unique.values())
    .filter(hasPositiveRequestAmount)
    .slice(0, DEMO_REQUEST_COUNT);
};

const isDemoBudgetRequest = (request: BudgetRequest) =>
  request.isDemo ||
  initialDemoRequestIds.has(request.id) ||
  request.title.endsWith("ประจำงบประมาณ");

const isCommitteeDemoRequest = (request: BudgetRequest) =>
  request.id === "2569-043";

const capDemoProjectUsage = (
  requests: BudgetRequest[],
  projects: BudgetProject[],
) => {
  const activeRequests = requests.filter(
    (request) =>
      request.status !== "ไม่อนุมัติ" &&
      request.status !== "ยกเลิกแล้ว",
  );
  const demoRequests = activeRequests.filter(isDemoBudgetRequest);
  const allocationUpdates = new Map<
    BudgetRequest,
    ProjectBudgetAllocation[]
  >();
  const amountUpdates = new Map<BudgetRequest, number>();

  for (const project of projects) {
    for (const category of project.categories) {
      const getCurrentAmount = (request: BudgetRequest) => {
        const allocations =
          allocationUpdates.get(request) ?? request.budgetAllocations;
        if (allocations) {
          return allocations
            .filter(
              (allocation) =>
                allocation.projectId === project.id &&
                allocation.category === category.name,
            )
            .reduce((total, allocation) => total + allocation.amount, 0);
        }
        return request.projectId === project.id &&
          (request.budgetCategory ?? request.category) === category.name
          ? (amountUpdates.get(request) ?? request.amount)
          : 0;
      };
      const nonDemoCommitted =
        category.used +
        activeRequests
          .filter((request) => !isDemoBudgetRequest(request))
          .reduce(
            (total, request) =>
              total +
              getProjectCategoryRequestAmount(request, project, category),
            0,
          );
      const demoContributions = demoRequests
        .map((request) => ({ request, amount: getCurrentAmount(request) }))
        .filter((item) => item.amount > 0);
      const demoCommitted = demoContributions.reduce(
        (total, item) => total + item.amount,
        0,
      );
      const allowedDemoUsage = Math.max(
        0,
        Math.floor(category.amount * 0.9) - nonDemoCommitted,
      );
      if (demoCommitted <= allowedDemoUsage) continue;

      for (const { request, amount } of demoContributions) {
        const allowedAmount = Math.floor(
          (amount * allowedDemoUsage) / demoCommitted,
        );
        const allocations =
          allocationUpdates.get(request) ?? request.budgetAllocations;
        if (allocations) {
          const currentCategoryAmount = allocations
            .filter(
              (allocation) =>
                allocation.projectId === project.id &&
                allocation.category === category.name,
            )
            .reduce((total, allocation) => total + allocation.amount, 0);
          if (currentCategoryAmount <= 0) continue;
          const nextAllocations = allocations.map((allocation) => {
            if (
              allocation.projectId !== project.id ||
              allocation.category !== category.name
            ) {
              return allocation;
            }
            return {
              ...allocation,
              amount: Math.floor(
                (allocation.amount * allowedAmount) / currentCategoryAmount,
              ),
            };
          });
          allocationUpdates.set(request, nextAllocations);
        } else {
          amountUpdates.set(request, allowedAmount);
        }
      }
    }
  }

  return requests.map((request) => {
    const budgetAllocations = allocationUpdates.get(request);
    const amount =
      amountUpdates.get(request) ??
      (budgetAllocations
        ? Math.min(
            request.amount,
            budgetAllocations.reduce(
              (total, allocation) => total + allocation.amount,
              0,
            ),
          )
        : request.amount);
    return amount === request.amount && !budgetAllocations
      ? request
      : { ...request, amount, budgetAllocations };
  });
};

const capDemoRequestUsage = (
  requests: BudgetRequest[],
  roleLimits: RoleRequestLimits = initialRoleRequestLimits,
  projects: BudgetProject[] = initialProjects,
) => {
  const usageRequests = requests.filter(
    (request) =>
      request.status !== "ไม่อนุมัติ" &&
      request.status !== "ยกเลิกแล้ว",
  );
  const groups = new Map<
    string,
    {
      role: UserRole;
      username: string;
      fiscalYearId: string;
      requests: BudgetRequest[];
    }
  >();

  for (const request of usageRequests.filter(isDemoBudgetRequest)) {
    const username = request.requesterUsername ?? request.requesterRole;
    const fiscalYearId = request.fiscalYearId ?? defaultFiscalYear.id;
    const key = `${request.requesterRole}\u0000${username}\u0000${fiscalYearId}`;
    const group = groups.get(key) ?? {
      role: request.requesterRole,
      username,
      fiscalYearId,
      requests: [],
    };
    group.requests.push(request);
    groups.set(key, group);
  }

  const adjustedAmounts = new Map<BudgetRequest, number>();
  for (const group of groups.values()) {
    const nonDemoUsage = usageRequests
      .filter(
        (request) =>
          !isDemoBudgetRequest(request) &&
          request.requesterRole === group.role &&
          (request.requesterUsername ?? request.requesterRole) ===
            group.username &&
          (request.fiscalYearId ?? defaultFiscalYear.id) ===
            group.fiscalYearId,
      )
      .reduce((total, request) => total + request.amount, 0);
    const scaleRequestsToLimit = (
      requestsToScale: BudgetRequest[],
      usageLimit: number,
    ) => {
      const currentUsage = requestsToScale.reduce(
        (total, request) => total + request.amount,
        0,
      );
      if (currentUsage <= usageLimit) return;

      const scaledAmounts = requestsToScale.map((request) => {
        const exactAmount = (request.amount * usageLimit) / currentUsage;
        return {
          request,
          amount: Math.floor(exactAmount),
          remainder: exactAmount - Math.floor(exactAmount),
        };
      });
      let remainingAmount =
        usageLimit -
        scaledAmounts.reduce((total, item) => total + item.amount, 0);
      for (const item of [...scaledAmounts].sort(
        (first, second) => second.remainder - first.remainder,
      )) {
        if (remainingAmount <= 0) break;
        item.amount += 1;
        remainingAmount -= 1;
      }
      for (const item of scaledAmounts) {
        adjustedAmounts.set(item.request, item.amount);
      }
    };
    const protectedRequests = group.requests.filter(isCommitteeDemoRequest);
    const flexibleRequests = group.requests.filter(
      (request) => !isCommitteeDemoRequest(request),
    );
    const nonDemoAvailableUsage = Math.max(
      0,
      getRoleBudgetUsageLimit(roleLimits[group.role]) - nonDemoUsage,
    );
    const protectedUsage = protectedRequests.reduce(
      (total, request) => total + request.amount,
      0,
    );
    const allowedProtectedUsage = Math.min(
      protectedUsage,
      nonDemoAvailableUsage,
    );
    scaleRequestsToLimit(protectedRequests, allowedProtectedUsage);
    const allowedFlexibleUsage = Math.max(
      0,
      Math.min(
        getRoleDemoUsageTarget(roleLimits[group.role]),
        nonDemoAvailableUsage,
      ) - allowedProtectedUsage,
    );
    scaleRequestsToLimit(flexibleRequests, allowedFlexibleUsage);
  }

  const roleCappedRequests = requests
    .map((request) => {
      const amount = adjustedAmounts.get(request);
      if (amount === undefined) return request;
      const allocationTotal =
        request.budgetAllocations?.reduce(
          (total, allocation) => total + allocation.amount,
          0,
        ) ?? 0;
      if (!request.budgetAllocations?.length || request.amount <= 0) {
        return { ...request, amount };
      }

      const targetAllocationTotal = Math.min(
        amount,
        Math.round((allocationTotal * amount) / request.amount),
      );
      const scaledAllocations = request.budgetAllocations.map(
        (allocation, index) => {
          const exactAmount =
            allocationTotal > 0
              ? (allocation.amount * targetAllocationTotal) / allocationTotal
              : 0;
          return {
            index,
            amount: Math.floor(exactAmount),
            remainder: exactAmount - Math.floor(exactAmount),
          };
        },
      );
      let allocationRemainder =
        targetAllocationTotal -
        scaledAllocations.reduce(
          (total, allocation) => total + allocation.amount,
          0,
        );
      for (const allocation of [...scaledAllocations].sort(
        (first, second) => second.remainder - first.remainder,
      )) {
        if (allocationRemainder <= 0) break;
        allocation.amount += 1;
        allocationRemainder -= 1;
      }
      const allocationAmounts = new Map(
        scaledAllocations.map((allocation) => [
          allocation.index,
          allocation.amount,
        ]),
      );
      return {
        ...request,
        amount,
        budgetAllocations: request.budgetAllocations.map(
          (allocation, index) => ({
            ...allocation,
            amount: allocationAmounts.get(index) ?? 0,
          }),
        ),
      };
    })
    .filter((request) => !isDemoBudgetRequest(request) || request.amount > 0);
  return capDemoProjectUsage(roleCappedRequests, projects).filter(
    (request) => !isDemoBudgetRequest(request) || request.amount > 0,
  );
};

const seedDemoRequestsForAllUsers = (
  requests: BudgetRequest[],
  projects: BudgetProject[],
  roleLimits: RoleRequestLimits = initialRoleRequestLimits,
) => {
  const seededRequests = roles.reduce<BudgetRequest[]>(
    (current, role, roleIndex) => {
      if (role === "คณะกรรมการบริหาร") return current;

      const user: SessionUser = {
        username: role,
        role,
        displayName: mockDisplayNames[role],
        department: roleDepartments[role],
      };
      const roleRequests = getMyRequestsForRole(
        current,
        user,
        projects,
        100 + roleIndex * 20,
      );
      const existingIds = new Set(current.map((request) => request.id));
      return [
        ...current,
        ...roleRequests.filter((request) => !existingIds.has(request.id)),
      ];
    },
    requests.filter(hasPositiveRequestAmount),
  );
  const markedRequests = seededRequests.map((request) =>
    isDemoBudgetRequest(request) ? { ...request, isDemo: true } : request,
  );
  const cappedRequests = capDemoRequestUsage(
    markedRequests,
    roleLimits,
    projects,
  );
  const requestsWithEvidence = cappedRequests.map((request) => {
    if (!isDemoBudgetRequest(request)) return request;
    const demoEvidence = createDemoEvidence(request);
    const attachments = request.attachments ?? [];
    const hasDemoEvidence = attachments.some(
      (attachment) => attachment.name === demoEvidence.name,
    );
    const hasUsableAttachment = attachments.some(
      (attachment) =>
        Boolean(attachment.dataUrl) ||
        (typeof Blob !== "undefined" && attachment.file instanceof Blob),
    );
    if (hasDemoEvidence) {
      return {
        ...request,
        attachments: attachments.map((attachment) =>
          attachment.name === demoEvidence.name ? demoEvidence : attachment,
        ),
      };
    }
    return hasUsableAttachment
      ? request
      : { ...request, attachments: [demoEvidence] };
  });
  return normalizeRequestApprovalHistory(requestsWithEvidence);
};

function StatusPill({ status }: { status: RequestStatus }) {
  const icon =
    status === "อนุมัติแล้ว" ? (
      <CircleCheck size={14} />
    ) : status === "ไม่อนุมัติ" ? (
      <XCircle size={14} />
    ) : status === "ยกเลิกแล้ว" ? (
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
  if (status === "ยกเลิกแล้ว") return "is-cancelled";
  if (status === "ขอแก้ไข") return "is-revision";
  if (status === "กำลังดำเนินการ") return "is-active";
  return "is-pending";
}

function StatCard({
  label,
  value,
  note,
  icon,
  tone = "blue",
  onClick,
}: {
  label: string;
  value: string;
  note: ReactNode;
  icon: ReactNode;
  tone?: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </>
  );
  return onClick ? (
    <button
      className="stat-card stat-card-button"
      type="button"
      onClick={onClick}
    >
      {content}
    </button>
  ) : (
    <article className="stat-card">{content}</article>
  );
}

function LoginScreen({
  users,
  onLogin,
}: {
  users: UserAccount[];
  onLogin: (user: SessionUser) => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"login" | "request" | "email" | "reset">(
    "login",
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "request") {
      if (!email.trim()) {
        setError("กรุณากรอกอีเมล");
        return;
      }
      setMode("email");
      return;
    }

    if (mode === "reset") {
      const account = users.find(
        (candidate) => candidate.username === username.trim(),
      );
      if (!account) {
        setError("ไม่พบบัญชีผู้ใช้นี้ กรุณาตรวจสอบชื่อผู้ใช้");
        return;
      }
      if (newPassword.length < 6) {
        setError("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
        return;
      }
      try {
        window.localStorage.setItem(
          `budgetflow.password.${account.username}`,
          newPassword,
        );
      } catch {
        setError("บันทึกรหัสผ่านไม่ได้ กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์");
        return;
      }
      setPassword("");
      setUsername(account.username);
      setNewPassword("");
      setConfirmPassword("");
      setMode("login");
      setSuccess("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว กรุณาเข้าสู่ระบบ");
      return;
    }

    if (mode !== "login") return;

    if (!password) {
      setError("กรุณากรอกรหัสผ่าน");
      return;
    }
    if (!username.trim()) {
      setError("กรุณากรอกชื่อผู้ใช้");
      return;
    }
    const account = users.find(
      (candidate) => candidate.username === username.trim(),
    );
    if (!account) {
      setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      return;
    }
    if (!account.active) {
      setError("บัญชีนี้ถูกปิดใช้งาน กรุณาติดต่อผู้ดูแลระบบ");
      return;
    }
    let expectedPassword: string;
    try {
      expectedPassword =
        window.localStorage.getItem(`budgetflow.password.${account.username}`) ??
        account.username;
    } catch {
      setError("ไม่สามารถอ่านข้อมูลบัญชีได้ กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์");
      return;
    }
    if (password !== expectedPassword) {
      setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      return;
    }
    onLogin({
      username: account.username,
      role: account.role,
      displayName: account.displayName,
      department: account.department,
    });
  };

  return (
    <div className="login-screen">
      <main className="login-main">
        <form
          className="login-card"
          onSubmit={submit}
          noValidate={mode === "login" || mode === "reset"}
        >
          <div className="login-card-heading">
            <span className="login-card-mark">
              {mode === "request" || mode === "email" ? (
                <Mail size={20} />
              ) : (
                <Wallet size={20} />
              )}
            </span>
          </div>
          <h2>
            {mode === "request"
              ? "ขอรีเซ็ตรหัสผ่าน"
              : mode === "email"
                ? "ตรวจสอบอีเมลของคุณ"
                : mode === "reset"
                  ? "ตั้งรหัสผ่านใหม่"
                  : "เข้าสู่ระบบ"}
          </h2>
          <p className="login-card-subtitle">
            {mode === "request"
              ? "กรอกอีเมลที่ใช้ลงทะเบียนเพื่อรับลิงก์รีเซ็ตรหัสผ่าน"
              : mode === "email"
                ? "ส่งคำขอแล้ว หากเป็นระบบจริง ลิงก์จะถูกส่งไปยังอีเมลนี้"
                : mode === "reset"
                  ? "เลือกบัญชีตัวอย่างและกำหนดรหัสผ่านใหม่"
                  : "กรอกข้อมูลเพื่อเข้าสู่ระบบจัดการงบประมาณ"}
          </p>

          {mode === "login" && (
            <>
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
                      setSuccess("");
                    }}
                    placeholder="กรอกชื่อผู้ใช้"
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
                      setSuccess("");
                    }}
                    placeholder="กรอกรหัสผ่าน"
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                    title={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                  </button>
                </span>
              </label>
              <button
                className="login-forgot-link"
                type="button"
                onClick={() => {
                  setMode("request");
                  setError("");
                  setSuccess("");
                }}
              >
                ลืมรหัสผ่าน?
              </button>
            </>
          )}

          {mode === "request" && (
            <label className="field login-field">
              <span>อีเมล</span>
              <span className="login-input-wrap">
                <Mail size={17} />
                <input
                  autoComplete="email"
                  type="email"
                  value={email}
                  aria-invalid={Boolean(error)}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="name@example.com"
                  required
                />
              </span>
            </label>
          )}

          {mode === "email" && (
            <div className="login-email-preview" role="status">
              <div className="login-email-preview-heading">
                <Mail size={17} />
                <strong>อีเมลรีเซ็ตรหัสผ่าน (จำลอง)</strong>
              </div>
              <p>ถึง: {email}</p>
              <p>
                ระบบจริงจะส่งลิงก์สำหรับเปลี่ยนรหัสผ่านให้คุณ
                โหมดตัวอย่างนี้ยังไม่ได้เชื่อมต่อผู้ให้บริการอีเมล
              </p>
              <button
                className="button button-primary login-submit"
                type="button"
                onClick={() => {
                  setMode("reset");
                  setError("");
                }}
              >
                เปิดลิงก์รีเซ็ตรหัสผ่าน <ChevronRight size={17} />
              </button>
            </div>
          )}

          {mode === "reset" && (
            <>
              <label className="field login-field">
                <span>บัญชีตัวอย่าง</span>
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
                    placeholder="กรอกชื่อผู้ใช้"
                  />
                </span>
              </label>
              <label className="field login-field">
                <span>รหัสผ่านใหม่</span>
                <span className="login-input-wrap">
                  <LockKeyhole className="password-lock" size={16} />
                  <input
                    autoComplete="new-password"
                    type="password"
                    value={newPassword}
                    aria-invalid={Boolean(error)}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                  />
                </span>
              </label>
              <label className="field login-field">
                <span>ยืนยันรหัสผ่านใหม่</span>
                <span className="login-input-wrap">
                  <LockKeyhole className="password-lock" size={16} />
                  <input
                    autoComplete="new-password"
                    type="password"
                    value={confirmPassword}
                    aria-invalid={Boolean(error)}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                  />
                </span>
              </label>
              <p className="login-reset-note">
                โหมดตัวอย่าง: การเปลี่ยนรหัสผ่านนี้จะบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น
              </p>
            </>
          )}

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="login-success" role="status">
              {success}
            </p>
          )}

          {mode !== "email" && (
            <button className="button button-primary login-submit" type="submit">
              {mode === "request"
                ? "ส่งคำขอรีเซ็ตรหัสผ่าน"
                : mode === "reset"
                  ? "บันทึกรหัสผ่านใหม่"
                  : "เข้าสู่ระบบ"}
              {mode === "reset" ? null : <ChevronRight size={17} />}
            </button>
          )}
          {mode !== "login" && (
            <button
              className="login-back-link"
              type="button"
              onClick={() => {
                setMode(mode === "reset" ? "email" : "login");
                setError("");
              }}
            >
              {mode === "reset" ? "กลับไปที่อีเมลจำลอง" : "กลับไปเข้าสู่ระบบ"}
            </button>
          )}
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
  const [fiscalYears, setFiscalYears] = useState<FiscalYear[]>(() => {
    try {
      const saved = window.localStorage.getItem("budgetflow.fiscalYears.v1");
      if (!saved) return initialFiscalYears;
      const savedFiscalYears = JSON.parse(saved) as FiscalYear[];
      if (!Array.isArray(savedFiscalYears) || !savedFiscalYears.length) {
        return initialFiscalYears;
      }
      const savedIds = new Set(savedFiscalYears.map((year) => year.id));
      return [
        ...savedFiscalYears,
        ...initialFiscalYears.filter((year) => !savedIds.has(year.id)),
      ];
    } catch {
      return initialFiscalYears;
    }
  });
  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState(
    () => {
      const fallbackId =
        fiscalYears[0]?.id ?? defaultFiscalYear.id;
      try {
        const savedId = window.localStorage.getItem(
          "budgetflow.selectedFiscalYear.v1",
        );
        return fiscalYears.some((year) => year.id === savedId)
          ? savedId ?? fallbackId
          : fallbackId;
      } catch {
        return fallbackId;
      }
    },
  );
  const [budgetClosingRecords, setBudgetClosingRecords] = useState<
    BudgetClosingRecord[]
  >(() => {
    try {
      const saved = window.localStorage.getItem("budgetflow.budgetClosings.v1");
      if (!saved) return [];
      const records = JSON.parse(saved) as BudgetClosingRecord[];
      return Array.isArray(records) ? records : [];
    } catch {
      return [];
    }
  });
  const [users, setUsers] = useState<UserAccount[]>(() => {
    try {
      const saved = window.localStorage.getItem("budgetflow.users.v1");
      if (!saved) return initialUsers;
      const savedUsers = JSON.parse(saved) as UserAccount[];
      if (!Array.isArray(savedUsers)) return initialUsers;
      const adminSeed = initialUsers.find(
        (account) => account.role === "แอดมิน",
      );
      const restoredUsers = savedUsers.map((account) => {
        const role =
          String(account.role) === "ฝ่ายบัญชี"
            ? ("ฝ่ายการเงิน" as const)
            : account.role;
        if (
          adminSeed &&
          (account.username === adminSeed.username ||
            account.displayName === adminSeed.displayName)
        ) {
          return { ...account, role: adminSeed.role };
        }
        return role === account.role ? account : { ...account, role };
      });
      const savedUsernames = new Set(
        restoredUsers.map((account) => account.username),
      );
      const savedIds = new Set(restoredUsers.map((account) => account.id));
      const missingSeedUsers = initialUsers.filter(
        (account) => !savedUsernames.has(account.username),
      );
      const addedSeedUsers = missingSeedUsers.map((account) => {
        let id = account.id;
        let suffix = 1;
        while (savedIds.has(id)) {
          id = `${account.id}-restored-${suffix}`;
          suffix += 1;
        }
        savedIds.add(id);
        return { ...account, id };
      });
      return [
        ...restoredUsers,
        ...addedSeedUsers,
      ];
    } catch {
      return initialUsers;
    }
  });
  const [auditEvents, setAuditEvents] = useState<UserAuditEvent[]>(() => {
    try {
      const saved = window.localStorage.getItem("budgetflow.audit.v1");
      if (!saved) return [];
      const events = JSON.parse(saved) as UserAuditEvent[];
      return Array.isArray(events) ? events : [];
    } catch {
      return [];
    }
  });
  const [projects, setProjects] = useState<BudgetProject[]>(() => {
    try {
      const saved = window.localStorage.getItem("budgetflow.projects.v2");
      if (!saved) return initialProjects;
      const savedProjects = (JSON.parse(saved) as BudgetProject[]).map(
        migrateSeedProjectBudgets,
      );
      const savedIds = new Set(savedProjects.map((project) => project.id));
      return [
        ...savedProjects,
        ...initialProjects
          .filter((project) => !savedIds.has(project.id))
          .map(migrateProjectFiscalYear),
      ];
    } catch {
      return initialProjects;
    }
  });
  const [roleRequestLimits, setRoleRequestLimits] =
    useState<RoleRequestLimits>(() => {
      try {
        const saved =
          window.localStorage.getItem("budgetflow.roleRequestLimits.v2") ??
          window.localStorage.getItem("budgetflow.roleRequestLimits.v1");
        if (saved) {
          const limits = JSON.parse(saved) as RoleRequestLimits;
          if (roles.every((role) => Number(limits[role]) > 0)) {
            return migrateRoleRequestLimits(limits);
          }
        }
      } catch {
        // Use defaults if saved role limits are invalid.
      }
      return initialRoleRequestLimits;
    });
  const [requests, setRequests] = useState<BudgetRequest[]>(() => {
    try {
      const saved = window.localStorage.getItem("budgetflow.requests.v2");
      if (!saved) {
        return migrateLegacyApprovalWorkflow(
          migrateLegacyPaymentDetails(
            migrateRequestFiscalYear(
              seedDemoRequestsForAllUsers(
                initialRequests,
                projects,
                roleRequestLimits,
              ),
            ),
          ),
        );
      }
      const savedRequests = migrateRequestFiscalYear(
        removeSampleRequestLabels(
          migrateLegacyRequestRoles(
            (JSON.parse(saved) as BudgetRequest[]).map((request) =>
              request.id === "2569-016" &&
              request.title === "จัดซื้อเครื่องมือวิเคราะห์งบประมาณ" &&
              request.projectId === "finance-systems" &&
              request.category === "ซอฟต์แวร์และระบบงาน" &&
              request.amount === 35000
                ? { ...request, amount: 15000 }
                : request,
            ),
          ),
        ),
      );
      const savedIds = new Set(savedRequests.map((request) => request.id));
      return migrateLegacyApprovalWorkflow(
        migrateLegacyPaymentDetails(
          migrateRequestFiscalYear(
            seedDemoRequestsForAllUsers(
              [
                ...savedRequests,
                ...initialRequests.filter((request) => !savedIds.has(request.id)),
              ],
              projects,
              roleRequestLimits,
            ),
          ),
        ),
      );
    } catch {
      return migrateLegacyApprovalWorkflow(
        migrateLegacyPaymentDetails(
          migrateRequestFiscalYear(
            seedDemoRequestsForAllUsers(
              initialRequests,
              projects,
              roleRequestLimits,
            ),
          ),
        ),
      );
    }
  });
  const [selectedRequestId, setSelectedRequestId] = useState(
    initialRequests[0].id,
  );
  const [returnPage, setReturnPage] = useState<Page>("mine");
  const [statusFilter, setStatusFilter] = useState("ทั้งหมด");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [modal, setModal] = useState<
    "approve" | "reject" | "revise" | null
  >(null);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [decisionNote, setDecisionNote] = useState("");
  const [approvalLimits, setApprovalLimits] = useState<ApprovalLimits>(() => {
    try {
      const saved = window.localStorage.getItem(
        "budgetflow.approvalLimits.v1",
      );
      if (!saved) return initialApprovalLimits;
      const limits = JSON.parse(saved) as ApprovalLimits;
      if (
        limits.tier1Max > 0 &&
        limits.tier2Max > limits.tier1Max &&
        limits.tier3Max > limits.tier2Max
      ) {
        return limits;
      }
    } catch {
      // Use the default limits if saved settings are invalid.
    }
    return initialApprovalLimits;
  });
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
    paymentMethod: "เงินโอน",
    transactionReference: "",
    recipientBankAccount: "",
    cashRecipientName: "",
    cashVoucherNumber: "",
    cashCitizenId: "",
    cashCitizenIdLast4: "",
    cashHasSignedReceipt: false,
    projectId: "",
    attachments: [],
  });
  const selectedFiscalYear =
    fiscalYears.find((year) => year.id === selectedFiscalYearId) ??
    fiscalYears[0] ??
    defaultFiscalYear;
  useEffect(() => {
    window.localStorage.setItem(
      "budgetflow.fiscalYears.v1",
      JSON.stringify(fiscalYears),
    );
  }, [fiscalYears]);
  useEffect(() => {
    window.localStorage.setItem(
      "budgetflow.budgetClosings.v1",
      JSON.stringify(budgetClosingRecords),
    );
  }, [budgetClosingRecords]);
  useEffect(() => {
    window.localStorage.setItem(
      "budgetflow.selectedFiscalYear.v1",
      selectedFiscalYear.id,
    );
  }, [selectedFiscalYear.id]);
  useEffect(() => {
    window.localStorage.setItem("budgetflow.users.v1", JSON.stringify(users));
  }, [users]);
  useEffect(() => {
    window.localStorage.setItem(
      "budgetflow.audit.v1",
      JSON.stringify(auditEvents),
    );
  }, [auditEvents]);
  useEffect(() => {
    window.localStorage.setItem(
      "budgetflow.requests.v2",
      JSON.stringify(requests),
    );
  }, [requests]);
  useEffect(() => {
    window.localStorage.setItem(
      "budgetflow.projects.v2",
      JSON.stringify(projects),
    );
  }, [projects]);
  useEffect(() => {
    window.localStorage.setItem(
      "budgetflow.approvalLimits.v1",
      JSON.stringify(approvalLimits),
    );
  }, [approvalLimits]);
  useEffect(() => {
    const migratedLimits = JSON.stringify(roleRequestLimits);
    window.localStorage.setItem(
      "budgetflow.roleRequestLimits.v1",
      migratedLimits,
    );
    window.localStorage.setItem(
      "budgetflow.roleRequestLimits.v2",
      migratedLimits,
    );
  }, [roleRequestLimits]);
  const selectedRequest =
    requests.find((request) => request.id === selectedRequestId) ?? requests[0];

  const roleRequests = useMemo(
    () => (user ? getRequestsForRole(requests, user) : []),
    [requests, user],
  );

  const fiscalYearRequests = useMemo(
    () => getRequestsInFiscalYear(requests, selectedFiscalYear),
    [requests, selectedFiscalYear],
  );
  const fiscalYearProjects = useMemo(
    () =>
      projects.filter(
        (project) => project.fiscalYearId === selectedFiscalYear.id,
      ),
    [projects, selectedFiscalYear.id],
  );

  const myRequests = useMemo(
    () => (user ? getMyRequestsForRole(requests, user, projects) : []),
    [requests, user, projects],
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

  const historyRequests = useMemo(() => {
    if (!user) return [];
    return getHistoryRequestsForRole(requests, user).filter(
      (request) =>
        statusFilter === "ทั้งหมด" || request.status === statusFilter,
    ).sort((left, right) =>
      left.id.localeCompare(right.id, undefined, { numeric: true }),
    );
  }, [requests, statusFilter, user]);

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
      setEditingRequestId(null);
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

  const startRequestEdit = (request: BudgetRequest) => {
    if (
      !user ||
      request.requesterUsername !== user.username ||
      (request.status !== "รออนุมัติ" && request.status !== "ขอแก้ไข") ||
      isRequestReadOnly(request) ||
      !roleAccess[user.role].includes("create")
    ) {
      showNotice("คำขอนี้ยังไม่พร้อมให้แก้ไข", "error");
      return;
    }
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    setRequestDateBounds({
      today: formatLocalDateInputValue(today),
      yesterday: formatLocalDateInputValue(yesterday),
    });
    setEditingRequestId(request.id);
    const isOtherCategory = request.budgetCategory === OTHER_CATEGORY_VALUE;
    setForm({
      title: request.title,
      projectName: request.projectName ?? "",
      category: isOtherCategory
        ? OTHER_CATEGORY_VALUE
        : request.budgetCategory ?? request.category,
      customCategory: isOtherCategory ? request.category : "",
      isOtherCategory,
      amount: String(request.amount),
      purpose: request.purpose,
      requestedDate: request.requestedDate ?? "",
      urgency: request.urgency ?? "ปกติ",
      urgencyReason: request.urgencyReason ?? "",
      reimbursementType: request.reimbursementType ?? "เบิกล่วงหน้า",
      paymentMethod:
        request.paymentDetails?.method === "เงินสด" ? "เงินสด" : "เงินโอน",
      transactionReference:
        request.paymentDetails?.method === "เงินโอน"
          ? request.paymentDetails.transactionReference ?? ""
          : "",
      recipientBankAccount:
        request.paymentDetails?.method === "เงินโอน"
          ? (request.paymentDetails.recipientBankAccount ?? "")
          : "",
      cashRecipientName:
        request.paymentDetails?.method === "เงินสด"
          ? (request.paymentDetails.recipientName ?? "")
          : "",
      cashVoucherNumber:
        request.paymentDetails?.method === "เงินสด"
          ? request.paymentDetails.voucherNumber ?? ""
          : "",
      cashCitizenId: "",
      cashCitizenIdLast4:
        request.paymentDetails?.method === "เงินสด"
          ? request.paymentDetails.citizenIdLast4 ?? ""
          : "",
      cashHasSignedReceipt:
        request.paymentDetails?.method === "เงินสด"
          ? request.paymentDetails.hasSignedReceipt ?? false
          : false,
      projectId: request.projectId ?? "",
      attachments: request.attachments ?? [],
    });
    setPage("create");
    setMobileNavOpen(false);
    setNotice("");
  };

  const showNotice = (
    message: string,
    tone: "success" | "error" = "success",
  ) => {
    setNotice(message);
    setNoticeIsError(tone === "error");
    window.setTimeout(() => setNotice(""), 3500);
  };

  const isRequestReadOnly = (request: BudgetRequest) => {
    const assignedYear = fiscalYears.find(
      (year) => year.id === request.fiscalYearId,
    );
    return (
      assignedYear?.status === "ปิดแล้ว" ||
      fiscalYears.some(
        (year) =>
          year.status === "ปิดแล้ว" &&
          (isDateInFiscalYear(request.date, year) ||
            (request.requestedDate
              ? isDateInFiscalYear(request.requestedDate, year)
              : false)),
      )
    );
  };

  const closeFiscalYear = (
    fiscalYearId: string,
    records: BudgetClosingRecord[],
  ) => {
    const fiscalYear = fiscalYears.find((year) => year.id === fiscalYearId);
    if (!fiscalYear || fiscalYear.status === "ปิดแล้ว") {
      showNotice("รอบปีงบประมาณนี้ปิดแล้วหรือไม่พบข้อมูล", "error");
      return;
    }

    const requestsInYear = getRequestsInFiscalYear(requests, fiscalYear);
    const projectsToManage = projects
      .filter((project) => project.fiscalYearId === fiscalYearId)
      .filter((project) => {
        const remaining = project.categories.reduce(
          (total, category) =>
            total +
            getBudgetReportCategoryTotals(
              project,
              category,
              requestsInYear,
            ).remaining,
          0,
        );
        return remaining > 0;
      });
    const recordByProject = new Map(
      records.map((record) => [record.projectId, record]),
    );
    const hasMissingManagement = projectsToManage.some((project) => {
      const record = recordByProject.get(project.id);
      return (
        !record ||
        !["คืนเข้าคลัง", "ยกไปปีถัดไป", "อื่น ๆ"].includes(
          record.disposition,
        ) ||
        !record.recordedBy.trim() ||
        !record.recordedAt ||
        (record.disposition === "อื่น ๆ" && !record.note.trim())
      );
    });
    if (hasMissingManagement) {
      showNotice("กรุณาเลือกและกรอกข้อมูลจัดการยอดคงเหลือให้ครบทุกโครงการ", "error");
      return;
    }

    setBudgetClosingRecords((current) => [
      ...current.filter((record) => record.fiscalYearId !== fiscalYearId),
      ...records,
    ]);
    setFiscalYears((current) =>
      current.map((year) =>
        year.id === fiscalYearId ? { ...year, status: "ปิดแล้ว" } : year,
      ),
    );
    showNotice(`ปิดงบประมาณ ${fiscalYear.name} เรียบร้อยแล้ว`);
  };

  const reopenFiscalYear = (fiscalYearId: string) => {
    const fiscalYear = fiscalYears.find((year) => year.id === fiscalYearId);
    if (
      !user ||
      user.role !== "ฝ่ายการเงิน" ||
      !fiscalYear ||
      fiscalYear.status !== "ปิดแล้ว"
    ) {
      showNotice("ไม่สามารถเปิดรอบปีงบประมาณนี้ได้", "error");
      return;
    }
    if (
      !window.confirm(
        `ต้องการเปิด ${fiscalYear.name} อีกครั้งหรือไม่? ข้อมูลปิดงบเดิมจะยังคงอยู่`,
      )
    ) {
      return;
    }

    setFiscalYears((current) =>
      current.map((year) =>
        year.id === fiscalYearId ? { ...year, status: "เปิด" } : year,
      ),
    );
    showNotice(`เปิด ${fiscalYear.name} อีกครั้งแล้ว โดยเก็บข้อมูลปิดงบเดิมไว้`);
  };

  const recordUserActivity = (action: string) => {
    setAuditEvents((current) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        action,
        actor: user?.displayName ?? "ระบบ",
        occurredAt: formatActivityDate(new Date()),
      },
      ...current,
    ]);
  };

  const cancelOwnRequest = (request: BudgetRequest) => {
    if (
      !user ||
      request.requesterUsername !== user.username ||
      (request.status !== "รออนุมัติ" && request.status !== "ขอแก้ไข") ||
      isRequestReadOnly(request) ||
      !roleAccess[user.role].includes("create")
    ) {
      showNotice("คำขอนี้ไม่สามารถยกเลิกได้", "error");
      return;
    }
    if (!window.confirm(`ยืนยันยกเลิกคำขอ ${request.id} หรือไม่?`)) return;

    setRequests((current) =>
      current.map((item) =>
        item.id === request.id
          ? { ...item, status: "ยกเลิกแล้ว" }
          : item,
      ),
    );
    recordUserActivity(`ยกเลิกคำขอ ${request.id}: ${request.title}`);
    showNotice(`ยกเลิกคำขอ ${request.id} เรียบร้อยแล้ว`);
  };

  const addManagedUser = (account: UserAccount) => {
    setUsers((current) => [...current, account]);
    recordUserActivity(`เพิ่มบัญชีผู้ใช้ ${account.username}`);
    showNotice(`เพิ่มผู้ใช้งาน ${account.displayName} เรียบร้อยแล้ว`);
  };

  const updateManagedUser = (account: UserAccount) => {
    const previous = users.find((item) => item.id === account.id);
    if (!previous) return;
    const roleChanged = previous.role !== account.role;
    const usersAfterUpdate = users.map((item) =>
      item.id === account.id ? account : item,
    );
    const activeAdminCountAfterUpdate = usersAfterUpdate.filter(
      (item) => item.role === "แอดมิน" && item.active,
    ).length;
    const isRemovingActiveAdmin =
      previous.role === "แอดมิน" &&
      previous.active &&
      account.role !== "แอดมิน";
    if (
      (roleChanged && previous.username === user?.username) ||
      (isRemovingActiveAdmin && activeAdminCountAfterUpdate === 0)
    ) {
      showNotice(lastAdminGuardrailMessage, "error");
      return;
    }
    let passwordMigrationFailed = false;
    setUsers(usersAfterUpdate);
    if (previous.username !== account.username) {
      setRequests((current) =>
        current.map((request) =>
          request.requesterUsername === previous.username
            ? { ...request, requesterUsername: account.username }
            : request,
        ),
      );
      try {
        const oldPassword = window.localStorage.getItem(
          `budgetflow.password.${previous.username}`,
        );
        if (oldPassword !== null) {
          window.localStorage.setItem(
            `budgetflow.password.${account.username}`,
            oldPassword,
          );
        }
      } catch {
        passwordMigrationFailed = true;
      }
    }
    if (user?.username === previous.username) {
      setUser({
        username: account.username,
        role: account.role,
        displayName: account.displayName,
        department: account.department,
      });
      if (!roleAccess[account.role].includes(page)) {
        setPage("overview");
      }
    }
    recordUserActivity(`แก้ไขบัญชีผู้ใช้ ${account.username}`);
    showNotice(
      passwordMigrationFailed
        ? "แก้ไขบัญชีแล้ว แต่ย้ายรหัสผ่านเดิมไม่ได้"
        : `บันทึกข้อมูล ${account.displayName} เรียบร้อยแล้ว`,
    );
  };

  const setManagedUserActive = (account: UserAccount, active: boolean) => {
    const previous = users.find((item) => item.id === account.id);
    if (!previous) return;
    const usersAfterUpdate = users.map((item) =>
      item.id === account.id ? { ...item, active } : item,
    );
    const activeAdminCountAfterUpdate = usersAfterUpdate.filter(
      (item) => item.role === "แอดมิน" && item.active,
    ).length;
    const isRemovingActiveAdmin =
      previous.role === "แอดมิน" && previous.active && !active;
    if (isRemovingActiveAdmin && activeAdminCountAfterUpdate === 0) {
      showNotice(lastAdminGuardrailMessage, "error");
      return;
    }
    if (previous.username === user?.username) return;
    setUsers(usersAfterUpdate);
    recordUserActivity(
      `${active ? "เปิดใช้งาน" : "ระงับ"}บัญชีผู้ใช้ ${account.username}`,
    );
    showNotice(
      `${active ? "เปิดใช้งาน" : "ระงับ"}บัญชี ${account.displayName} เรียบร้อยแล้ว`,
    );
  };

  const resetManagedPassword = (account: UserAccount) => {
    try {
      window.localStorage.setItem(
        `budgetflow.password.${account.username}`,
        account.username,
      );
    } catch {
      showNotice("รีเซ็ตรหัสผ่านไม่ได้ กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์");
      return;
    }
    recordUserActivity(`รีเซ็ตรหัสผ่านบัญชี ${account.username}`);
    showNotice(
      `รีเซ็ตรหัสผ่าน ${account.displayName} แล้ว (รหัสผ่านชั่วคราวคือชื่อผู้ใช้)`,
    );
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
    setEditingRequestId(null);
    setNotice("");
    setDecisionNote("");
  };

  const submitRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !roleAccess[user.role].includes("create")) {
      showNotice("บทบาทของคุณไม่มีสิทธิ์สร้างคำขอ");
      return;
    }
    if (
      form.paymentMethod === "เงินสด" &&
      ((!form.cashCitizenIdLast4 && !/^[0-9]{13}$/.test(form.cashCitizenId)) ||
        (form.cashCitizenId.length > 0 &&
          !/^[0-9]{13}$/.test(form.cashCitizenId)))
    ) {
      showNotice("กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก");
      return;
    }
    const requestedAmount = Number(form.amount);
    if (!Number.isSafeInteger(requestedAmount) || requestedAmount <= 0) {
      showNotice("จำนวนเงินต้องเป็นจำนวนเต็มมากกว่า 0");
      return;
    }
    const roleBudget = roleRequestLimits[user.role];
    const roleBudgetUsageLimit = getRoleBudgetUsageLimit(roleBudget);
    const requestToEdit = editingRequestId
      ? requests.find((request) => request.id === editingRequestId)
      : undefined;
    const activeFiscalRequests = getRequestsInFiscalYear(
      requests,
      selectedFiscalYear,
    ).filter((request) => request.id !== editingRequestId);
    const roleBudgetUsed = activeFiscalRequests
      .filter(
        (request) =>
          request.requesterRole === user.role &&
          request.requesterUsername === user.username &&
          request.status !== "ไม่อนุมัติ" &&
          request.status !== "ยกเลิกแล้ว",
      )
      .reduce((total, request) => total + request.amount, 0);
    if (roleBudgetUsed + requestedAmount > roleBudgetUsageLimit) {
      showNotice(
        `ยอดใช้สะสมของบัญชีนี้เกินเพดาน 40% ของวงเงินบทบาท ฿${money(roleBudgetUsageLimit)} (ใช้ไปแล้ว ฿${money(roleBudgetUsed)})`,
      );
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
    if (
      selectedFiscalYear.status === "ปิดแล้ว" ||
      fiscalYears.some(
        (year) =>
          year.status === "ปิดแล้ว" &&
          isDateInFiscalYear(form.requestedDate, year),
      )
    ) {
      showNotice("รอบปีงบประมาณที่ปิดแล้วไม่สามารถสร้างคำขอใหม่ได้", "error");
      return;
    }
    const activeFiscalProjects = projects.filter(
      (project) => project.fiscalYearId === selectedFiscalYear.id,
    );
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
    const departmentBudget = getDepartmentTotalBudget(
      user.department,
      activeFiscalProjects,
      activeFiscalRequests,
    );
    const categoryBudget = form.isOtherCategory
      ? departmentBudget
      : getDepartmentCategoryBudget(
          user.department,
          form.category,
          activeFiscalProjects,
          activeFiscalRequests,
        );
    if (requestedAmount > categoryBudget.remaining) {
      showNotice(
        `วงเงินคงเหลือในหมวดนี้ไม่เพียงพอ (คงเหลือ ฿${money(categoryBudget.remaining)})`,
      );
      return;
    }
    let remainingToAllocate = requestedAmount;
    const budgetAllocations: ProjectBudgetAllocation[] = [];
    for (const project of activeFiscalProjects.filter(
      (item) => item.department === user.department,
    )) {
      const categoriesToAllocate = form.isOtherCategory
        ? project.categories
        : project.categories.filter(
            (item) => item.name === form.category,
          );
      for (const category of categoriesToAllocate) {
        const available = Math.max(
          0,
          category.amount -
          getCommittedProjectCategoryAmount(
            project,
            category,
            activeFiscalRequests,
          ),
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
    const requesterRole: UserRole = user.role;
    const amountChanged = requestToEdit?.amount !== requestedAmount;
    const resetApprovalWorkflow = requestToEdit?.status === "รออนุมัติ";
    const approvalPath =
      requestToEdit && !amountChanged && !resetApprovalWorkflow
        ? requestToEdit.approvalPath ??
          getApprovalPath(requestedAmount, approvalLimits, requesterRole)
        : getApprovalPath(requestedAmount, approvalLimits, requesterRole);
    const request: BudgetRequest = {
      id:
        requestToEdit?.id ??
        `2569-${String(
          Math.max(...requests.map((item) => Number(item.id.split("-")[1])), 24) +
            1,
        ).padStart(3, "0")}`,
      title: form.title,
      department: user.department,
      category: categoryName,
      budgetCategory: form.category,
      budgetAllocations,
      amount: requestedAmount,
      date:
        requestToEdit?.date ??
        new Intl.DateTimeFormat("th-TH", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(new Date()),
      status: "รออนุมัติ",
      purpose: form.purpose,
      requesterRole,
      requesterUsername: user.username,
      approvalStage:
        requestToEdit && !amountChanged && !resetApprovalWorkflow
          ? requestToEdit.approvalStage ?? approvalPath[0]
          : approvalPath[0],
      approvalPath,
      approvalHistory: resetApprovalWorkflow
        ? []
        : requestToEdit?.approvalHistory ?? [],
      isDemo: requestToEdit?.isDemo,
      requestedDate: form.requestedDate || undefined,
      urgency: form.urgency,
      urgencyReason:
        form.urgency !== "ปกติ"
          ? form.urgencyReason.trim() || undefined
          : undefined,
      reimbursementType: form.reimbursementType,
      projectId: undefined,
      projectName,
      fiscalYearId: requestToEdit?.fiscalYearId ?? selectedFiscalYear.id,
      paymentDetails:
        form.paymentMethod === "เงินโอน"
          ? {
              method: "เงินโอน",
              transactionReference:
                form.reimbursementType === "เบิกย้อนหลัง"
                  ? form.transactionReference.trim()
                  : undefined,
              recipientBankAccount: form.recipientBankAccount.trim(),
            }
          : {
              method: "เงินสด",
              recipientName: form.cashRecipientName.trim(),
              voucherNumber:
                form.reimbursementType === "เบิกย้อนหลัง"
                  ? form.cashVoucherNumber.trim()
                  : undefined,
              citizenIdLast4: form.cashCitizenId
                ? form.cashCitizenId.slice(-4)
                : form.cashCitizenIdLast4,
              hasSignedReceipt: form.cashHasSignedReceipt,
            },
      attachments: form.attachments,
    };
    setRequests((current) =>
      editingRequestId
        ? current.map((item) => (item.id === editingRequestId ? request : item))
        : [request, ...current],
    );
    setSelectedRequestId(request.id);
    setEditingRequestId(null);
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
      paymentMethod: "เงินโอน",
      transactionReference: "",
      recipientBankAccount: "",
      cashRecipientName: "",
      cashVoucherNumber: "",
      cashCitizenId: "",
      cashCitizenIdLast4: "",
      cashHasSignedReceipt: false,
      projectId: "",
      attachments: [],
    });
    setPage("mine");
    showNotice(
      requestToEdit
        ? "แก้ไขคำขอและส่งกลับเพื่อพิจารณาเรียบร้อยแล้ว"
        : "ส่งคำขอเรียบร้อยแล้ว",
    );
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
    const currentStage = requestToDecide.approvalStage;
    if (
      !currentStage ||
      !hasApprovedPriorStages(requestToDecide, approvalPath, currentStage)
    ) {
      setModal(null);
      showNotice("ต้องได้รับอนุมัติจากบทบาทก่อนหน้าตามลำดับก่อน", "error");
      return;
    }
    if (isRequestReadOnly(requestToDecide)) {
      setModal(null);
      showNotice("คำขอในปีงบประมาณที่ปิดแล้วเป็นข้อมูลอ่านอย่างเดียว", "error");
      return;
    }

    const nextStage =
      modal === "approve" ? approvalPath[currentStageIndex + 1] : undefined;
    const nextStatus: RequestStatus =
      modal === "approve"
        ? nextStage
          ? "รออนุมัติ"
          : "อนุมัติแล้ว"
        : modal === "revise"
          ? "ขอแก้ไข"
          : "ไม่อนุมัติ";
    const approvalHistoryEntry: ApprovalHistoryEntry = {
      stage: requestToDecide.approvalStage as ApprovalRole,
      reviewerRole: user.role,
      reviewerName: user.displayName,
      decision:
        modal === "approve"
          ? "อนุมัติ"
          : modal === "revise"
            ? "แก้ไข"
            : "ไม่อนุมัติ",
      decidedAt: new Intl.DateTimeFormat("th-TH", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date()),
      note:
        decisionNote.trim() ||
        modal === "approve"
          ? "อนุมัติตามขั้นตอน"
          : modal === "revise"
            ? "กรุณาแก้ไขรายละเอียดคำขอตามหมายเหตุ"
            : "ไม่อนุมัติตามขั้นตอน",
    };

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
              approvalHistory: [
                ...(request.approvalHistory ?? []),
                approvalHistoryEntry,
              ],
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
        : nextStatus === "ขอแก้ไข"
          ? "ส่งคำขอกลับให้ผู้ขอแก้ไขเรียบร้อยแล้ว"
        : nextStage
          ? `อนุมัติแล้วและส่งต่อไปยัง${getApprovalStageLabel(nextStage)}`
          : "บันทึกผลอนุมัติขั้นสุดท้ายเรียบร้อยแล้ว",
    );
  };

  const exportCsv = (sourceRequests: BudgetRequest[] = filteredRequests) => {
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
      ...sourceRequests.map((request) => [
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
    downloadCsvFile(rows, "budget-report-2569.csv");
    showNotice("ส่งออกรายงานเรียบร้อยแล้ว");
  };

  const exportBudgetReportCsv = (rows: string[][], filename: string) => {
    downloadCsvFile(rows, filename);
    showNotice("ส่งออกรายงานงบประมาณเรียบร้อยแล้ว");
  };

  const title = pageTitles[page];

  if (!user) {
    return (
      <LoginScreen
        users={users}
        onLogin={(session) => {
          setUser(session);
          setUsers((current) =>
            current.map((account) =>
              account.username === session.username
                ? { ...account, lastActive: formatActivityDate(new Date()) }
                : account,
            ),
          );
        }}
      />
    );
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
          <button>{selectedFiscalYear.name.replace("ปีงบ ", "")}</button>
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
                          ? pendingForRole(
                              roleRequests.filter(
                                (request) => !isRequestReadOnly(request),
                              ),
                              user.role,
                            ).length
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

        <div
          className={`page-content ${page === "users" ? "admin-users-page" : ""}`}
        >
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
            {page !== "create" &&
              page !== "details" &&
              page !== "users" && (
              <div className="heading-actions">
                {page === "overview" && (
                  <label className="fiscal-year-selector">
                    <span>ปีงบประมาณ</span>
                    <select
                      value={selectedFiscalYear.id}
                      onChange={(event) =>
                        setSelectedFiscalYearId(event.target.value)
                      }
                    >
                      {fiscalYears.map((year) => (
                        <option key={year.id} value={year.id}>
                          {year.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {page === "reports" && (
                  <button
                    className="button button-outline"
                    onClick={() => exportCsv()}
                  >
                    <Download size={16} /> ส่งออก CSV
                  </button>
                )}
                {page !== "reports" &&
                  page !== "history" &&
                  page !== "approvals" &&
                  page !== "budgets" &&
                  page !== "fiscal-settings" &&
                  page !== "budget-report" &&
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
            <div
              className={`toast ${noticeIsError ? "toast-error" : ""}`}
              role={noticeIsError ? "alert" : "status"}
            >
              {noticeIsError ? (
                <CircleAlert size={18} />
              ) : (
                <CircleCheck size={18} />
              )}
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
              requesterUsername={user.username}
              roleBudgetLimit={roleRequestLimits[user.role]}
              department={user.department}
              projects={projects.filter(
                (project) =>
                  project.fiscalYearId === selectedFiscalYear.id &&
                  (user.role === "คณะกรรมการบริหาร" ||
                    user.role === "แอดมิน" ||
                    project.department === user.department),
              )}
              requests={fiscalYearRequests}
              onOpen={openDetails}
              onNavigate={navigate}
            />
          )}
          {page === "create" &&
            (selectedFiscalYear.status === "ปิดแล้ว" ? (
              <section className="panel data-panel">
                <EmptyState text={`${selectedFiscalYear.name} ปิดแล้ว ไม่สามารถสร้างคำขอใหม่ในรอบนี้ได้`} />
              </section>
            ) : (
              <CreateRequest
                form={form}
                department={user.department}
                projects={projects.filter(
                  (project) =>
                    project.department === user.department &&
                    project.fiscalYearId === selectedFiscalYear.id,
                )}
                requests={fiscalYearRequests}
                approvalLimits={approvalLimits}
                requesterRole={user.role}
                requesterUsername={user.username}
                roleBudgetLimit={roleRequestLimits[user.role]}
                dateBounds={requestDateBounds}
                setForm={setForm}
                onSubmit={submitRequest}
                onDateInvalid={notifyRequestedDateError}
                onCancel={() => {
                  setEditingRequestId(null);
                  navigate("mine");
                }}
              />
            ))}
          {page === "mine" && (
            <RequestList
              requests={filteredMyRequests}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onOpen={openDetails}
              onEditRequest={startRequestEdit}
              onCancelRequest={cancelOwnRequest}
              canEditRequest={(request) =>
                user.role !== "คณะกรรมการบริหาร" &&
                roleAccess[user.role].includes("create") &&
                request.requesterUsername === user.username &&
                (request.status === "รออนุมัติ" ||
                  request.status === "ขอแก้ไข") &&
                !isRequestReadOnly(request)
              }
              canCancelRequest={(request) =>
                user.role !== "คณะกรรมการบริหาร" &&
                roleAccess[user.role].includes("create") &&
                request.requesterUsername === user.username &&
                (request.status === "รออนุมัติ" ||
                  request.status === "ขอแก้ไข") &&
                !isRequestReadOnly(request)
              }
              title="คำขอของฉัน"
              description="ติดตามคำขอที่คุณส่ง"
            />
          )}
          {page === "approvals" && (
            <>
              <ApprovalQueue
                requests={filteredRequests.filter(
                  (request) => !isRequestReadOnly(request),
                )}
                role={user.role}
                onOpen={openDetails}
                onReview={(request) => {
                  setSelectedRequestId(request.id);
                  setReturnPage("approvals");
                  setPage("details");
                }}
              />
            </>
          )}
          {page === "budgets" && (
            <Budgets
              department={
                user.role === "ฝ่ายการเงิน"
                  ? "ทุกหน่วยงาน"
                  : user.department
              }
              projects={
                user.role === "ฝ่ายการเงิน"
                  ? fiscalYearProjects
                  : projects.filter(
                      (project) =>
                        project.department === user.department &&
                        project.fiscalYearId === selectedFiscalYear.id,
                    )
              }
              requests={fiscalYearRequests}
              fiscalYears={fiscalYears}
              selectedFiscalYearId={selectedFiscalYear.id}
              canManage={false}
              onCreateProject={(project) =>
                setProjects((current) => [...current, project])
              }
            />
          )}
          {page === "fiscal-settings" && (
            <FiscalYearSettings
              fiscalYears={fiscalYears}
              onSave={(fiscalYear) => {
                setFiscalYears((current) => {
                  const exists = current.some(
                    (year) => year.id === fiscalYear.id,
                  );
                  return exists
                    ? current.map((year) =>
                        year.id === fiscalYear.id ? fiscalYear : year,
                      )
                    : [...current, fiscalYear];
                });
                showNotice("บันทึกรอบปีงบประมาณเรียบร้อยแล้ว");
              }}
              onReopen={reopenFiscalYear}
              selectedFiscalYearId={selectedFiscalYear.id}
              onSelectFiscalYear={setSelectedFiscalYearId}
              projects={projects}
              requests={requests}
              closingRecords={budgetClosingRecords}
              currentUserName={user.displayName}
              canClose={user.role === "ฝ่ายการเงิน"}
              onCloseFiscalYear={closeFiscalYear}
            />
          )}
          {page === "budget-report" && (
            <BudgetReport
              fiscalYears={fiscalYears}
              selectedFiscalYearId={selectedFiscalYear.id}
              onSelectFiscalYear={setSelectedFiscalYearId}
              projects={projects}
              requests={requests}
              closingRecords={budgetClosingRecords}
              onExportCsv={exportBudgetReportCsv}
              onPrint={() => window.print()}
            />
          )}
          {page === "history" && (
            <HistoryPage
              requests={historyRequests}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onOpen={openDetails}
              onExport={() => exportCsv(historyRequests)}
            />
          )}
          {page === "reports" && (
            <Reports
              requests={filteredRequests}
              onExport={() => exportCsv()}
              onOpen={openDetails}
            />
          )}
          {page === "settings" && (
            <SettingsPage
              approvalLimits={approvalLimits}
              roleRequestLimits={roleRequestLimits}
              onSaveApprovalLimits={(limits) => {
                setApprovalLimits(limits);
                showNotice("บันทึกช่วงวงเงินอนุมัติเรียบร้อยแล้ว");
              }}
              onSaveRoleRequestLimits={(limits) => {
                setRoleRequestLimits(limits);
                showNotice("บันทึกงบประมาณแยกตามบทบาทเรียบร้อยแล้ว");
              }}
            />
          )}
          {page === "users" && (
            <UserManagementPage
              accounts={users}
              currentUser={user}
              requests={requests}
              auditEvents={auditEvents}
              onNavigate={navigate}
              onOpenRequest={openDetails}
              onAddUser={addManagedUser}
              onUpdateUser={updateManagedUser}
              onSetUserActive={setManagedUserActive}
              onResetPassword={resetManagedPassword}
            />
          )}
          {page === "details" && selectedRequest && (
            <RequestDetails
              request={selectedRequest}
              approvalLimits={approvalLimits}
              projects={fiscalYearProjects}
              requests={fiscalYearRequests}
              fiscalYearName={
                fiscalYears.find(
                  (year) => year.id === selectedRequest.fiscalYearId,
                )?.name ?? defaultFiscalYear.name
              }
              isReadOnly={isRequestReadOnly(selectedRequest)}
              onApprove={() => setModal("approve")}
              onReject={() => setModal("reject")}
              onRequestRevision={() => setModal("revise")}
              onEditRequest={() => startRequestEdit(selectedRequest)}
              canEditRequest={
                user.role !== "คณะกรรมการบริหาร" &&
                roleAccess[user.role].includes("create") &&
                selectedRequest.requesterUsername === user.username &&
                (selectedRequest.status === "รออนุมัติ" ||
                  selectedRequest.status === "ขอแก้ไข") &&
                !isRequestReadOnly(selectedRequest)
              }
              canDecide={
                canDecide(user.role) &&
                !isRequestReadOnly(selectedRequest) &&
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
  requesterUsername,
  roleBudgetLimit,
  department,
  projects,
  requests,
  onOpen,
  onNavigate,
}: {
  myRequests: BudgetRequest[];
  role: UserRole;
  requesterUsername: string;
  roleBudgetLimit: number;
  department: string;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  onOpen: (request: BudgetRequest) => void;
  onNavigate: (page: Page) => void;
}) {
  const hasPersonalBudget =
    role !== "คณะกรรมการบริหาร" && role !== "แอดมิน";
  const personalBudgetUsed = requests
    .filter(
      (request) =>
        request.requesterRole === role &&
        request.requesterUsername === requesterUsername &&
        request.status !== "ไม่อนุมัติ" &&
        request.status !== "ยกเลิกแล้ว",
    )
    .reduce((total, request) => total + request.amount, 0);
  const totalBudget = hasPersonalBudget
    ? roleBudgetLimit
    : projects.reduce(
        (total, project) =>
          total +
          project.categories.reduce(
            (projectTotal, category) => projectTotal + category.amount,
            0,
          ),
        0,
      );
  const committedBudget = hasPersonalBudget
    ? personalBudgetUsed
    : projects.reduce(
        (total, project) =>
          total +
          project.categories.reduce(
            (projectTotal, category) =>
              projectTotal +
              getCommittedProjectCategoryAmount(project, category, requests),
            0,
          ),
        0,
      );
  const remainingBudget = Math.max(0, totalBudget - committedBudget);
  const committeeProjectSummaries =
    role === "คณะกรรมการบริหาร" || role === "แอดมิน"
      ? projects.map((project) => {
          const categories = project.categories.map((category) =>
            getBudgetReportCategoryTotals(project, category, requests),
          );
          const budget = categories.reduce(
            (total, category) => total + category.budget,
            0,
          );
          const actual = categories.reduce(
            (total, category) => total + category.actual,
            0,
          );
          const reserved = categories.reduce(
            (total, category) => total + category.reserved,
            0,
          );
          const remaining = budget - actual - reserved;
          return {
            project,
            budget,
            actual,
            reserved,
            remaining,
            utilization:
              budget > 0
                ? Math.round(((actual + reserved) / budget) * 100)
                : actual + reserved > 0
                  ? Number.POSITIVE_INFINITY
                  : 0,
          };
        })
      : [];
  const committeeBudget = committeeProjectSummaries.reduce(
    (total, project) => total + project.budget,
    0,
  );
  const committeeActual = committeeProjectSummaries.reduce(
    (total, project) => total + project.actual,
    0,
  );
  const committeeReserved = committeeProjectSummaries.reduce(
    (total, project) => total + project.reserved,
    0,
  );
  const committeeRemaining = committeeBudget - committeeActual - committeeReserved;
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
  const cancelledCount = myRequests.filter(
    (request) => request.status === "ยกเลิกแล้ว",
  ).length;
  const committeePendingRequests =
    role === "คณะกรรมการบริหาร" ? pendingForRole(requests, role) : [];
  const committeeReviewHistory =
    role === "คณะกรรมการบริหาร"
      ? requests.flatMap((request) =>
          (request.approvalHistory ?? []).filter(
            (entry) => entry.reviewerRole === role,
          ),
        )
      : [];
  const committeeApprovedCount = committeeReviewHistory.filter(
    (entry) => entry.decision === "อนุมัติ",
  ).length;
  const committeeRejectedCount = committeeReviewHistory.filter(
    (entry) => entry.decision === "ไม่อนุมัติ",
  ).length;
  return (
    <>
      {role === "คณะกรรมการบริหาร" || role === "แอดมิน" ? (
        <>
          <section className="stats-grid">
            <StatCard
              label="วงเงินงบประมาณ"
              value={`฿${money(committeeBudget)}`}
              note="งบประมาณรวมทุกแผนก"
              icon={<Wallet size={20} />}
            />
            <StatCard
              label="ใช้จริง"
              value={`฿${money(committeeActual)}`}
              note="ยอดใช้ในหมวดและคำขอที่อนุมัติแล้ว"
              icon={<ChartNoAxesColumnIncreasing size={20} />}
              tone="green"
            />
            <StatCard
              label="สำรอง"
              value={`฿${money(committeeReserved)}`}
              note="คำขอที่ยังอยู่ระหว่างดำเนินการ"
              icon={<Clock3 size={20} />}
              tone="orange"
            />
            <StatCard
              label="งบประมาณคงเหลือ"
              value={
                committeeRemaining < 0
                  ? `เกิน ฿${money(Math.abs(committeeRemaining))}`
                  : `฿${money(committeeRemaining)}`
              }
              note={
                committeeRemaining < 0
                  ? "ยอดใช้จริงและสำรองเกินวงเงิน"
                  : "หลังหักยอดใช้จริงและสำรอง"
              }
              icon={<CircleCheck size={20} />}
              tone="purple"
            />
          </section>
          <section className="panel overview-project-panel">
            <div className="panel-heading">
              <div>
                <h2>งบประมาณรายโครงการ</h2>
                <p>ติดตามวงเงิน ใช้จริง สำรอง และยอดคงเหลือของแต่ละโครงการ</p>
              </div>
              <span className="count-badge">{projects.length} โครงการ</span>
            </div>
            {committeeProjectSummaries.length ? (
              <div className="overview-project-grid">
                {committeeProjectSummaries.map((summary, index) => {
                  const progress = Number.isFinite(summary.utilization)
                    ? Math.max(0, summary.utilization)
                    : 100;
                  return (
                    <article
                      className={`overview-project-card ${summary.utilization > 100 ? "is-over-budget" : ""}`}
                      key={summary.project.id}
                    >
                      <div className="overview-project-heading">
                        <div>
                          <span className="overview-project-index">
                            โครงการ {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3>{summary.project.name}</h3>
                        </div>
                        <strong>
                          {Number.isFinite(summary.utilization)
                            ? `${summary.utilization}%`
                            : "เกินวงเงิน"}
                        </strong>
                      </div>
                      <div
                        className="overview-project-progress"
                        role="progressbar"
                        aria-label={`การใช้งบโครงการ ${summary.project.name}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.min(100, progress)}
                        aria-valuetext={
                          Number.isFinite(summary.utilization)
                            ? `${summary.utilization}% ใช้จริงและสำรอง`
                            : "เกินวงเงิน"
                        }
                      >
                        <span style={{ width: `${Math.min(100, progress)}%` }} />
                      </div>
                      <div className="overview-project-metrics">
                        <div>
                          <span>วงเงิน</span>
                          <strong>฿{money(summary.budget)}</strong>
                        </div>
                        <div>
                          <span>ใช้จริง</span>
                          <strong>฿{money(summary.actual)}</strong>
                        </div>
                        <div>
                          <span>สำรอง</span>
                          <strong>฿{money(summary.reserved)}</strong>
                        </div>
                        <div>
                          <span>คงเหลือ</span>
                          <strong
                            className={
                              summary.remaining < 0 ? "is-over-budget" : ""
                            }
                          >
                            {summary.remaining < 0
                              ? `เกิน ฿${money(Math.abs(summary.remaining))}`
                              : `฿${money(summary.remaining)}`}
                          </strong>
                        </div>
                      </div>
                      <p className="overview-project-category-note">
                        {summary.project.categories.length} หมวดค่าใช้จ่าย
                      </p>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState text="ยังไม่มีโครงการในแผนกนี้" />
            )}
          </section>
        </>
      ) : (
        <section className="stats-grid">
          <StatCard
            label="วงเงินงบประมาณ"
            value={`฿${money(totalBudget)}`}
            note={
              hasPersonalBudget
                ? `วงเงินส่วนบุคคลของ${requesterUsername}`
                : `งบประมาณของ${department}`
            }
            icon={<Wallet size={20} />}
          />
          <StatCard
            label="ใช้/ผูกพัน"
            value={`฿${money(committedBudget)}`}
            note={`${totalBudget > 0 ? Math.round((committedBudget / totalBudget) * 100) : 0}% ของงบทั้งหมด`}
            icon={<ChartNoAxesColumnIncreasing size={20} />}
            tone="orange"
          />
          <StatCard
            label="งบประมาณคงเหลือ"
            value={`฿${money(remainingBudget)}`}
            note="ยอดที่ยังนำไปใช้ได้"
            icon={<CircleCheck size={20} />}
            tone="green"
          />
          <StatCard
            label="โครงการ"
            value={String(projects.length)}
            note="โครงการที่อยู่ในแผนก"
            icon={<Building2 size={20} />}
            tone="purple"
          />
        </section>
      )}
      <section className="overview-grid second-row">
        {role === "คณะกรรมการบริหาร" ? (
          <>
            <article className="panel requests-panel">
              <div className="panel-heading">
                <div>
                  <h2>คำขอที่รอคณะกรรมการพิจารณา</h2>
                  <p>รายการที่อยู่ในขั้นตอนการพิจารณาของคณะกรรมการ</p>
                </div>
                <button
                  className="text-link"
                  onClick={() => onNavigate("approvals")}
                >
                  ดูทั้งหมด <ChevronRight size={15} />
                </button>
              </div>
              <RequestTable
                requests={committeePendingRequests.slice(0, 4)}
                onOpen={onOpen}
                compact
              />
            </article>

            <article className="panel pending-panel my-status-panel">
              <div className="panel-heading">
                <div>
                  <h2>สรุปผลการพิจารณาของคณะกรรมการ</h2>
                  <p>ผลการพิจารณาที่บันทึกไว้ในระบบ</p>
                </div>
                <span className="count-badge">
                  {committeeReviewHistory.length} รายการ
                </span>
              </div>
              <div className="my-status-list">
                <div>
                  <span className="status-pill is-pending">
                    <Clock3 size={14} />
                    รอพิจารณา
                  </span>
                  <strong>{committeePendingRequests.length} รายการ</strong>
                </div>
                <div>
                  <StatusPill status="อนุมัติแล้ว" />
                  <strong>{committeeApprovedCount} รายการ</strong>
                </div>
                <div>
                  <StatusPill status="ไม่อนุมัติ" />
                  <strong>{committeeRejectedCount} รายการ</strong>
                </div>
              </div>
            </article>
          </>
        ) : (
          <>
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
                  ["ยกเลิกแล้ว", cancelledCount],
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
          </>
        )}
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
  requesterUsername,
  roleBudgetLimit,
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
  requesterUsername: string;
  roleBudgetLimit: number;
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
  const departmentBudget = getDepartmentTotalBudget(
    department,
    projects,
    requests,
  );
  const roleBudgetUsed = requests
    .filter(
      (request) =>
        request.requesterRole === requesterRole &&
        request.requesterUsername === requesterUsername &&
        request.status !== "ไม่อนุมัติ" &&
        request.status !== "ยกเลิกแล้ว",
    )
    .reduce((total, request) => total + request.amount, 0);
  const roleBudgetRemaining = Math.max(
    0,
    getRoleBudgetUsageLimit(roleBudgetLimit) - roleBudgetUsed,
  );
  const otherCategoryRemaining = departmentBudget.remaining;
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
              <label className="field full-field">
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
                {selectedCategory && (
                  <small className="date-hint">
                    ใช้วงเงินคงเหลือรวมของแผนก ฿
                    {money(otherCategoryRemaining)}
                  </small>
                )}
              </label>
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
                ช่องทางจ่าย <i>*</i>
              </span>
              <select
                required
                value={form.paymentMethod}
                onChange={(event) => {
                  const method = paymentMethods.find(
                    (item) => item === event.target.value,
                  );
                  if (method) setForm({ ...form, paymentMethod: method });
                }}
              >
                {paymentMethods.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
            {form.paymentMethod === "เงินโอน" && (
              <>
                {form.reimbursementType === "เบิกย้อนหลัง" && (
                  <label className="field">
                    <span>
                      เลขอ้างอิงธุรกรรม <i>*</i>
                    </span>
                    <input
                      required
                      value={form.transactionReference}
                      onChange={(event) =>
                        update("transactionReference", event.target.value)
                      }
                      placeholder="ระบุเลขอ้างอิง"
                    />
                  </label>
                )}
                <label className="field full-field">
                  <span>
                    ธนาคาร/บัญชีผู้รับ <i>*</i>
                  </span>
                  <input
                    required
                    value={form.recipientBankAccount}
                    onChange={(event) =>
                      update("recipientBankAccount", event.target.value)
                    }
                    placeholder="ระบุธนาคารและบัญชีผู้รับ"
                  />
                </label>
              </>
            )}
            {form.paymentMethod === "เงินสด" && (
              <>
                <label className="field">
                  <span>
                    ชื่อผู้รับเงิน <i>*</i>
                  </span>
                  <input
                    required
                    value={form.cashRecipientName}
                    onChange={(event) =>
                      update("cashRecipientName", event.target.value)
                    }
                    placeholder="ชื่อ-นามสกุลผู้รับเงิน"
                  />
                </label>
                {form.reimbursementType === "เบิกย้อนหลัง" && (
                  <label className="field">
                    <span>
                      เลขที่ใบสำคัญรับเงิน/ใบจ่าย <i>*</i>
                    </span>
                    <input
                      required
                      value={form.cashVoucherNumber}
                      onChange={(event) =>
                        update("cashVoucherNumber", event.target.value)
                      }
                      placeholder="ระบุเลขที่เอกสาร"
                    />
                  </label>
                )}
                <label className="field">
                  <span>
                    เลขบัตรประชาชน <i>*</i>
                  </span>
                  {form.cashCitizenIdLast4 && !form.cashCitizenId ? (
                    <div className="cash-id-saved">
                      <strong>
                        {maskCitizenId(`000000000${form.cashCitizenIdLast4}`)}
                      </strong>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() =>
                          setForm({ ...form, cashCitizenIdLast4: "" })
                        }
                      >
                        เปลี่ยนเลขบัตร
                      </button>
                    </div>
                  ) : (
                    <>
                      <input
                        required={!form.cashCitizenIdLast4}
                        type="password"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={13}
                        pattern="[0-9]{13}"
                        value={form.cashCitizenId}
                        onChange={(event) =>
                          update(
                            "cashCitizenId",
                            event.target.value.replace(/\D/g, "").slice(0, 13),
                          )
                        }
                        placeholder="กรอกเลข 13 หลัก"
                      />
                      {form.cashCitizenId && (
                        <small className="date-hint">
                          จะแสดงเป็น {maskCitizenId(form.cashCitizenId)}
                        </small>
                      )}
                    </>
                  )}
                  <small className="date-hint">
                    ระบบบันทึกเฉพาะเลขท้าย 4 หลัก
                  </small>
                </label>
                <label className="payment-confirm full-field">
                  <input
                    required
                    type="checkbox"
                    checked={form.cashHasSignedReceipt}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        cashHasSignedReceipt: event.target.checked,
                      })
                    }
                  />
                  <span>
                    มีลายเซ็นรับเงิน <i>*</i>
                  </span>
                </label>
              </>
            )}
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
                {`เพดานใช้จ่าย 40% ของบทบาท${requesterRole} คงเหลือ ฿${money(roleBudgetRemaining)} · หมวดนี้คงเหลือ ฿${money(categoryRemaining)}`}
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
            ฿{money(form.isOtherCategory ? otherCategoryRemaining : categoryRemaining)}
          </strong>
          <span className="available-caption">
            {form.isOtherCategory
              ? `วงเงินคงเหลือรวมของแผนก ${department}`
              : selectedCategory
              ? `${form.isOtherCategory ? "วงเงินต้นทาง" : "คงเหลือในหมวด"} ${selectedCategory.name} จาก ฿${money(selectedCategory.amount)}`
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
  onEditRequest,
  onCancelRequest,
  canEditRequest,
  canCancelRequest,
  title,
  description,
}: {
  requests: BudgetRequest[];
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  onOpen: (request: BudgetRequest) => void;
  onEditRequest?: (request: BudgetRequest) => void;
  onCancelRequest?: (request: BudgetRequest) => void;
  canEditRequest?: (request: BudgetRequest) => boolean;
  canCancelRequest?: (request: BudgetRequest) => boolean;
  title: string;
  description: string;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const positiveRequests = requests.filter(hasPositiveRequestAmount);
  const totalPages = Math.max(
    1,
    Math.ceil(positiveRequests.length / REQUESTS_PER_PAGE),
  );
  const visibleRequests = positiveRequests.slice(
    (currentPage - 1) * REQUESTS_PER_PAGE,
    currentPage * REQUESTS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [requests.length, statusFilter]);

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
      <RequestTable
        requests={visibleRequests}
        onOpen={onOpen}
        showApprovalHistory
        onEditRequest={onEditRequest}
        onCancelRequest={onCancelRequest}
        canEditRequest={canEditRequest}
        canCancelRequest={canCancelRequest}
      />
      <TableFooter
        count={positiveRequests.length}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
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
            <option>ขอแก้ไข</option>
            <option>อนุมัติแล้ว</option>
            <option>ไม่อนุมัติ</option>
            <option>กำลังดำเนินการ</option>
            <option>ยกเลิกแล้ว</option>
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
  showApprovalHistory = false,
  onEditRequest,
  onCancelRequest,
  canEditRequest,
  canCancelRequest,
}: {
  requests: BudgetRequest[];
  onOpen: (request: BudgetRequest) => void;
  compact?: boolean;
  showApprovalHistory?: boolean;
  onEditRequest?: (request: BudgetRequest) => void;
  onCancelRequest?: (request: BudgetRequest) => void;
  canEditRequest?: (request: BudgetRequest) => boolean;
  canCancelRequest?: (request: BudgetRequest) => boolean;
}) {
  const showRequestActions = Boolean(onEditRequest || onCancelRequest);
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
              {showRequestActions ? (
                "ดำเนินการ"
              ) : (
                <span className="sr-only">รายละเอียด</span>
              )}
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
                <small
                  className="payment-summary"
                  title={getPaymentSummary(request)}
                >
                  {getPaymentSummary(request)}
                </small>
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
                {showApprovalHistory && request.approvalHistory?.length ? (
                  <small className="table-subtext">
                    ล่าสุด: {request.approvalHistory.at(-1)?.reviewerName} ·{" "}
                    {request.approvalHistory.at(-1)?.decidedAt}
                  </small>
                ) : null}
              </td>
              <td>
                {showRequestActions ? (
                  <div className="request-row-actions">
                    <button
                      className="request-row-button"
                      aria-label={`ดูรายละเอียด ${request.id}`}
                      onClick={() => onOpen(request)}
                    >
                      <Eye size={14} />
                      ดู
                    </button>
                    {onEditRequest && canEditRequest?.(request) && (
                      <button
                        className="request-row-button is-edit"
                        aria-label={`แก้ไขคำขอ ${request.id}`}
                        onClick={() => onEditRequest(request)}
                      >
                        <Pencil size={14} />
                        แก้ไข
                      </button>
                    )}
                    {onCancelRequest && canCancelRequest?.(request) && (
                      <button
                        className="request-row-button is-cancel"
                        aria-label={`ยกเลิกคำขอ ${request.id}`}
                        onClick={() => onCancelRequest(request)}
                      >
                        <X size={14} />
                        ยกเลิก
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    className="row-action"
                    aria-label={`ดูรายละเอียด ${request.id}`}
                    onClick={() => onOpen(request)}
                  >
                    <Eye size={16} />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const REQUESTS_PER_PAGE = 10;

function TableFooter({
  count,
  currentPage,
  totalPages,
  onPageChange,
}: {
  count: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="table-footer">
      <span>
        แสดง <strong>{count}</strong> รายการ
      </span>
      <div className="pagination">
        <button
          type="button"
          disabled={currentPage === 1}
          aria-label="หน้าก่อนหน้า"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        >
          <ChevronRight className="rotate-left" size={16} />
        </button>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
          (page) => (
            <button
              type="button"
              key={page}
              className={page === currentPage ? "current-page" : ""}
              aria-current={page === currentPage ? "page" : undefined}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={currentPage === totalPages}
          aria-label="หน้าถัดไป"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        >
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
  const committeeRoutedRequests =
    role === "คณะกรรมการบริหาร"
      ? requests
          .filter(
            (request) =>
              request.approvalStage === "คณะกรรมการบริหาร" ||
              request.approvalHistory?.some(
                (entry) => entry.reviewerRole === "คณะกรรมการบริหาร",
              ),
          )
          .sort((left, right) =>
            right.id.localeCompare(left.id, undefined, { numeric: true }),
          )
      : [];
  const displayedRequests =
    role === "คณะกรรมการบริหาร" ? committeeRoutedRequests : pending;
  const stageDescription =
    role === "หัวหน้าแผนก"
      ? "คำขอจากแผนกของคุณ"
      : role === "ผู้บริหาร"
        ? "คำขอที่ผ่านการตรวจสอบจากหัวหน้าแผนก"
        : role === "คณะกรรมการบริหาร"
          ? "คำขอที่เสนอเพื่อพิจารณาในระดับคณะกรรมการ"
          : role === "ฝ่ายการเงิน"
              ? "คำขอที่ผ่านขั้นก่อนหน้าและรอฝ่ายการเงินพิจารณา"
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
            <h2>
              {role === "คณะกรรมการบริหาร"
                ? "รายการคำขอที่ถึงคณะกรรมการ"
                : "รายการคำขอที่รอพิจารณา"}
            </h2>
            <p>{stageDescription} · เรียงตามวันที่ส่งคำขอล่าสุด</p>
          </div>
        </div>
        {displayedRequests.length ? (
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
                  {role !== "แอดมิน" && <th>ดำเนินการ</th>}
                </tr>
              </thead>
              <tbody>
                {displayedRequests.map((request) => {
                  const canReview =
                    pending.some((item) => item.id === request.id) &&
                    request.status === "รออนุมัติ" &&
                    request.approvalStage === role;
                  return (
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
                      <small
                        className="payment-summary"
                        title={getPaymentSummary(request)}
                      >
                        {getPaymentSummary(request)}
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
                    {role !== "แอดมิน" && (
                      <td>
                        {canReview && (
                          <button
                            className="button button-primary button-small"
                            onClick={() => onReview(request)}
                          >
                            พิจารณา
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            text={
              role === "คณะกรรมการบริหาร"
                ? "ยังไม่มีคำขอที่ถึงคณะกรรมการ"
                : "ไม่มีคำขอที่รอพิจารณา"
            }
          />
        )}
      </section>
    </>
  );
}

function FiscalYearSettings({
  fiscalYears,
  onSave,
  onReopen,
  selectedFiscalYearId,
  onSelectFiscalYear,
  projects,
  requests,
  closingRecords,
  currentUserName,
  canClose,
  onCloseFiscalYear,
}: {
  fiscalYears: FiscalYear[];
  onSave: (fiscalYear: FiscalYear) => void;
  onReopen: (fiscalYearId: string) => void;
  selectedFiscalYearId: string;
  onSelectFiscalYear: (id: string) => void;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  closingRecords: BudgetClosingRecord[];
  currentUserName: string;
  canClose: boolean;
  onCloseFiscalYear: (
    fiscalYearId: string,
    records: BudgetClosingRecord[],
  ) => void;
}) {
  const [activeSection, setActiveSection] = useState<"settings" | "closing">(
    "settings",
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setStartDate("");
    setEndDate("");
    setError("");
  };

  const editFiscalYear = (fiscalYear: FiscalYear) => {
    if (fiscalYear.status === "ปิดแล้ว") return;
    setEditingId(fiscalYear.id);
    setName(fiscalYear.name);
    setStartDate(fiscalYear.startDate);
    setEndDate(fiscalYear.endDate);
    setError("");
  };

  const saveFiscalYear = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedStart = new Date(`${startDate}T00:00:00`);
    const parsedEnd = new Date(`${endDate}T00:00:00`);
    if (
      !name.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
      Number.isNaN(parsedStart.getTime()) ||
      Number.isNaN(parsedEnd.getTime()) ||
      formatLocalDateInputValue(parsedStart) !== startDate ||
      formatLocalDateInputValue(parsedEnd) !== endDate
    ) {
      setError("กรุณาระบุชื่อและวันที่เริ่มต้น/สิ้นสุดให้ถูกต้อง");
      return;
    }
    if (endDate <= startDate) {
      setError("วันสิ้นสุดต้องอยู่หลังวันเริ่มต้น");
      return;
    }
    const overlaps = fiscalYears.some(
      (year) =>
        year.id !== editingId &&
        startDate <= year.endDate &&
        endDate >= year.startDate,
    );
    if (overlaps) {
      setError("ช่วงวันที่นี้ซ้อนทับกับรอบปีงบประมาณอื่น");
      return;
    }

    onSave({
      id: editingId ?? `fiscal-year-${Date.now()}`,
      name: name.trim(),
      startDate,
      endDate,
      status: "เปิด",
    });
    resetForm();
  };

  const formatFiscalDate = (date: string) =>
    new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(
      new Date(`${date}T00:00:00`),
    );

  return (
    <>
      {canClose && (
        <div
          className="fiscal-settings-tabs"
          role="tablist"
          aria-label="จัดการรอบปีงบประมาณ"
        >
          <button
            className={activeSection === "settings" ? "active" : ""}
            type="button"
            role="tab"
            aria-selected={activeSection === "settings"}
            onClick={() => setActiveSection("settings")}
          >
            ตั้งค่ารอบปีงบประมาณ
          </button>
          <button
            className={activeSection === "closing" ? "active" : ""}
            type="button"
            role="tab"
            aria-selected={activeSection === "closing"}
            onClick={() => setActiveSection("closing")}
          >
            ปิดงบประมาณ
          </button>
        </div>
      )}
      {!canClose || activeSection === "settings" ? (
      <>
      <form
        className="panel data-panel project-create-form"
        onSubmit={saveFiscalYear}
      >
        <div className="panel-heading">
          <div>
            <h2>{editingId ? "แก้ไขรอบปีงบประมาณ" : "เพิ่มรอบปีงบประมาณ"}</h2>
            <p>กำหนดช่วงวันที่ได้อย่างอิสระ และไม่ให้ซ้อนกับรอบอื่น</p>
          </div>
        </div>
        <div className="fiscal-year-form-grid">
          <label className="field">
            <span>ชื่อรอบปีงบประมาณ <i>*</i></span>
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="เช่น ปีงบ 2570"
            />
          </label>
          <label className="field">
            <span>วันเริ่มต้น <i>*</i></span>
            <input
              required
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>
          <label className="field">
            <span>วันสิ้นสุด <i>*</i></span>
            <input
              required
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
          <label className="field">
            <span>สถานะ</span>
            <input value="เปิด" readOnly />
          </label>
        </div>
        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          {editingId && (
            <button
              className="button button-outline"
              type="button"
              onClick={resetForm}
            >
              ยกเลิกการแก้ไข
            </button>
          )}
          <button className="button button-primary" type="submit">
            <Check size={16} />
            {editingId ? "บันทึกการแก้ไข" : "เพิ่มรอบปีงบประมาณ"}
          </button>
        </div>
      </form>
      <section className="panel data-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>รายการรอบปีงบประมาณ</h2>
            <p>{fiscalYears.length} รอบปีงบประมาณ</p>
          </div>
        </div>
        {fiscalYears.length ? (
          <div className="table-scroll">
            <table className="request-table">
              <thead>
                <tr>
                  <th>ชื่อรอบปี</th>
                  <th>วันเริ่มต้น</th>
                  <th>วันสิ้นสุด</th>
                  <th>สถานะ</th>
                  <th>การจัดการ</th>
                </tr>
              </thead>
              <tbody>
                {fiscalYears.map((year) => (
                  <tr key={year.id}>
                    <td>{year.name}</td>
                    <td>{formatFiscalDate(year.startDate)}</td>
                    <td>{formatFiscalDate(year.endDate)}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          year.status === "เปิด" ? "is-approved" : "is-pending"
                        }`}
                      >
                        {year.status}
                      </span>
                    </td>
                    <td>
                      <div className="fiscal-year-actions">
                        <button
                          className="button button-outline button-small"
                          type="button"
                          disabled={year.status === "ปิดแล้ว"}
                          onClick={() => editFiscalYear(year)}
                        >
                          <Pencil size={14} />{" "}
                          {year.status === "ปิดแล้ว"
                            ? "อ่านอย่างเดียว"
                            : "แก้ไข"}
                        </button>
                        {year.status === "ปิดแล้ว" && (
                          <button
                            className="button button-primary button-small"
                            type="button"
                            onClick={() => onReopen(year.id)}
                          >
                            เปิดรอบปีอีกครั้ง
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState text="ยังไม่มีรอบปีงบประมาณ" />
        )}
      </section>
      </>
      ) : (
        <BudgetClosingPage
          fiscalYears={fiscalYears}
          selectedFiscalYearId={selectedFiscalYearId}
          onSelectFiscalYear={onSelectFiscalYear}
          projects={projects}
          requests={requests}
          closingRecords={closingRecords}
          currentUserName={currentUserName}
          onCloseFiscalYear={onCloseFiscalYear}
        />
      )}
    </>
  );
}

function BudgetReport({
  fiscalYears,
  selectedFiscalYearId,
  onSelectFiscalYear,
  projects,
  requests,
  closingRecords,
  onExportCsv,
  onPrint,
}: {
  fiscalYears: FiscalYear[];
  selectedFiscalYearId: string;
  onSelectFiscalYear: (id: string) => void;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  closingRecords: BudgetClosingRecord[];
  onExportCsv: (rows: string[][], filename: string) => void;
  onPrint: () => void;
}) {
  const [department, setDepartment] = useState("ทั้งหมด");
  const fiscalYear =
    fiscalYears.find((year) => year.id === selectedFiscalYearId) ??
    fiscalYears[0] ??
    defaultFiscalYear;
  const departmentOptions = Array.from(
    new Set(
      projects
        .filter((project) => project.fiscalYearId === fiscalYear.id)
        .map((project) => project.department),
    ),
  ).sort();
  const selectedDepartment =
    department === "ทั้งหมด" || departmentOptions.includes(department)
      ? department
      : "ทั้งหมด";
  const yearProjects = projects.filter(
    (project) =>
      project.fiscalYearId === fiscalYear.id &&
      (selectedDepartment === "ทั้งหมด" ||
        project.department === selectedDepartment),
  );
  const yearRequests = getRequestsInFiscalYear(requests, fiscalYear);
  const yearClosingRecords = closingRecords.filter((record) => {
    const project = projects.find((item) => item.id === record.projectId);
    return (
      record.fiscalYearId === fiscalYear.id &&
      (selectedDepartment === "ทั้งหมด" ||
        project?.department === selectedDepartment)
    );
  });
  const reportProjects = yearProjects.map((project) => {
    const categories = project.categories.map((category) => ({
      category,
      ...getBudgetReportCategoryTotals(project, category, yearRequests),
    }));
    const totals = categories.reduce(
      (total, row) => ({
        budget: total.budget + row.budget,
        actual: total.actual + row.actual,
        reserved: total.reserved + row.reserved,
        remaining: total.remaining + row.remaining,
      }),
      { budget: 0, actual: 0, reserved: 0, remaining: 0 },
    );
    return { project, categories, totals };
  });
  const totals = reportProjects.reduce(
    (total, row) => ({
      budget: total.budget + row.totals.budget,
      actual: total.actual + row.totals.actual,
      reserved: total.reserved + row.totals.reserved,
      remaining: total.remaining + row.totals.remaining,
    }),
    { budget: 0, actual: 0, reserved: 0, remaining: 0 },
  );
  const getUtilization = (budget: number, actual: number, reserved: number) =>
    budget > 0
      ? Math.round(((actual + reserved) / budget) * 100)
      : actual + reserved > 0
        ? Number.POSITIVE_INFINITY
        : 0;
  const formatUtilization = (value: number) =>
    Number.isFinite(value) ? `${value}%` : "เกินงบ";
  const remainingClass = (value: number) =>
    value < 0
      ? "budget-report-over"
      : value === 0
        ? "budget-report-zero"
        : "";
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(
      new Date(`${value}T00:00:00`),
    );
  const csvRows = [
    [
      "ปีงบประมาณ",
      "โครงการ",
      "แผนก",
      "หมวดค่าใช้จ่าย",
      "งบที่ตั้งไว้",
      "ใช้จริง",
      "สำรอง",
      "คงเหลือ",
      "% ใช้รวม",
      "วิธีจัดการยอดเหลือ",
      "หมายเหตุ",
      "ผู้บันทึก",
      "วันที่บันทึก",
    ],
    ...reportProjects.flatMap(({ project, categories, totals: projectTotals }) => [
      ...categories.map(({ category, budget, actual, reserved, remaining }) => [
        fiscalYear.name,
        project.name,
        project.department,
        category.name,
        String(budget),
        String(actual),
        String(reserved),
        String(remaining),
        formatUtilization(getUtilization(budget, actual, reserved)),
        "",
        "",
        "",
        "",
      ]),
      [
        fiscalYear.name,
        project.name,
        project.department,
        "รวมโครงการ",
        String(projectTotals.budget),
        String(projectTotals.actual),
        String(projectTotals.reserved),
        String(projectTotals.remaining),
        formatUtilization(
          getUtilization(
            projectTotals.budget,
            projectTotals.actual,
            projectTotals.reserved,
          ),
        ),
        "",
        "",
        "",
        "",
      ],
    ]),
    [
      fiscalYear.name,
      "รวมทั้งปีงบ",
      selectedDepartment,
      "",
      String(totals.budget),
      String(totals.actual),
      String(totals.reserved),
      String(totals.remaining),
      formatUtilization(
        getUtilization(totals.budget, totals.actual, totals.reserved),
      ),
      "",
      "",
      "",
      "",
    ],
    ...yearClosingRecords.map((record) => [
      fiscalYear.name,
      record.projectName,
      projects.find((project) => project.id === record.projectId)?.department ??
        "",
      "จัดการยอดเหลือ",
      "",
      "",
      "",
      String(record.remainingAmount),
      "",
      record.disposition,
      record.note,
      record.recordedBy,
      record.recordedAt,
    ]),
  ];
  const filename = `budget-report-${fiscalYear.name.replaceAll(" ", "-")}.csv`;

  return (
    <>
      <div className="budget-report-print-heading">
        <h1>รายงานงบประมาณ · {fiscalYear.name}</h1>
        <p>
          {formatDate(fiscalYear.startDate)} – {formatDate(fiscalYear.endDate)}
          {selectedDepartment !== "ทั้งหมด" ? ` · ${selectedDepartment}` : ""}
        </p>
      </div>
      <section className="panel budget-report-controls no-print">
        <label className="field">
          <span>ปีงบประมาณ</span>
          <select
            value={fiscalYear.id}
            onChange={(event) => onSelectFiscalYear(event.target.value)}
          >
            {fiscalYears.map((year) => (
              <option key={year.id} value={year.id}>
                {year.name} · {year.status}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>แผนก</span>
          <select
            value={selectedDepartment}
            onChange={(event) => setDepartment(event.target.value)}
          >
            <option>ทั้งหมด</option>
            {departmentOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <div className="budget-report-actions">
          <button
            className="button button-outline"
            type="button"
            onClick={() => onExportCsv(csvRows, filename)}
          >
            <Download size={16} />
            ส่งออก CSV
          </button>
          <button
            className="button button-primary"
            type="button"
            onClick={onPrint}
          >
            <Printer size={16} />
            พิมพ์/บันทึก PDF
          </button>
        </div>
      </section>
      <section className="budget-report-summary">
        <article className="panel">
          <span>งบรวมทั้งปี</span>
          <strong>฿{money(totals.budget)}</strong>
          <small>{reportProjects.length} โครงการ</small>
        </article>
        <article className="panel">
          <span>ใช้จริง</span>
          <strong>฿{money(totals.actual)}</strong>
          <small>{fiscalYear.name}</small>
        </article>
        <article className="panel">
          <span>สำรอง</span>
          <strong>฿{money(totals.reserved)}</strong>
          <small>รออนุมัติ/รอจ่าย</small>
        </article>
        <article className="panel">
          <span>คงเหลือ</span>
          <strong className={remainingClass(totals.remaining)}>
            ฿{money(totals.remaining)}
          </strong>
          <small>หลังหักยอดใช้จริงและสำรอง</small>
        </article>
      </section>
      <section className="panel data-panel budget-report-table-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>{fiscalYear.name} · รายงานงบประมาณ</h2>
            <p>
              {formatDate(fiscalYear.startDate)} – {formatDate(fiscalYear.endDate)}
              {selectedDepartment !== "ทั้งหมด" ? ` · ${selectedDepartment}` : ""}
              {" · % ใช้รวมยอดใช้จริงและสำรอง"}
            </p>
          </div>
        </div>
        {reportProjects.length ? (
          <div className="table-scroll">
            <table className="request-table budget-report-table">
              <thead>
                <tr>
                  <th>โครงการ / หมวดค่าใช้จ่าย</th>
                  <th>แผนก</th>
                  <th>งบที่ตั้งไว้</th>
                  <th>ใช้จริง</th>
                  <th>สำรอง</th>
                  <th>คงเหลือ</th>
                  <th>% ที่ใช้</th>
                </tr>
              </thead>
              {reportProjects.map(({ project, categories, totals: projectTotals }) => (
                <tbody key={project.id}>
                  <tr className="budget-report-project-heading">
                    <th colSpan={7}>
                      {project.name} <span>· {project.department}</span>
                    </th>
                  </tr>
                  {categories.map(
                    ({ category, budget, actual, reserved, remaining }) => (
                      <tr key={category.id}>
                        <td>{category.name}</td>
                        <td>{project.department}</td>
                        <td className="amount-cell">฿{money(budget)}</td>
                        <td>฿{money(actual)}</td>
                        <td>฿{money(reserved)}</td>
                        <td className={remainingClass(remaining)}>
                          ฿{money(remaining)}
                        </td>
                        <td>
                          {formatUtilization(
                            getUtilization(budget, actual, reserved),
                          )}
                        </td>
                      </tr>
                    ),
                  )}
                  <tr className="budget-report-project-total">
                    <td>รวมโครงการ</td>
                    <td>{project.department}</td>
                    <td>฿{money(projectTotals.budget)}</td>
                    <td>฿{money(projectTotals.actual)}</td>
                    <td>฿{money(projectTotals.reserved)}</td>
                    <td className={remainingClass(projectTotals.remaining)}>
                      ฿{money(projectTotals.remaining)}
                    </td>
                    <td>
                      {formatUtilization(
                        getUtilization(
                          projectTotals.budget,
                          projectTotals.actual,
                          projectTotals.reserved,
                        ),
                      )}
                    </td>
                  </tr>
                </tbody>
              ))}
              <tfoot>
                <tr className="budget-report-grand-total">
                  <td>รวมทั้งปีงบ · {fiscalYear.name}</td>
                  <td>{reportProjects.length} โครงการ</td>
                  <td>฿{money(totals.budget)}</td>
                  <td>฿{money(totals.actual)}</td>
                  <td>฿{money(totals.reserved)}</td>
                  <td className={remainingClass(totals.remaining)}>
                    ฿{money(totals.remaining)}
                  </td>
                  <td>
                    {formatUtilization(
                      getUtilization(
                        totals.budget,
                        totals.actual,
                        totals.reserved,
                      ),
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <EmptyState text="ไม่พบโครงการในปีงบประมาณและแผนกที่เลือก" />
        )}
      </section>
      <section className="panel data-panel budget-closing-summary-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>สรุปการจัดการยอดคงเหลือ</h2>
            <p>{fiscalYear.name}</p>
          </div>
        </div>
        {yearClosingRecords.length ? (
          <div className="table-scroll">
            <table className="request-table">
              <thead>
                <tr>
                  <th>โครงการ</th>
                  <th>ยอดเหลือ ณ วันปิดงบ</th>
                  <th>การจัดการ</th>
                  <th>หมายเหตุ</th>
                  <th>ผู้บันทึก</th>
                  <th>วันที่บันทึก</th>
                </tr>
              </thead>
              <tbody>
                {yearClosingRecords.map((record) => (
                  <tr key={record.projectId}>
                    <td>{record.projectName}</td>
                    <td className="amount-cell">
                      ฿{money(record.remainingAmount)}
                    </td>
                    <td>{record.disposition}</td>
                    <td>{record.note || "—"}</td>
                    <td>{record.recordedBy}</td>
                    <td>{formatDate(record.recordedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState text="ยังไม่มีบันทึกการจัดการยอดคงเหลือสำหรับปีงบนี้" />
        )}
      </section>
    </>
  );
}

function BudgetClosingPage({
  fiscalYears,
  selectedFiscalYearId,
  onSelectFiscalYear,
  projects,
  requests,
  closingRecords,
  currentUserName,
  onCloseFiscalYear,
}: {
  fiscalYears: FiscalYear[];
  selectedFiscalYearId: string;
  onSelectFiscalYear: (id: string) => void;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  closingRecords: BudgetClosingRecord[];
  currentUserName: string;
  onCloseFiscalYear: (
    fiscalYearId: string,
    records: BudgetClosingRecord[],
  ) => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, BudgetClosingDraft>>({});
  const [error, setError] = useState("");
  const fiscalYear =
    fiscalYears.find((year) => year.id === selectedFiscalYearId) ??
    fiscalYears[0] ??
    defaultFiscalYear;
  const requestsInYear = getRequestsInFiscalYear(requests, fiscalYear);
  const [today] = useState(() => formatLocalDateInputValue(new Date()));
  const projectRows = projects
    .filter((project) => project.fiscalYearId === fiscalYear.id)
    .map((project) => {
      const categoryTotals = project.categories.map((category) =>
        getBudgetReportCategoryTotals(project, category, requestsInYear),
      );
      const totals = categoryTotals.reduce(
        (current, row) => ({
          budget: current.budget + row.budget,
          actual: current.actual + row.actual,
          reserved: current.reserved + row.reserved,
          remaining: current.remaining + row.remaining,
        }),
        { budget: 0, actual: 0, reserved: 0, remaining: 0 },
      );
      return { project, totals };
    });
  const rowsRequiringManagement = projectRows.filter(
    (row) => row.totals.remaining > 0,
  );
  const getDraft = (
    projectId: string,
    savedRecord?: BudgetClosingRecord,
  ): BudgetClosingDraft =>
    drafts[projectId] ?? {
      disposition: savedRecord?.disposition ?? "คืนเข้าคลัง",
      note: savedRecord?.note ?? "",
      recordedBy: savedRecord?.recordedBy ?? currentUserName,
      recordedAt: savedRecord?.recordedAt ?? today,
    };
  const canConfirm =
    fiscalYear.status === "เปิด" &&
    rowsRequiringManagement.every(({ project }) => {
      const savedRecord = closingRecords.find(
        (record) =>
          record.fiscalYearId === fiscalYear.id &&
          record.projectId === project.id,
      );
      const draft = getDraft(project.id, savedRecord);
      return (
        Boolean(draft.disposition) &&
        Boolean(draft.recordedBy.trim()) &&
        Boolean(draft.recordedAt) &&
        (draft.disposition !== "อื่น ๆ" || Boolean(draft.note.trim()))
      );
    });

  const confirmClosing = () => {
    if (!canConfirm) {
      setError("กรุณาเลือกวิธีจัดการยอดและกรอกข้อมูลที่จำเป็นให้ครบทุกโครงการ");
      return;
    }
    const records = rowsRequiringManagement.map(({ project, totals }) => {
      const savedRecord = closingRecords.find(
        (record) =>
          record.fiscalYearId === fiscalYear.id &&
          record.projectId === project.id,
      );
      const draft = getDraft(project.id, savedRecord);
      return {
        fiscalYearId: fiscalYear.id,
        projectId: project.id,
        projectName: project.name,
        remainingAmount: totals.remaining,
        ...draft,
      };
    });
    setError("");
    onCloseFiscalYear(fiscalYear.id, records);
  };

  return (
    <>
      <section className="panel budget-closing-controls no-print">
        <label className="field">
          <span>ปีงบประมาณที่จะปิด</span>
          <select
            value={fiscalYear.id}
            onChange={(event) => {
              setError("");
              onSelectFiscalYear(event.target.value);
            }}
          >
            {fiscalYears.map((year) => (
              <option key={year.id} value={year.id}>
                {year.name} · {year.status}
              </option>
            ))}
          </select>
        </label>
        <div>
          <strong>{fiscalYear.name}</strong>
          <span>
            {fiscalYear.status === "ปิดแล้ว"
              ? "ปิดแล้ว · ข้อมูลอ่านอย่างเดียว"
              : "เลือกวิธีจัดการยอดคงเหลือก่อนยืนยัน"}
          </span>
        </div>
      </section>
      <section className="panel data-panel budget-closing-table-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>สรุปยอดรายโครงการ</h2>
            <p>
              ยอดคงเหลือคำนวณหลังหักยอดใช้จริงและยอดสำรอง
              {fiscalYear.status === "ปิดแล้ว" ? " · ปิดงบแล้ว" : ""}
            </p>
          </div>
        </div>
        {projectRows.length ? (
          <div className="table-scroll">
            <table className="request-table budget-closing-table">
              <thead>
                <tr>
                  <th>โครงการ</th>
                  <th>งบที่ตั้ง</th>
                  <th>ใช้จริง</th>
                  <th>สำรอง</th>
                  <th>ยอดคงเหลือ</th>
                  <th>การจัดการยอดเหลือ</th>
                  <th>หมายเหตุ</th>
                  <th>ผู้บันทึก</th>
                  <th>วันที่บันทึก</th>
                </tr>
              </thead>
              <tbody>
                {projectRows.map(({ project, totals }) => {
                  const savedRecord = closingRecords.find(
                    (record) =>
                      record.fiscalYearId === fiscalYear.id &&
                      record.projectId === project.id,
                  );
                  const draft = getDraft(project.id, savedRecord);
                  const needsManagement = totals.remaining > 0;
                  return (
                    <tr key={project.id}>
                      <td>
                        <strong className="budget-closing-project-name">
                          {project.name}
                        </strong>
                        <small className="table-subtext">
                          {project.department}
                        </small>
                      </td>
                      <td className="amount-cell">฿{money(totals.budget)}</td>
                      <td>฿{money(totals.actual)}</td>
                      <td>฿{money(totals.reserved)}</td>
                      <td
                        className={
                          totals.remaining < 0
                            ? "budget-report-over"
                            : totals.remaining === 0
                              ? "budget-report-zero"
                              : "amount-cell"
                        }
                      >
                        ฿{money(totals.remaining)}
                      </td>
                      <td>
                        {needsManagement && fiscalYear.status === "เปิด" ? (
                          <label className="field budget-closing-field">
                            <span className="sr-only">การจัดการยอดเหลือ</span>
                            <select
                              value={draft.disposition}
                              onChange={(event) => {
                                setError("");
                                setDrafts((current) => ({
                                  ...current,
                                  [project.id]: {
                                    ...draft,
                                    disposition: event.target.value as BudgetClosingDisposition,
                                  },
                                }));
                              }}
                            >
                              <option>คืนเข้าคลัง</option>
                              <option>ยกไปปีถัดไป</option>
                              <option>อื่น ๆ</option>
                            </select>
                          </label>
                        ) : (
                          savedRecord?.disposition ?? "—"
                        )}
                      </td>
                      <td>
                        {needsManagement && fiscalYear.status === "เปิด" ? (
                          <label className="field budget-closing-field">
                            <span className="sr-only">หมายเหตุ</span>
                            <input
                              value={draft.note}
                              required={draft.disposition === "อื่น ๆ"}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [project.id]: {
                                    ...draft,
                                    note: event.target.value,
                                  },
                                }))
                              }
                              placeholder={
                                draft.disposition === "อื่น ๆ"
                                  ? "กรอกหมายเหตุ (จำเป็น)"
                                  : "หมายเหตุ (ถ้ามี)"
                              }
                            />
                          </label>
                        ) : (
                          savedRecord?.note || "—"
                        )}
                      </td>
                      <td>
                        {needsManagement && fiscalYear.status === "เปิด" ? (
                          <label className="field budget-closing-field">
                            <span className="sr-only">ผู้บันทึก</span>
                            <input
                              required
                              value={draft.recordedBy}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [project.id]: {
                                    ...draft,
                                    recordedBy: event.target.value,
                                  },
                                }))
                              }
                            />
                          </label>
                        ) : (
                          savedRecord?.recordedBy ?? "—"
                        )}
                      </td>
                      <td>
                        {needsManagement && fiscalYear.status === "เปิด" ? (
                          <label className="field budget-closing-field">
                            <span className="sr-only">วันที่บันทึก</span>
                            <input
                              required
                              type="date"
                              value={draft.recordedAt}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [project.id]: {
                                    ...draft,
                                    recordedAt: event.target.value,
                                  },
                                }))
                              }
                            />
                          </label>
                        ) : (
                          savedRecord?.recordedAt ?? "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                {(() => {
                  const total = projectRows.reduce(
                    (current, row) => ({
                      budget: current.budget + row.totals.budget,
                      actual: current.actual + row.totals.actual,
                      reserved: current.reserved + row.totals.reserved,
                      remaining: current.remaining + row.totals.remaining,
                    }),
                    { budget: 0, actual: 0, reserved: 0, remaining: 0 },
                  );
                  return (
                    <tr className="budget-report-grand-total">
                      <td>รวมทั้งปี · {projectRows.length} โครงการ</td>
                      <td>฿{money(total.budget)}</td>
                      <td>฿{money(total.actual)}</td>
                      <td>฿{money(total.reserved)}</td>
                      <td className={total.remaining < 0
                        ? "budget-report-over"
                        : total.remaining === 0
                          ? "budget-report-zero"
                          : ""}
                      >
                        ฿{money(total.remaining)}
                      </td>
                      <td colSpan={4} />
                    </tr>
                  );
                })()}
              </tfoot>
            </table>
          </div>
        ) : (
          <EmptyState text="ยังไม่มีโครงการในปีงบประมาณที่เลือก" />
        )}
      </section>
      {error && (
        <p className="settings-error" role="alert">
          {error}
        </p>
      )}
      {fiscalYear.status === "เปิด" && (
        <div className="budget-closing-confirm no-print">
          <p>
            ยอดเหลือจะไม่ถูกยกไปปีถัดไปโดยอัตโนมัติ
            กรุณาเลือกวิธีจัดการแต่ละโครงการก่อนยืนยัน
          </p>
          <button
            className="button button-danger"
            type="button"
            disabled={!canConfirm}
            onClick={confirmClosing}
          >
            <LockKeyhole size={16} />
            ยืนยันปิดงบประมาณ
          </button>
        </div>
      )}
    </>
  );
}

function Budgets({
  department,
  projects,
  requests,
  fiscalYears,
  selectedFiscalYearId,
  canManage,
  onCreateProject,
}: {
  department: string;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  fiscalYears: FiscalYear[];
  selectedFiscalYearId: string;
  canManage: boolean;
  onCreateProject: (project: BudgetProject) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectFiscalYearId, setProjectFiscalYearId] =
    useState(selectedFiscalYearId);
  const [categoryDrafts, setCategoryDrafts] = useState([
    { name: budgetCategories[0], amount: "" },
  ]);
  const [error, setError] = useState("");
  const selectedFiscalYear = fiscalYears.find(
    (year) => year.id === selectedFiscalYearId,
  );

  const createProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const projectFiscalYear = fiscalYears.find(
      (year) => year.id === projectFiscalYearId,
    );
    if (!projectFiscalYear || projectFiscalYear.status === "ปิดแล้ว") {
      setError("ปีงบประมาณที่ปิดแล้วไม่สามารถสร้างหรือแก้ไขโครงการได้");
      return;
    }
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
      fiscalYearId: projectFiscalYearId,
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
            <p>
              {department === "ทุกหน่วยงาน"
                ? "วงเงินแสดงทุกหน่วยงาน โครงการ และหมวดค่าใช้จ่าย"
                : "วงเงินแสดงตามโครงการและหมวดค่าใช้จ่ายของแผนกนี้"}
            </p>
          </div>
          {canManage && selectedFiscalYear?.status !== "ปิดแล้ว" && (
            <button
              className="button button-primary"
              onClick={() => {
                setProjectFiscalYearId(selectedFiscalYearId);
                setCreating((value) => !value);
              }}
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
          <label className="field project-name-field">
            <span>รอบปีงบประมาณ <i>*</i></span>
            <select
              required
              value={projectFiscalYearId}
              onChange={(event) => setProjectFiscalYearId(event.target.value)}
            >
              {fiscalYears.map((year) => (
                <option
                  key={year.id}
                  value={year.id}
                  disabled={year.status === "ปิดแล้ว"}
                >
                  {year.name} · {year.status}
                </option>
              ))}
            </select>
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
  const [currentPage, setCurrentPage] = useState(1);
  const positiveRequests = requests.filter(hasPositiveRequestAmount);
  const totalPages = Math.max(
    1,
    Math.ceil(positiveRequests.length / REQUESTS_PER_PAGE),
  );
  const visibleRequests = positiveRequests.slice(
    (currentPage - 1) * REQUESTS_PER_PAGE,
    currentPage * REQUESTS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [requests.length, statusFilter]);

  return (
    <>
      <section className="panel data-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>ประวัติการพิจารณาคำขอ</h2>
            <p>รายการคำขอที่ดำเนินการแล้ว · แสดงอย่างน้อย 10 รายการตัวอย่าง</p>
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
        <RequestTable
          requests={visibleRequests}
          onOpen={onOpen}
          showApprovalHistory
        />
        <TableFooter
          count={positiveRequests.length}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </section>
    </>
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
  roleRequestLimits,
  onSaveApprovalLimits,
  onSaveRoleRequestLimits,
}: {
  approvalLimits: ApprovalLimits;
  roleRequestLimits: RoleRequestLimits;
  onSaveApprovalLimits: (limits: ApprovalLimits) => void;
  onSaveRoleRequestLimits: (limits: RoleRequestLimits) => void;
}) {
  const [draftLimits, setDraftLimits] = useState(approvalLimits);
  const [draftRoleLimits, setDraftRoleLimits] =
    useState<RoleRequestLimits>(roleRequestLimits);
  const [error, setError] = useState("");
  const permissionPages: { id: Page; label: string }[] = [
    { id: "overview", label: "ภาพรวม" },
    { id: "create", label: "สร้างคำขอ" },
    { id: "mine", label: "คำขอของฉัน" },
    { id: "approvals", label: "งานฝ่ายการเงิน/พิจารณา" },
    { id: "budgets", label: "โครงการและงบประมาณ" },
    { id: "fiscal-settings", label: "ตั้งค่ารอบปีงบประมาณ" },
    { id: "budget-report", label: "รายงานงบประมาณ" },
    { id: "history", label: "ประวัติ" },
    { id: "settings", label: "ตั้งค่าระบบ" },
    { id: "users", label: "ผู้ใช้งานและภาพรวม" },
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

  const saveRoleRequestLimits = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (roles.some((role) => draftRoleLimits[role] <= 0)) {
      setError("กรุณากำหนดงบประมาณแยกตามบทบาทให้มากกว่า 0");
      return;
    }
    setError("");
    onSaveRoleRequestLimits(draftRoleLimits);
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
            <span>ขั้น 1: ไม่ต้องผ่านหัวหน้า (ตั้งแต่ 1 บาท ถึง บาท)</span>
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
              &lt; ฿{money(draftLimits.tier1Max)}: ฝ่ายการเงินตรวจสอบและทำจ่าย
            </span>
            <span>
              ฿{money(draftLimits.tier1Max)}–฿{money(draftLimits.tier2Max)}:
              หัวหน้าแผนก → ฝ่ายการเงินตรวจสอบและทำจ่าย
            </span>
            <span>
              ฿{money(draftLimits.tier2Max + 1)}–฿{money(draftLimits.tier3Max)}:
              หัวหน้าแผนก → ผอ.ฝ่าย → ฝ่ายการเงินตรวจสอบและทำจ่าย
            </span>
            <span>
              &gt; ฿{money(draftLimits.tier3Max)}: หัวหน้าแผนก → ผอ.ฝ่าย →
              กรรมการผู้จัดการ → ฝ่ายการเงินตรวจสอบและทำจ่าย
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
      <section className="panel data-panel approval-threshold-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>งบประมาณแยกตามบทบาท</h2>
            <p>กำหนดงบประมาณรวมที่แยกสำหรับผู้สร้างคำขอแต่ละบทบาท</p>
          </div>
        </div>
        <form className="approval-limit-form" onSubmit={saveRoleRequestLimits}>
          {roles.map((role) => (
            <label className="field" key={role}>
              <span>{role} (งบประมาณรวม บาท)</span>
              <input
                type="number"
                min="1"
                step="1"
                value={draftRoleLimits[role]}
                onChange={(event) =>
                  setDraftRoleLimits({
                    ...draftRoleLimits,
                    [role]: Number(event.target.value),
                  })
                }
              />
            </label>
          ))}
          {error && (
            <p className="settings-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-primary" type="submit">
            <Check size={16} />
            บันทึกงบประมาณตามบทบาท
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

function UserManagementPage({
  accounts,
  currentUser,
  requests,
  auditEvents,
  onNavigate,
  onOpenRequest,
  onAddUser,
  onUpdateUser,
  onSetUserActive,
  onResetPassword,
}: {
  accounts: UserAccount[];
  currentUser: SessionUser;
  requests: BudgetRequest[];
  auditEvents: UserAuditEvent[];
  onNavigate: (page: Page) => void;
  onOpenRequest: (request: BudgetRequest) => void;
  onAddUser: (account: UserAccount) => void;
  onUpdateUser: (account: UserAccount) => void;
  onSetUserActive: (account: UserAccount, active: boolean) => void;
  onResetPassword: (account: UserAccount) => void;
}) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ทั้งหมด");
  const [statusFilter, setStatusFilter] = useState("ทั้งหมด");
  const [departmentFilter, setDepartmentFilter] = useState("ทั้งหมด");
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [suspendTarget, setSuspendTarget] = useState<UserAccount | null>(null);
  const [draft, setDraft] = useState<UserForm>({
    username: "",
    displayName: "",
    email: "",
    department: "",
    role: roles[0],
  });
  const [formError, setFormError] = useState("");
  const departments = useMemo(
    () =>
      Array.from(
        new Set([
          ...accounts.map((account) => account.department),
          ...requests.map((request) => request.department),
        ]),
      )
        .filter(Boolean)
        .sort((left, right) => left.localeCompare(right, "th")),
    [accounts, requests],
  );
  const filteredAccounts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("th");
    return accounts.filter((account) => {
      const matchesQuery =
        !normalizedQuery ||
        account.displayName.toLocaleLowerCase("th").includes(normalizedQuery) ||
        account.username.toLocaleLowerCase("th").includes(normalizedQuery) ||
        account.email.toLocaleLowerCase("th").includes(normalizedQuery);
      return (
        matchesQuery &&
        (roleFilter === "ทั้งหมด" || account.role === roleFilter) &&
        (statusFilter === "ทั้งหมด" ||
          (statusFilter === "ใช้งาน" ? account.active : !account.active)) &&
        (departmentFilter === "ทั้งหมด" ||
          account.department === departmentFilter)
      );
    });
  }, [accounts, departmentFilter, query, roleFilter, statusFilter]);
  const recentRequests = useMemo(
    () =>
      [...requests]
        .sort(
          (left, right) =>
            parseBudgetDate(right.date) - parseBudgetDate(left.date) ||
            right.id.localeCompare(left.id, "th"),
        )
        .slice(0, 3),
    [requests],
  );
  const activityCount =
    auditEvents.length +
    requests.reduce(
      (total, request) =>
        total +
        (request.approvalHistory?.length ??
          createDemoApprovalHistory(request).length),
      0,
    );
  const activeAdminCount = accounts.filter(
    (account) => account.role === "แอดมิน" && account.active,
  ).length;
  const roleLocked =
    Boolean(editingUser) &&
    (editingUser?.username === currentUser.username ||
      (editingUser?.role === "แอดมิน" &&
        editingUser.active &&
        activeAdminCount <= 1));

  const openAddUser = () => {
    setEditingUser(null);
    setDraft({
      username: "",
      displayName: "",
      email: "",
      department: departments[0] ?? "",
      role: roles[0],
    });
    setFormError("");
    setUserModalOpen(true);
  };

  const openEditUser = (account: UserAccount) => {
    setEditingUser(account);
    setDraft({
      username: account.username,
      displayName: account.displayName,
      email: account.email,
      department: account.department,
      role: account.role,
    });
    setFormError("");
    setUserModalOpen(true);
  };

  const saveUser = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = draft.username.trim();
    const email = draft.email.trim();
    const duplicate = accounts.some(
      (account) =>
        account.id !== editingUser?.id &&
        (account.username.toLocaleLowerCase("th") ===
          username.toLocaleLowerCase("th") ||
          account.email.toLocaleLowerCase("th") === email.toLocaleLowerCase("th")),
    );
    if (duplicate) {
      setFormError("ชื่อผู้ใช้หรืออีเมลนี้มีบัญชีอยู่แล้ว");
      return;
    }
    const account: UserAccount = {
      ...draft,
      username,
      email,
      id: editingUser?.id ?? `user-${Date.now()}-${Math.random()}`,
      active: editingUser?.active ?? true,
      lastActive: editingUser?.lastActive,
    };
    if (editingUser) onUpdateUser(account);
    else onAddUser(account);
    setUserModalOpen(false);
  };

  const getRequestStatus = (request: BudgetRequest) => {
    if (request.status === "อนุมัติแล้ว") {
      return { label: "อนุมัติแล้ว", tone: "approved" };
    }
    if (request.status === "ไม่อนุมัติ") {
      return { label: "ไม่อนุมัติ", tone: "rejected" };
    }
    if (request.approvalStage === "หัวหน้าแผนก") {
      return { label: "รอหัวหน้าแผนก", tone: "department" };
    }
    if (request.approvalStage === "ผู้บริหาร") {
      return { label: "รอผู้บริหาร", tone: "management" };
    }
    if (request.approvalStage === "คณะกรรมการบริหาร") {
      return { label: "รอคณะกรรมการบริหาร", tone: "management" };
    }
    if (request.approvalStage === "ฝ่ายการเงิน") {
      return { label: "รอฝ่ายการเงิน", tone: "finance" };
    }
    return { label: request.status, tone: "department" };
  };

  const roleClass = (role: UserRole) => {
    switch (role) {
      case "พนักงาน":
        return "employee";
      case "หัวหน้าแผนก":
        return "department-head";
      case "ฝ่ายการเงิน":
        return "finance";
      case "ผู้บริหาร":
        return "executive";
      case "คณะกรรมการบริหาร":
        return "board";
      case "แอดมิน":
        return "admin";
    }
  };

  return (
    <>
      <section className="admin-welcome">
        <div>
          <span>ภาพรวมผู้ดูแลระบบ</span>
          <h2>คุณ{currentUser.displayName}</h2>
          <p>
            {currentUser.department} <span aria-hidden="true">•</span>{" "}
            {currentUser.role}
          </p>
        </div>
        <ShieldCheck size={30} aria-hidden="true" />
      </section>

      <section className="stats-grid admin-stats-grid">
        <StatCard
          label="ผู้ใช้งาน"
          value={`${accounts.length} บัญชี`}
          note="บัญชีในระบบ"
          icon={<Users size={20} />}
        />
        <StatCard
          label="บทบาท"
          value={`${roles.length} บทบาท`}
          note="กำหนดสิทธิ์"
          icon={<ShieldCheck size={20} />}
          tone="purple"
          onClick={() => onNavigate("settings")}
        />
        <StatCard
          label="คำขอทั้งหมด"
          value={`${requests.length} รายการ`}
          note="รวมรายการทั้งหมด"
          icon={<FileText size={20} />}
          tone="green"
          onClick={() => onNavigate("approvals")}
        />
        <StatCard
          label="ประวัติระบบ"
          value={`${activityCount} รายการ`}
          note="กิจกรรมและการพิจารณา"
          icon={<History size={20} />}
          tone="orange"
          onClick={() => onNavigate("history")}
        />
      </section>

      <section className="panel data-panel admin-recent-panel">
        <div className="panel-heading table-panel-heading">
          <div>
            <h2>คำขอล่าสุดในระบบ</h2>
            <p>รายการคำขอเรียงตามวันที่ล่าสุด</p>
          </div>
          <button
            className="text-link"
            type="button"
            onClick={() => onNavigate("approvals")}
          >
            ดูทั้งหมด <ChevronRight size={14} />
          </button>
        </div>
        <div className="admin-recent-list">
          {recentRequests.length ? (
            recentRequests.map((request) => {
              const status = getRequestStatus(request);
              const requester =
                accounts.find(
                  (account) =>
                    account.username === request.requesterUsername,
                )?.displayName ??
                request.requesterUsername ??
                request.requesterRole;
              return (
                <button
                  className="admin-recent-row"
                  key={request.id}
                  onClick={() => onOpenRequest(request)}
                >
                  <span className="admin-recent-copy">
                    <strong>{request.title}</strong>
                    <small>
                      {request.id} <span>•</span> {requester}{" "}
                      <span>•</span> {request.date}
                    </small>
                  </span>
                  <span className={`admin-request-status ${status.tone}`}>
                    {status.label}
                  </span>
                  <strong className="admin-request-amount">
                    ฿{money(request.amount)}
                  </strong>
                </button>
              );
            })
          ) : (
            <p className="admin-empty-state">ยังไม่มีคำขอในระบบ</p>
          )}
        </div>
      </section>

      <section className="panel data-panel admin-users-panel">
        <div className="panel-heading table-panel-heading admin-users-heading">
          <div>
            <h2>ผู้ใช้งาน</h2>
            <p>จัดการบัญชีผู้ใช้งานและสิทธิ์การเข้าถึงในระบบ</p>
          </div>
          <button
            className="button button-primary"
            type="button"
            onClick={openAddUser}
          >
            <Plus size={16} /> เพิ่มผู้ใช้งาน
          </button>
        </div>

        <div className="admin-user-filters">
          <label className="field">
            <span>ค้นหา</span>
            <span className="admin-search-input">
              <Search size={16} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ชื่อผู้ใช้หรืออีเมล"
              />
            </span>
          </label>
          <label className="field">
            <span>บทบาท</span>
            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
            >
              <option>ทั้งหมด</option>
              {roles.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>สถานะ</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option>ทั้งหมด</option>
              <option>ใช้งาน</option>
              <option>ปิดใช้งาน</option>
            </select>
          </label>
          <label className="field">
            <span>หน่วยงาน</span>
            <select
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
            >
              <option>ทั้งหมด</option>
              {departments.map((department) => (
                <option key={department}>{department}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="table-scroll admin-user-table-scroll">
          <table className="request-table admin-user-table">
            <colgroup>
              <col style={{ width: "22%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "24%" }} />
              <col style={{ width: "11%" }} />
              <col style={{ width: "15%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>ชื่อผู้ใช้</th>
                <th className="admin-user-role">บทบาท</th>
                <th>หน่วยงาน</th>
                <th>สิทธิ์โดยสรุป</th>
                <th className="admin-user-status">สถานะ</th>
                <th className="admin-manage-heading">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((account) => {
                const isCurrentUser = account.username === currentUser.username;
                return (
                  <tr key={account.id}>
                    <td className="admin-user-name">
                      <div className="admin-user-identity">
                        <strong>{account.displayName}</strong>
                        <small>
                          <span>{account.role}</span>
                          <span aria-hidden="true">•</span>
                          <span className="admin-user-email">
                            {account.email}
                          </span>
                        </small>
                      </div>
                    </td>
                    <td className="admin-user-role">
                      <span
                        className={`admin-role-badge ${roleClass(account.role)}`}
                      >
                        {account.role}
                      </span>
                    </td>
                    <td>{account.department}</td>
                    <td className="admin-user-permission">
                      {roleDescriptions[account.role]}
                    </td>
                    <td className="admin-user-status">
                      <div className="admin-account-info">
                        <span
                          className={`admin-account-status ${account.active ? "active" : "inactive"}`}
                        >
                          {account.active ? "ใช้งาน" : "ปิดใช้งาน"}
                        </span>
                        <small className="admin-last-active">
                          {account.lastActive ??
                            (account.active
                              ? isCurrentUser
                                ? "ออนไลน์"
                                : "พร้อมใช้งาน"
                              : "—")}
                        </small>
                      </div>
                    </td>
                    <td className="admin-manage-cell">
                      <div className="admin-user-actions">
                        <div className="admin-user-action-icons">
                          <button
                            className="admin-icon-button"
                            type="button"
                            aria-label={`แก้ไขข้อมูล ${account.displayName}`}
                            title="แก้ไขข้อมูล"
                            onClick={() => openEditUser(account)}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            className="admin-icon-button"
                            type="button"
                            aria-label={`รีเซ็ตรหัสผ่าน ${account.displayName}`}
                            title="รีเซ็ตรหัสผ่าน"
                            onClick={() => onResetPassword(account)}
                          >
                            <KeyRound size={15} />
                          </button>
                        </div>
                        <div className="admin-user-action-state">
                          {isCurrentUser ? (
                            <span className="admin-self-label">
                              บัญชีของคุณ
                            </span>
                          ) : (
                            <button
                              className={`admin-toggle ${account.active ? "on" : ""}`}
                              type="button"
                              role="switch"
                              aria-checked={account.active}
                              aria-label={`${account.active ? "ระงับ" : "เปิดใช้งาน"}บัญชี ${account.displayName}`}
                              onClick={() =>
                                account.active
                                  ? setSuspendTarget(account)
                                  : onSetUserActive(account, true)
                              }
                            >
                              <span />
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!filteredAccounts.length && (
                <tr>
                  <td className="admin-no-users" colSpan={6}>
                    ไม่พบบัญชีผู้ใช้งานที่ตรงกับตัวกรอง
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="admin-user-count">
          แสดง {filteredAccounts.length} จากทั้งหมด {accounts.length} บัญชี
        </div>
      </section>

      {userModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setUserModalOpen(false);
          }}
        >
          <section
            className="confirm-modal admin-user-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-user-modal-title"
          >
            <button
              className="modal-close"
              type="button"
              aria-label="ปิดหน้าต่าง"
              onClick={() => setUserModalOpen(false)}
            >
              <X size={18} />
            </button>
            <span className="modal-icon blue">
              <Users size={19} />
            </span>
            <h2 id="admin-user-modal-title">
              {editingUser ? "แก้ไขผู้ใช้งาน" : "เพิ่มผู้ใช้งาน"}
            </h2>
            <p className="modal-description">
              กรอกข้อมูลบัญชีและกำหนดสิทธิ์การเข้าถึง
            </p>
            <form onSubmit={saveUser}>
              <label className="field modal-field">
                <span>ชื่อผู้ใช้ *</span>
                <input
                  required
                  value={draft.username}
                  onChange={(event) =>
                    setDraft({ ...draft, username: event.target.value })
                  }
                />
              </label>
              <label className="field modal-field">
                <span>ชื่อ-นามสกุล *</span>
                <input
                  required
                  value={draft.displayName}
                  onChange={(event) =>
                    setDraft({ ...draft, displayName: event.target.value })
                  }
                />
              </label>
              <label className="field modal-field">
                <span>อีเมล *</span>
                <input
                  required
                  type="email"
                  value={draft.email}
                  onChange={(event) =>
                    setDraft({ ...draft, email: event.target.value })
                  }
                />
              </label>
              <label className="field modal-field">
                <span>หน่วยงาน *</span>
                <select
                  required
                  value={draft.department}
                  onChange={(event) =>
                    setDraft({ ...draft, department: event.target.value })
                  }
                >
                  {departments.map((department) => (
                    <option key={department}>{department}</option>
                  ))}
                </select>
              </label>
              <label className="field modal-field">
                <span>บทบาท *</span>
                <select
                  value={draft.role}
                  disabled={roleLocked}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      role:
                        roles.find((role) => role === event.target.value) ??
                        roles[0],
                    })
                  }
                >
                  {roles.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
                {roleLocked && (
                  <small className="admin-role-lock-note">
                    ไม่สามารถเปลี่ยนบทบาทของบัญชีที่กำลังใช้งานอยู่
                    หรือแอดมินคนสุดท้ายของระบบได้
                  </small>
                )}
              </label>
              {formError && (
                <p className="settings-error" role="alert">
                  {formError}
                </p>
              )}
              <div className="modal-actions">
                <button
                  className="button button-outline"
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                >
                  ยกเลิก
                </button>
                <button className="button button-primary" type="submit">
                  {editingUser ? "บันทึกข้อมูล" : "เพิ่มผู้ใช้งาน"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {suspendTarget && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSuspendTarget(null);
          }}
        >
          <section
            className="confirm-modal admin-suspend-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-suspend-title"
          >
            <button
              className="modal-close"
              type="button"
              aria-label="ปิดหน้าต่าง"
              onClick={() => setSuspendTarget(null)}
            >
              <X size={18} />
            </button>
            <span className="modal-icon red">
              <LockKeyhole size={18} />
            </span>
            <h2 id="admin-suspend-title">ยืนยันระงับผู้ใช้งาน</h2>
            <p className="modal-description">
              ต้องการระงับบัญชี <strong>{suspendTarget.displayName}</strong>{" "}
              ใช่หรือไม่
            </p>
            <div className="admin-suspend-warning">
              <CircleAlert size={17} />
              <span>
                สามารถเปิดใช้งานบัญชีนี้อีกครั้งได้จากสวิตช์ในตาราง
                {suspendTarget.role === "หัวหน้าแผนก" && (
                  <strong>
                    {" "}
                    การระงับหัวหน้าแผนกอาจทำให้หน่วยงานขาดผู้อนุมัติลำดับแรก
                  </strong>
                )}
              </span>
            </div>
            <div className="modal-actions">
              <button
                className="button button-outline"
                type="button"
                onClick={() => setSuspendTarget(null)}
              >
                ยกเลิก
              </button>
              <button
                className="button button-danger"
                type="button"
                onClick={() => {
                  onSetUserActive(suspendTarget, false);
                  setSuspendTarget(null);
                }}
              >
                ยืนยันระงับบัญชี
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function RequestDetails({
  request,
  approvalLimits,
  projects,
  requests,
  fiscalYearName,
  isReadOnly,
  onApprove,
  onReject,
  onRequestRevision,
  onEditRequest,
  canEditRequest,
  canDecide: allowDecision,
}: {
  request: BudgetRequest;
  approvalLimits: ApprovalLimits;
  projects: BudgetProject[];
  requests: BudgetRequest[];
  fiscalYearName: string;
  isReadOnly: boolean;
  onApprove: () => void;
  onReject: () => void;
  onRequestRevision: () => void;
  onEditRequest: () => void;
  canEditRequest: boolean;
  canDecide: boolean;
}) {
  const approvalStages =
    request.approvalPath ?? getApprovalPath(request.amount, approvalLimits);
  const currentStageIndex = request.approvalStage
    ? approvalStages.indexOf(request.approvalStage)
    : -1;
  const matchingCategory = projects
    .flatMap((project) =>
      project.categories.map((category) => ({
        project,
        category,
      })),
    )
    .find(
      ({ project, category }) =>
        project.department === request.department &&
        category.name === request.category,
    );
  const categoryRemaining = matchingCategory
    ? Math.max(
        0,
        matchingCategory.category.amount -
          getCommittedProjectCategoryAmount(
            matchingCategory.project,
            matchingCategory.category,
            requests.filter((item) => item.id !== request.id),
          ),
      )
    : 0;
  const overBudgetAmount = Math.max(0, request.amount - categoryRemaining);

  return (
    <div className="details-layout">
      <div className="details-main">
        {isReadOnly && (
          <div className="panel info-card">
            <div className="tips-title">
              <LockKeyhole size={17} />
              <h2>ปีงบประมาณปิดแล้ว</h2>
            </div>
            <p>คำขอนี้เป็นข้อมูลอ่านอย่างเดียว ไม่สามารถแก้ไขหรือพิจารณาได้</p>
          </div>
        )}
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
            <DetailField label="ปีงบประมาณ" value={fiscalYearName} />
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
            {request.paymentDetails?.method === "เงินโอน" && (
              <>
                <DetailField label="ช่องทางจ่าย" value="เงินโอน" />
                {request.reimbursementType === "เบิกย้อนหลัง" && (
                  <DetailField
                    label="เลขอ้างอิงธุรกรรม"
                    value={
                      request.paymentDetails.transactionReference ??
                      "ไม่ได้ระบุ"
                    }
                  />
                )}
                <DetailField
                  label="ธนาคาร/บัญชีผู้รับ"
                  value={
                    request.paymentDetails.recipientBankAccount ?? "ไม่ได้ระบุ"
                  }
                />
              </>
            )}
            {request.paymentDetails?.method === "เงินสด" && (
              <>
                <DetailField label="ช่องทางจ่าย" value="เงินสด" />
                <DetailField
                  label="ชื่อผู้รับเงิน"
                  value={request.paymentDetails.recipientName ?? "ไม่ได้ระบุ"}
                />
                {request.reimbursementType === "เบิกย้อนหลัง" && (
                  <DetailField
                    label="เลขที่ใบสำคัญรับเงิน/ใบจ่าย"
                    value={
                      request.paymentDetails.voucherNumber ?? "ไม่ได้ระบุ"
                    }
                  />
                )}
                <DetailField
                  label="เลขบัตรประชาชน"
                  value={
                    request.paymentDetails.citizenIdLast4
                      ? maskCitizenId(
                          `000000000${request.paymentDetails.citizenIdLast4}`,
                        )
                      : "ไม่ได้ระบุ"
                  }
                />
                <DetailField
                  label="มีลายเซ็นรับเงิน"
                  value={
                    request.paymentDetails.hasSignedReceipt === undefined
                      ? "ไม่ได้ระบุ"
                      : request.paymentDetails.hasSignedReceipt
                        ? "มี"
                        : "ไม่มี"
                  }
                />
              </>
            )}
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
          {request.status === "อนุมัติแล้ว" && (
            <div className="finance-budget-badge-row">
              {overBudgetAmount > 0 ? (
                <span className="finance-status-badge over">
                  เกินงบ ฿{money(overBudgetAmount)}
                </span>
              ) : (
                <span className="finance-status-badge in-budget">อยู่ในงบ</span>
              )}
              <small>
                วงเงินคงเหลือหมวดนี้ ฿{money(categoryRemaining)}
              </small>
            </div>
          )}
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
                  disabled={
                    !attachment.dataUrl &&
                    !(
                      typeof Blob !== "undefined" &&
                      attachment.file instanceof Blob
                    )
                  }
                  onClick={() => {
                    const file =
                      typeof Blob !== "undefined" &&
                      attachment.file instanceof Blob
                        ? attachment.file
                        : undefined;
                    const url =
                      attachment.dataUrl ??
                      (file ? URL.createObjectURL(file) : undefined);
                    if (!url) return;
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = attachment.name;
                    link.click();
                    if (!attachment.dataUrl && file) {
                      window.setTimeout(
                        () => URL.revokeObjectURL(url),
                        1000,
                      );
                    }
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
                        : request.status === "ยกเลิกแล้ว"
                          ? "ไม่ได้ดำเนินการเนื่องจากยกเลิกคำขอ"
                        : isCurrent && request.status === "ไม่อนุมัติ"
                          ? "ไม่อนุมัติในขั้นตอนนี้"
                          : isCurrent && request.status === "ขอแก้ไข"
                            ? "ส่งกลับให้ผู้ขอแก้ไข"
                            : isCurrent
                              ? "รอการพิจารณาในขั้นตอนนี้"
                              : "รอการพิจารณาในขั้นก่อนหน้า"}
                    </small>
                  </div>
                </div>
              );
            })}
            {request.approvalHistory?.map((entry, index) => (
              <div
                className="timeline-entry done"
                key={`${entry.stage}-${entry.decidedAt}-${index}`}
              >
                <span className="timeline-mark">
                  {entry.decision === "อนุมัติ" ? (
                    <Check size={13} />
                  ) : entry.decision === "แก้ไข" ? (
                    <Pencil size={13} />
                  ) : (
                    <X size={13} />
                  )}
                </span>
                <div>
                  <strong>
                    {entry.decision} · {getApprovalStageLabel(entry.stage)}
                  </strong>
                  <small>
                    ผู้พิจารณา: {entry.reviewerName} ({entry.reviewerRole}) ·{" "}
                    {entry.decidedAt}
                  </small>
                  <small>หมายเหตุ: {entry.note || "-"}</small>
                </div>
              </div>
            ))}
            {request.status === "ยกเลิกแล้ว" && (
              <div className="timeline-entry cancelled">
                <span className="timeline-mark">
                  <X size={13} />
                </span>
                <div>
                  <strong>ยกเลิกคำขอแล้ว</strong>
                  <small>คำขอถูกยกเลิกโดยผู้ขอและเก็บไว้ในประวัติ</small>
                </div>
              </div>
            )}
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
          {(request.status === "รออนุมัติ" ||
            request.status === "ขอแก้ไข") &&
            canEditRequest && (
            <div className="decision-actions">
              <button
                className="button button-primary full-width"
                onClick={onEditRequest}
              >
                <Pencil size={16} />
                แก้ไขคำขอและส่งใหม่
              </button>
            </div>
          )}
          {request.status === "รออนุมัติ" && allowDecision && (
            <div className="decision-actions">
              <button
                className="button button-primary full-width"
                onClick={onApprove}
              >
                <Check size={16} />
                อนุมัติคำขอ
              </button>
              <button
                className="button button-outline full-width"
                onClick={onRequestRevision}
              >
                <Pencil size={16} />
                ขอให้แก้ไข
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
                  request.status === "ไม่อนุมัติ" ||
                  request.status === "ขอแก้ไข"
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
  type: "approve" | "reject" | "revise";
  request: BudgetRequest;
  note: string;
  setNote: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const isApprove = type === "approve";
  const isRevision = type === "revise";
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
        <span
          className={`modal-icon ${isApprove ? "green" : isRevision ? "orange" : "red"}`}
        >
          {isApprove ? (
            <CircleCheck size={24} />
          ) : isRevision ? (
            <Pencil size={24} />
          ) : (
            <CircleAlert size={24} />
          )}
        </span>
        <h2 id="modal-title">
          {isApprove
            ? request.approvalStage === "ฝ่ายการเงิน"
              ? "ยืนยันการอนุมัติขั้นฝ่ายการเงิน"
              : "ยืนยันการอนุมัติคำขอ"
            : isRevision
              ? "ส่งคำขอกลับเพื่อแก้ไข"
              : "ไม่อนุมัติคำขอ"}
        </h2>
        <p className="modal-description">{`คำขอ #${request.id} · ${request.title}`}</p>
        <div className="modal-request-summary">
          <span>จำนวนเงินที่ขอ</span>
          <strong>฿{money(request.amount)}</strong>
        </div>
        <label className="field modal-field">
          <span>
            {isApprove
              ? "หมายเหตุ (ถ้ามี)"
              : isRevision
                ? "รายละเอียดที่ต้องแก้ไข"
                : "เหตุผลที่ไม่อนุมัติ"}
          </span>
          <textarea
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={
              isApprove
                ? "เพิ่มหมายเหตุสำหรับคำขอนี้"
                : isRevision
                  ? "ระบุรายละเอียดที่ต้องการให้ผู้ขอแก้ไข"
                  : "ระบุเหตุผลเพื่อแจ้งให้ผู้ขอทราบ"
            }
          />
        </label>
        <div className="modal-actions">
          <button className="button button-outline" onClick={onClose}>
            ยกเลิก
          </button>
          <button
            className={`button ${isApprove ? "button-primary" : isRevision ? "button-outline" : "button-danger"}`}
            onClick={onConfirm}
          >
            {isApprove
              ? request.approvalStage === "ฝ่ายการเงิน"
                ? "ยืนยันการจ่าย"
                : "ยืนยันอนุมัติ"
              : isRevision
                ? "ส่งกลับเพื่อแก้ไข"
                : "ยืนยันไม่อนุมัติ"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default App;
