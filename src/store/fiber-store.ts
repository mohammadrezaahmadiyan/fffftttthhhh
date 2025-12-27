/**
 * Store برای مدیریت داده‌های اپلیکیشن
 * داده‌ها در LocalStorage ذخیره می‌شوند
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AppData,
  defaultAppData,
  Project,
  Employee,
  Unit,
  UnitStatus,
  User
} from '@/types/fiber';

// ============================================
// کلید LocalStorage
// ============================================
const STORAGE_KEY = 'fiber-project-manager';

// ============================================
// نوع Store
// ============================================
interface FiberStore extends AppData {
  // ============================================
  // عملیات کاربران
  // ============================================
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addUser: (user: User) => void;
  removeUser: (username: string) => void;

  // ============================================
  // عملیات کارکنان
  // ============================================
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  getEmployeeById: (id: string) => Employee | undefined;

  // ============================================
  // عملیات پروژه‌ها
  // ============================================
  addProject: (project: Omit<Project, 'id' | 'units' | 'createdAt' | 'updatedAt'>) => void;
  updateProject: (id: string, data: Partial<Project>) => void;
  updateProjectUnitsPerFloor: (id: string, unitsPerFloor: number[]) => void;
  deleteProject: (id: string) => void;
  getProjectById: (id: string) => Project | undefined;

  // ============================================
  // عملیات واحدها
  // ============================================
  updateUnitStatus: (projectId: string, unitId: string, status: UnitStatus) => void;
  updateUnit: (projectId: string, unitId: string, data: Partial<Unit>) => void;

  // ============================================
  // گزارش و آمار
  // ============================================
  getProjectStats: (projectId: string) => {
    total: number;
    completed: number;
    pending: number;
    unable: number;
    progress: number;
  };
  getEmployeeStats: (projectId: string) => Map<string, {
    employee: Employee;
    completedUnits: number;
    units: Unit[];
  }>;
}

/**
 * ایجاد Store با ذخیره در LocalStorage
 */
export const useFiberStore = create<FiberStore>()(
  persist(
    (set, get) => ({
      // ============================================
      // داده‌های اولیه
      // ============================================
      ...defaultAppData,

      // ============================================
      // عملیات کاربران
      // ============================================
      login: (username, password) => {
        const { users } = get();
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
          set({ currentUser: user });
          return true;
        }
        return false;
      },

      logout: () => {
        set({ currentUser: null });
      },

      addUser: (user) => {
        set(state => ({
          users: [...state.users, user]
        }));
      },

      removeUser: (username) => {
        set(state => ({
          users: state.users.filter(u => u.username !== username)
        }));
      },

      // ============================================
      // عملیات کارکنان
      // ============================================
      addEmployee: (employee) => {
        const newEmployee: Employee = {
          ...employee,
          id: `employee-${Date.now()}`
        };
        set(state => ({
          employees: [...state.employees, newEmployee]
        }));
      },

      updateEmployee: (id, data) => {
        set(state => ({
          employees: state.employees.map(emp =>
            emp.id === id ? { ...emp, ...data } : emp
          )
        }));
      },

      deleteEmployee: (id) => {
        set(state => ({
          employees: state.employees.filter(emp => emp.id !== id)
        }));
      },

      getEmployeeById: (id) => {
        return get().employees.find(emp => emp.id === id);
      },

      // ============================================
      // عملیات پروژه‌ها
      // ============================================
      addProject: (projectData) => {
        const now = new Date().toISOString();
        const units: Unit[] = [];

        // محاسبه تعداد طبقات واقعی (با در نظر گرفتن همکف)
        const actualFloors = projectData.hasGroundFloor ? projectData.floors + 1 : projectData.floors;

        // ایجاد واحدها - هر طبقه به تعداد totalUnits واحد دارد
        let unitCounter = 0;
        for (let floor = 0; floor < actualFloors; floor++) {
          for (let unit = 1; unit <= projectData.totalUnits; unit++) {
            unitCounter++;
            units.push({
              id: `unit-${Date.now()}-${unitCounter}`,
              floorNumber: floor === 0 && projectData.hasGroundFloor ? 0 : floor + (projectData.hasGroundFloor ? 0 : 1),
              unitNumber: unit,
              status: UnitStatus.PENDING,
              assignedEmployeeIds: []
            });
          }
        }

        // ایجاد unitsPerFloor - هر طبقه به تعداد totalUnits واحد دارد
        const unitsPerFloor: number[] = [];
        for (let floor = 0; floor < actualFloors; floor++) {
          unitsPerFloor.push(projectData.totalUnits);
        }

        const newProject: Project = {
          ...projectData,
          id: `project-${Date.now()}`,
          units,
          unitsPerFloor,
          createdAt: now,
          updatedAt: now
        };

        set(state => ({
          projects: [...state.projects, newProject]
        }));
      },

      updateProjectUnitsPerFloor: (id: string, unitsPerFloor: number[]) => {
        const now = new Date().toISOString();
        set(state => ({
          projects: state.projects.map(proj => {
            if (proj.id !== id) return proj;

            const newUnits: Unit[] = [];
            let unitCounter = 0;

            // بازسازی واحدها بر اساس تعداد جدید هر طبقه
            for (let floor = 0; floor < unitsPerFloor.length; floor++) {
              for (let unit = 1; unit <= unitsPerFloor[floor]; unit++) {
                unitCounter++;
                // تلاش برای پیدا کردن واحد قبلی با همین شماره
                const existingUnit = proj.units.find(u =>
                  u.floorNumber === (proj.hasGroundFloor ? (floor === 0 ? 0 : floor) : floor + 1) &&
                  u.unitNumber === unit
                );

                newUnits.push({
                  id: existingUnit?.id || `unit-${Date.now()}-${floor}-${unit}`,
                  floorNumber: proj.hasGroundFloor ? (floor === 0 ? 0 : floor) : floor + 1,
                  unitNumber: unit,
                  status: existingUnit?.status || UnitStatus.PENDING,
                  description: existingUnit?.description,
                  completedAt: existingUnit?.completedAt,
                  assignedEmployeeIds: existingUnit?.assignedEmployeeIds || []
                });
              }
            }

            return {
              ...proj,
              unitsPerFloor,
              units: newUnits,
              updatedAt: now
            };
          })
        }));
      },

      updateProject: (id, data) => {
        set(state => ({
          projects: state.projects.map(proj =>
            proj.id === id
              ? { ...proj, ...data, updatedAt: new Date().toISOString() }
              : proj
          )
        }));
      },

      deleteProject: (id) => {
        set(state => ({
          projects: state.projects.filter(proj => proj.id !== id)
        }));
      },

      getProjectById: (id) => {
        return get().projects.find(proj => proj.id === id);
      },

      // ============================================
      // عملیات واحدها
      // ============================================
      updateUnitStatus: (projectId, unitId, status) => {
        set(state => ({
          projects: state.projects.map(proj => {
            if (proj.id !== projectId) return proj;

            return {
              ...proj,
              updatedAt: new Date().toISOString(),
              units: proj.units.map(unit =>
                unit.id === unitId
                  ? {
                      ...unit,
                      status,
                      completedAt: status === UnitStatus.COMPLETED
                        ? new Date().toISOString()
                        : undefined
                    }
                  : unit
              )
            };
          })
        }));
      },

      updateUnit: (projectId, unitId, data) => {
        set(state => ({
          projects: state.projects.map(proj => {
            if (proj.id !== projectId) return proj;

            return {
              ...proj,
              updatedAt: new Date().toISOString(),
              units: proj.units.map(unit =>
                unit.id === unitId
                  ? { ...unit, ...data }
                  : unit
              )
            };
          })
        }));
      },

      // ============================================
      // گزارش و آمار
      // ============================================
      getProjectStats: (projectId) => {
        const project = get().getProjectById(projectId);
        if (!project) {
          return { total: 0, completed: 0, pending: 0, unable: 0, progress: 0 };
        }

        const total = project.units.length;
        const completed = project.units.filter(u => u.status === UnitStatus.COMPLETED).length;
        const pending = project.units.filter(u => u.status === UnitStatus.PENDING).length;
        const unable = project.units.filter(u => u.status === UnitStatus.UNABLE).length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

        return { total, completed, pending, unable, progress };
      },

      getEmployeeStats: (projectId) => {
        const project = get().getProjectById(projectId);
        if (!project) return new Map();

        const stats = new Map<string, {
          employee: Employee;
          completedUnits: number;
          units: Unit[];
        }>();

        // آمار گرفتن برای هر کارمند
        project.units.forEach(unit => {
          if (unit.status !== UnitStatus.COMPLETED || unit.assignedEmployeeIds.length === 0) {
            return;
          }

          unit.assignedEmployeeIds.forEach(empId => {
            const employee = get().getEmployeeById(empId);
            if (!employee) return;

            const existing = stats.get(empId);
            if (existing) {
              existing.completedUnits++;
              existing.units.push(unit);
            } else {
              stats.set(empId, {
                employee,
                completedUnits: 1,
                units: [unit]
              });
            }
          });
        });

        return stats;
      }
    }),
    {
      name: STORAGE_KEY
    }
  )
);
