/**
 * ساختار داده‌های نرم‌افزار مدیریت پروژه فیبر نوری
 * تمام داده‌ها در LocalStorage ذخیره می‌شوند
 */

// ============================================
// وضعیت هر واحد
// ============================================
export enum UnitStatus {
  PENDING = 'pending',      // خاکستری - هنوز انجام نشده
  COMPLETED = 'completed', // سبز - فیبرکشی انجام شده
  UNABLE = 'unable'         // قرمز - غیرقابل انجام
}

// ============================================
// اطلاعات هر واحد
// ============================================
export interface Unit {
  id: string;                    // شناسه یکتا
  floorNumber: number;           // شماره طبقه
  unitNumber: number;            // شماره واحد در آن طبقه
  status: UnitStatus;            // وضعیت واحد
  description?: string;          // توضیحات کوتاه
  completedAt?: string;          // تاریخ انجام کار (ISO String)
  assignedEmployeeIds: string[]; // لیست کارکنانی که روی این واحد کار کرده‌اند
}

// ============================================
// اطلاعات کارمند
// ============================================
export interface Employee {
  id: string;        // شناسه یکتا
  name: string;      // نام کارمند
  description?: string; // توضیحات اختیاری
}

// ============================================
// اطلاعات پروژه
// ============================================
export interface Project {
  id: string;                      // شناسه یکتا
  name: string;                    // نام پروژه
  address: string;                 // آدرس ساختمان
  floors: number;                  // تعداد طبقات
  hasGroundFloor: boolean;         // آیا همکف دارد؟
  totalUnits: number;              // تعداد کل واحدها (در ابتدا)
  unitsPerFloor: number[];         // تعداد واحدهای هر طبقه (index = شماره طبقه - 1)
  units: Unit[];                    // لیست تمام واحدها
  createdAt: string;               // تاریخ ایجاد پروژه
  updatedAt: string;               // آخرین به‌روزرسانی
}

// ============================================
// اطلاعات کاربر برای ورود
// ============================================
export interface User {
  username: string;  // نام کاربری
  password: string;  // رمز عبور
}

// ============================================
// داده‌های کل اپلیکیشن
// ============================================
export interface AppData {
  users: User[];           // لیست کاربران
  employees: Employee[];   // لیست کارکنان
  projects: Project[];     // لیست پروژه‌ها
  currentUser: User | null; // کاربر وارد شده
}

/**
 * وضعیت پیش‌فرض اپلیکیشن
 */
export const defaultAppData: AppData = {
  users: [
    // نام کاربری و رمز عبور پیش‌فرض
    { username: 'admin', password: 'admin' }
  ],
  employees: [],
  projects: [],
  currentUser: null
};
