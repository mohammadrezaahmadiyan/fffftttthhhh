'use client'

import { useState, useEffect } from 'react'
import { useFiberStore } from '@/store/fiber-store'
import { UnitStatus, Project, Employee } from '@/types/fiber'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { format } from 'date-fns'
import { faIR } from 'date-fns/locale'
import {
  Building2,
  Users,
  BarChart3,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Home,
  UserPlus,
  ArrowRight,
  FileText,
  Check
} from 'lucide-react'

// ============================================
// صفحه اصلی
// ============================================
export default function FiberManagerApp() {
  const { currentUser, logout } = useFiberStore()
  const [currentView, setCurrentView] = useState<'login' | 'dashboard' | 'employees' | 'project'>('login')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  // بررسی وضعیت لاگین
  useEffect(() => {
    if (currentUser) {
      setCurrentView('dashboard')
    }
  }, [currentUser])

  // ============================================
  // صفحه ورود
  // ============================================
  if (!currentUser) {
    return <LoginPage onLogin={() => setCurrentView('dashboard')} />
  }

  // ============================================
  // داشبورد اصلی
  // ============================================
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">سیستم مدیریت پروژه‌های فیبر نوری</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                کاربر: {currentUser.username}
              </span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 ml-2" />
                خروج
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b bg-card">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 py-2">
            <Button
              variant={currentView === 'dashboard' ? 'default' : 'ghost'}
              onClick={() => {
                setCurrentView('dashboard')
                setSelectedProject(null)
              }}
            >
              <Home className="h-4 w-4 ml-2" />
              داشبورد
            </Button>
            <Button
              variant={currentView === 'employees' ? 'default' : 'ghost'}
              onClick={() => setCurrentView('employees')}
            >
              <Users className="h-4 w-4 ml-2" />
              کارکنان
            </Button>
            {selectedProject && (
              <Button
                variant={currentView === 'project' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('project')}
              >
                <FileText className="h-4 w-4 ml-2" />
                {selectedProject.name}
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {currentView === 'dashboard' && <DashboardView onSelectProject={(project) => {
          setSelectedProject(project)
          setCurrentView('project')
        }} />}
        {currentView === 'employees' && <EmployeesView />}
        {currentView === 'project' && selectedProject && (
          <ProjectDetailView project={selectedProject} onBack={() => {
            setSelectedProject(null)
            setCurrentView('dashboard')
          }} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          سیستم مدیریت پروژه‌های فیبر نوری - نسخه 1.0
        </div>
      </footer>
    </div>
  )
}

// ============================================
// صفحه ورود
// ============================================
function LoginPage({ onLogin }: { onLogin: () => void }) {
  const { login } = useFiberStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username || !password) {
      setError('نام کاربری و رمز عبور الزامی است')
      return
    }

    if (login(username, password)) {
      onLogin()
    } else {
      setError('نام کاربری یا رمز عبور اشتباه است')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex flex-col items-center gap-4">
            <Building2 className="h-16 w-16 text-primary" />
            <CardTitle className="text-2xl text-center">
              ورود به سیستم
            </CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              سیستم مدیریت پروژه‌های فیبر نوری
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">نام کاربری</label>
              <Input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="نام کاربری خود را وارد کنید"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">رمز عبور</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="رمز عبور خود را وارد کنید"
              />
            </div>
            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full">
              ورود
            </Button>
            <div className="text-xs text-muted-foreground text-center">
              نام کاربری و رمز عبور پیش‌فرض: admin / admin
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================
// داشبورد اصلی
// ============================================
function DashboardView({ onSelectProject }: { onSelectProject: (project: Project) => void }) {
  const { projects, deleteProject } = useFiberStore()
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">پروژه‌ها</h2>
          <p className="text-muted-foreground">مدیریت پروژه‌های فیبر نوری</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 ml-2" />
              پروژه جدید
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>ایجاد پروژه جدید</DialogTitle>
            </DialogHeader>
            <CreateProjectForm onSuccess={() => setShowCreateDialog(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Building2 className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center mb-4">
              هنوز پروژه‌ای ایجاد نشده است
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 ml-2" />
              ایجاد اولین پروژه
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const completedUnits = project.units.filter(u => u.status === UnitStatus.COMPLETED).length
            const totalUnits = project.units.length
            const progress = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0

            return (
              <Card key={project.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onSelectProject(project)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{project.address}</p>
                    </div>
                    <Badge variant={progress === 100 ? 'default' : 'secondary'}>
                      {progress}%
                    </Badge>
                  </div>
                  <Progress value={progress} className="mt-3" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">واحدها:</span>
                      <span>{completedUnits} / {totalUnits}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">طبقات:</span>
                      <span>{project.floors} {project.hasGroundFloor && '+ همکف'}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectProject(project)
                      }}
                    >
                      مشاهده جزئیات
                      <ArrowRight className="h-4 w-4 mr-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============================================
// فرم ایجاد پروژه جدید
// ============================================
function CreateProjectForm({ onSuccess }: { onSuccess: () => void }) {
  const { addProject } = useFiberStore()
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [floors, setFloors] = useState<number | undefined>(undefined)
  const [hasGroundFloor, setHasGroundFloor] = useState(false)
  const [unitsPerFloor, setUnitsPerFloor] = useState<number | undefined>(undefined)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name || !address) {
      alert('نام پروژه و آدرس الزامی است')
      return
    }

    if (!floors || !unitsPerFloor) {
      alert('تعداد طبقات و تعداد واحدهای هر طبقه الزامی است')
      return
    }

    addProject({
      name,
      address,
      floors,
      hasGroundFloor,
      totalUnits: unitsPerFloor,
      unitsPerFloor: [] // توسط store محاسبه می‌شود
    })

    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">نام پروژه *</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="مثال: ساختمان نور - خیابان ولیعصر"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">آدرس ساختمان *</label>
        <Textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="آدرس کامل ساختمان را وارد کنید"
          rows={2}
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">تعداد طبقات *</label>
        <Input
          type="number"
          min="1"
          max="50"
          placeholder="تعداد طبقات"
          value={floors || ''}
          onChange={(e) => {
            const val = e.target.value
            setFloors(val === '' ? undefined : parseInt(val))
          }}
          required
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="hasGroundFloor"
          checked={hasGroundFloor}
          onChange={(e) => setHasGroundFloor(e.target.checked)}
          className="w-4 h-4"
        />
        <label htmlFor="hasGroundFloor" className="text-sm font-medium">
          این ساختمان همکف دارد
        </label>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">تعداد واحدهای هر طبقه *</label>
        <Input
          type="number"
          min="1"
          max="50"
          placeholder="تعداد واحدهای هر طبقه"
          value={unitsPerFloor || ''}
          onChange={(e) => {
            const val = e.target.value
            setUnitsPerFloor(val === '' ? undefined : parseInt(val))
          }}
          required
        />
        <p className="text-xs text-muted-foreground">
          هر طبقه این تعداد واحد خواهد داشت. مثلاً 5 طبقه و 5 واحد یعنی هر طبقه 5 واحد.
        </p>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit">ایجاد پروژه</Button>
      </div>
    </form>
  )
}

// ============================================
// صفحه جزئیات پروژه
// ============================================
function ProjectDetailView({ project, onBack }: { project: Project; onBack: () => void }) {
  const { updateProject, deleteProject, getProjectStats, getEmployeeStats } = useFiberStore()
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showStatsDialog, setShowStatsDialog] = useState(false)

  const projectStats = getProjectStats(project.id)
  const employeeStats = getEmployeeStats(project.id)
  const employeesInProject = Array.from(employeeStats.values()).map(stat => stat.employee)

  const handleDeleteProject = () => {
    if (confirm(`آیا از حذف پروژه "${project.name}" اطمینان دارید؟`)) {
      deleteProject(project.id)
      onBack()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header پروژه */}
      <div className="space-y-4">
        {/* ردیف اول: دکمه بازگشت و نام پروژه */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Button variant="ghost" onClick={onBack} className="w-fit">
              <ArrowRight className="h-4 w-4 ml-2" />
              بازگشت به پروژه‌ها
            </Button>
            <div>
              <h2 className="text-3xl font-bold">{project.name}</h2>
              <p className="text-muted-foreground">{project.address}</p>
            </div>
          </div>
        </div>

        {/* ردیف دوم: دکمه‌های عملیات */}
        <div className="flex flex-wrap gap-2">
          <Dialog open={showStatsDialog} onOpenChange={setShowStatsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <BarChart3 className="h-4 w-4 ml-2" />
                آمار و گزارش
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>گزارش و آمار پروژه</DialogTitle>
              </DialogHeader>
              <ProjectStats project={project} />
            </DialogContent>
          </Dialog>
          <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Edit className="h-4 w-4 ml-2" />
                ویرایش
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>ویرایش پروژه</DialogTitle>
              </DialogHeader>
              <EditProjectForm
                project={project}
                onSuccess={() => setShowEditDialog(false)}
              />
            </DialogContent>
          </Dialog>
          <Button variant="destructive" onClick={handleDeleteProject}>
            <Trash2 className="h-4 w-4 ml-2" />
            حذف
          </Button>
        </div>
      </div>

      {/* آمار کلی */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{projectStats.total}</div>
              <div className="text-sm text-muted-foreground mt-1">کل واحدها</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{projectStats.completed}</div>
              <div className="text-sm text-muted-foreground mt-1">انجام شده</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-600">{projectStats.pending}</div>
              <div className="text-sm text-muted-foreground mt-1">انجام نشده</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{projectStats.unable}</div>
              <div className="text-sm text-muted-foreground mt-1">غیرقابل انجام</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* درصد پیشرفت */}
      <Card>
        <CardHeader>
          <CardTitle>پیشرفت پروژه</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium">درصد پیشرفت</span>
              <span className="text-sm font-bold text-xl">{projectStats.progress}%</span>
            </div>
            <Progress value={projectStats.progress} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* کارکنان فعال در پروژه */}
      {employeesInProject.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>کارکنان فعال در این پروژه</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {employeesInProject.map((employee) => {
                const empStats = employeeStats.get(employee.id)
                return (
                  <Badge key={employee.id} variant="secondary" className="text-sm px-3 py-2">
                    <Users className="h-3 w-3 ml-2" />
                    {employee.name} ({empStats?.completedUnits || 0} واحد)
                  </Badge>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* گرید ساختمان */}
      <Card>
        <CardHeader>
          <CardTitle>نمای ساختمان</CardTitle>
        </CardHeader>
        <CardContent>
          <BuildingGrid project={project} />
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================
// فرم ویرایش پروژه
// ============================================
function EditProjectForm({ project, onSuccess }: { project: Project; onSuccess: () => void }) {
  const { updateProject, updateProjectUnitsPerFloor } = useFiberStore()
  const [name, setName] = useState(project.name)
  const [address, setAddress] = useState(project.address)
  const [unitsPerFloor, setUnitsPerFloor] = useState(project.unitsPerFloor)
  const [mode, setMode] = useState<'basic' | 'units'>('basic')

  const handleBasicSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name || !address) {
      alert('نام پروژه و آدرس الزامی است')
      return
    }

    updateProject(project.id, {
      name,
      address
    })

    onSuccess()
  }

  const handleUnitsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateProjectUnitsPerFloor(project.id, unitsPerFloor)
    onSuccess()
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          variant={mode === 'basic' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('basic')}
        >
          اطلاعات پایه
        </Button>
        <Button
          variant={mode === 'units' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('units')}
        >
          تعداد واحدهای هر طبقه
        </Button>
      </div>

      {mode === 'basic' ? (
        <form onSubmit={handleBasicSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">نام پروژه *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">آدرس ساختمان *</label>
            <Textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit">ذخیره تغییرات</Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleUnitsSubmit} className="space-y-4">
          <ScrollArea className="h-96 rounded-md border">
            <div className="p-4 space-y-3">
              {unitsPerFloor.map((units, index) => {
                let floorLabel = ''
                if (project.hasGroundFloor) {
                  floorLabel = index === 0 ? 'همکف' : `طبقه ${index}`
                } else {
                  floorLabel = `طبقه ${index + 1}`
                }

                return (
                  <div key={index} className="flex items-center gap-4">
                    <span className="w-24 text-sm font-medium">
                      {floorLabel}
                    </span>
                    <Input
                      type="number"
                      min="1"
                      max="50"
                      value={units}
                      onChange={(e) => {
                        const newUnitsPerFloor = [...unitsPerFloor]
                        newUnitsPerFloor[index] = parseInt(e.target.value) || 1
                        setUnitsPerFloor(newUnitsPerFloor)
                      }}
                      className="w-32"
                      required
                    />
                    <span className="text-sm text-muted-foreground">
                      واحد
                    </span>
                  </div>
                )
              })}
            </div>
          </ScrollArea>

          <div className="flex justify-end">
            <Button type="submit">ذخیره تغییرات</Button>
          </div>
        </form>
      )}
    </div>
  )
}

// ============================================
// گرید ساختمان
// ============================================
function BuildingGrid({ project }: { project: Project }) {
  // استخراج واحدها و سازماندهی آنها بر اساس طبقات
  const { units } = project

  // پیدا کردن حداکثر تعداد واحدها در هر طبقه
  const unitsByFloor: Record<number, any[]> = {}
  units.forEach(unit => {
    if (!unitsByFloor[unit.floorNumber]) {
      unitsByFloor[unit.floorNumber] = []
    }
    unitsByFloor[unit.floorNumber].push(unit)
  })

  const maxUnitsPerFloor = Math.max(...Object.values(unitsByFloor).map(arr => arr.length))

  // تبدیل شماره طبقات به لیبل
  const getFloorLabel = (floorNumber: number) => {
    if (floorNumber === 0 && project.hasGroundFloor) return 'همکف'
    return `طبقه ${floorNumber}`
  }

  // گرفتن شماره طبقات واقعی که واحد دارند
  const floorNumbers = Object.keys(unitsByFloor).map(Number).sort((a, b) => b - a)

  return (
    <div className="p-4">
      <div className="space-y-3">
        {floorNumbers.map(floorNumber => {
          const floorUnits = unitsByFloor[floorNumber] || []

          return (
            <div key={floorNumber} className="space-y-2">
              {/* لیبل طبقه */}
              <div className="flex items-center gap-2">
                <div className="w-24 text-sm font-bold bg-primary text-primary-foreground px-3 py-1 rounded text-center">
                  {getFloorLabel(floorNumber)}
                </div>
              </div>
              {/* Grid واحدها */}
              {floorUnits.length > 0 && (
                <div
                  className="grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${maxUnitsPerFloor}, minmax(0, 1fr))`
                  }}
                >
                  {floorUnits.map(unit => (
                    <UnitCard key={unit.id} unitId={unit.id} projectId={project.id} initialUnit={unit} />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================
// کارت واحد
// ============================================
function UnitCard({ unitId, projectId, initialUnit }: { unitId: string; projectId: string; initialUnit: any }) {
  const [showUnitDialog, setShowUnitDialog] = useState(false)
  const { getProjectById } = useFiberStore()

  // دریافت بروز شده از store
  const project = getProjectById(projectId)
  const unit = project?.units.find(u => u.id === unitId) || initialUnit

  const getStatusColor = () => {
    switch (unit.status) {
      case UnitStatus.COMPLETED:
        return 'bg-green-500 hover:bg-green-600'
      case UnitStatus.UNABLE:
        return 'bg-red-500 hover:bg-red-600'
      default:
        return 'bg-gray-300 hover:bg-gray-400'
    }
  }

  const getStatusText = () => {
    switch (unit.status) {
      case UnitStatus.COMPLETED:
        return 'انجام شده'
      case UnitStatus.UNABLE:
        return 'غیرقابل انجام'
      default:
        return 'انجام نشده'
    }
  }

  return (
    <>
      <Dialog open={showUnitDialog} onOpenChange={setShowUnitDialog}>
        <DialogTrigger asChild>
          <button
            onClick={() => setShowUnitDialog(true)}
            className={`
              ${getStatusColor()}
              min-h-[80px] h-auto py-3 rounded-lg flex flex-col items-center justify-center
              text-white font-bold text-sm transition-colors cursor-pointer
              shadow-md hover:shadow-lg
            `}
            title={`واحد ${unit.unitNumber} - ${getStatusText()}`}
          >
            <span>واحد</span>
            <span>{unit.unitNumber}</span>
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              مدیریت واحد {unit.unitNumber} - {unit.floorNumber === 0 ? 'همکف' : `طبقه ${unit.floorNumber}`}
            </DialogTitle>
          </DialogHeader>
          <UnitManager unit={unit} projectId={projectId} onClose={() => setShowUnitDialog(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}

// ============================================
// مدیریت واحد
// ============================================
function UnitManager({ unit, projectId, onClose }: { unit: any; projectId: string; onClose: () => void }) {
  const { updateUnit, updateUnitStatus, employees } = useFiberStore()
  const [status, setStatus] = useState(unit.status)
  const [description, setDescription] = useState(unit.description || '')
  const [assignedEmployeeIds, setAssignedEmployeeIds] = useState<string[]>(unit.assignedEmployeeIds || [])

  const handleStatusChange = (newStatus: UnitStatus) => {
    setStatus(newStatus)
    // بلافاصله وضعیت را در store ذخیره کن
    updateUnitStatus(projectId, unit.id, newStatus)
  }

  const handleSave = () => {
    updateUnit(projectId, unit.id, {
      description,
      assignedEmployeeIds
    })
    onClose()
  }

  const toggleEmployee = (employeeId: string) => {
    if (assignedEmployeeIds.includes(employeeId)) {
      setAssignedEmployeeIds(assignedEmployeeIds.filter(id => id !== employeeId))
    } else {
      setAssignedEmployeeIds([...assignedEmployeeIds, employeeId])
    }
  }

  return (
    <div className="space-y-6">
      {/* تغییر وضعیت */}
      <div className="space-y-3">
        <label className="text-sm font-medium">وضعیت واحد</label>
        <div className="flex gap-2">
          <Button
            variant={status === UnitStatus.PENDING ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => handleStatusChange(UnitStatus.PENDING)}
          >
            {status === UnitStatus.PENDING && <Check className="h-4 w-4 ml-2" />}
            انجام نشده
          </Button>
          <Button
            variant={status === UnitStatus.COMPLETED ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => handleStatusChange(UnitStatus.COMPLETED)}
          >
            {status === UnitStatus.COMPLETED && <Check className="h-4 w-4 ml-2" />}
            انجام شده
          </Button>
          <Button
            variant={status === UnitStatus.UNABLE ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => handleStatusChange(UnitStatus.UNABLE)}
          >
            {status === UnitStatus.UNABLE && <Check className="h-4 w-4 ml-2" />}
            غیرقابل انجام
          </Button>
        </div>
      </div>

      {/* تاریخ انجام */}
      {unit.completedAt && (
        <div className="p-3 bg-muted rounded-lg">
          <span className="text-sm">
            تاریخ انجام: {format(new Date(unit.completedAt), 'yyyy/MM/dd HH:mm', { locale: faIR })}
          </span>
        </div>
      )}

      {/* انتخاب کارکنان */}
      <div className="space-y-3">
        <label className="text-sm font-medium">کارکنان حاضر در این واحد</label>
        {employees.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            هنوز کارمندی ثبت نشده است. از بخش کارکنان اضافه کنید.
          </p>
        ) : (
          <ScrollArea className="h-48 rounded-md border p-3">
            <div className="space-y-2">
              {employees.map((employee) => (
                <div
                  key={employee.id}
                  className={`
                    flex items-center gap-3 p-2 rounded cursor-pointer
                    ${assignedEmployeeIds.includes(employee.id)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                    }
                  `}
                  onClick={() => toggleEmployee(employee.id)}
                >
                  <div className="flex-1">
                    <span className="font-medium">{employee.name}</span>
                    {employee.description && (
                      <span className="text-sm opacity-70 mr-2">({employee.description})</span>
                    )}
                  </div>
                  {assignedEmployeeIds.includes(employee.id) && (
                    <Check className="h-4 w-4" />
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* توضیحات */}
      <div className="space-y-2">
        <label className="text-sm font-medium">توضیحات</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="توضیحات کوتاه درباره این واحد..."
          rows={3}
        />
      </div>

      {/* ذخیره */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          انصراف
        </Button>
        <Button onClick={handleSave}>
          ذخیره
        </Button>
      </div>
    </div>
  )
}

// ============================================
// صفحه کارکنان
// ============================================
function EmployeesView() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useFiberStore()
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">مدیریت کارکنان</h2>
          <p className="text-muted-foreground">افزودن، ویرایش و حذف کارکنان</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 ml-2" />
              افزودن کارمند
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>افزودن کارمند جدید</DialogTitle>
            </DialogHeader>
            <EmployeeForm
              onSubmit={(data) => {
                addEmployee(data)
                setShowAddDialog(false)
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {employees.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center mb-4">
              هنوز کارمندی ثبت نشده است
            </p>
            <Button onClick={() => setShowAddDialog(true)}>
              <UserPlus className="h-4 w-4 ml-2" />
              افزودن اولین کارمند
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {employees.map((employee) => (
            <Card key={employee.id}>
              <CardHeader>
                <CardTitle>{employee.name}</CardTitle>
                {employee.description && (
                  <p className="text-sm text-muted-foreground">{employee.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Dialog open={editingEmployee?.id === employee.id} onOpenChange={(open) => {
                    setEditingEmployee(open ? employee : null)
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="h-4 w-4 ml-2" />
                        ویرایش
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>ویرایش کارمند</DialogTitle>
                      </DialogHeader>
                      <EmployeeForm
                        employee={employee}
                        onSubmit={(data) => {
                          updateEmployee(employee.id, data)
                          setEditingEmployee(null)
                        }}
                      />
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm(`آیا از حذف کارمند "${employee.name}" اطمینان دارید؟`)) {
                        deleteEmployee(employee.id)
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================
// فرم کارمند
// ============================================
function EmployeeForm({
  employee,
  onSubmit
}: {
  employee?: Employee
  onSubmit: (data: Omit<Employee, 'id'>) => void
}) {
  const [name, setName] = useState(employee?.name || '')
  const [description, setDescription] = useState(employee?.description || '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      alert('نام کارمند الزامی است')
      return
    }
    onSubmit({ name: name.trim(), description: description.trim() || undefined })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">نام کارمند *</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام کارمند را وارد کنید"
          autoFocus
          required
        />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">توضیحات (اختیاری)</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="توضیحات اختیاری..."
          rows={3}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit">ذخیره</Button>
      </div>
    </form>
  )
}

// ============================================
// گزارش و آمار پروژه
// ============================================
function ProjectStats({ project }: { project: Project }) {
  const { getProjectStats, getEmployeeStats, employees } = useFiberStore()
  const projectStats = getProjectStats(project.id)
  const employeeStats = getEmployeeStats(project.id)

  return (
    <div className="space-y-6">
      {/* آمار کلی پروژه */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{projectStats.total}</div>
              <div className="text-sm text-muted-foreground mt-1">کل واحدها</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{projectStats.completed}</div>
              <div className="text-sm text-muted-foreground mt-1">انجام شده</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-600">{projectStats.pending}</div>
              <div className="text-sm text-muted-foreground mt-1">انجام نشده</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{projectStats.unable}</div>
              <div className="text-sm text-muted-foreground mt-1">غیرقابل انجام</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* درصد پیشرفت */}
      <Card>
        <CardHeader>
          <CardTitle>درصد پیشرفت پروژه</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium">پیشرفت کل</span>
              <span className="text-sm font-bold">{projectStats.progress}%</span>
            </div>
            <Progress value={projectStats.progress} />
          </div>
        </CardContent>
      </Card>

      {/* آمار کارکنان */}
      {employeeStats.size > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>عملکرد کارکنان</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-4">
                {Array.from(employeeStats.values()).map((stats, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium">{stats.employee.name}</span>
                        {stats.employee.description && (
                          <span className="text-sm text-muted-foreground mr-2">
                            ({stats.employee.description})
                          </span>
                        )}
                      </div>
                      <Badge className="bg-green-600">
                        {stats.completedUnits} واحد
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      واحدها: {stats.units.map((unit, i) => (
                        <span key={unit.id}>
                          {unit.floorNumber === 0 ? 'همکف' : `طبقه ${unit.floorNumber}`} - واحد {unit.unitNumber}
                          {i < stats.units.length - 1 ? '، ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* پیام در صورت نبود داده */}
      {employeeStats.size === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              هنوز هیچ واحدی انجام نشده یا کارمندی ثبت نشده است
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
