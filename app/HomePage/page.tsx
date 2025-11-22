"use client";

import React, { useState, useEffect } from 'react';
import { getTaskGenTheme } from '@/lib/theme';
import Header from '../../components/Header/page';
import { supabase } from '../../lib/supabase';

interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  company: string;
  department: string;
  phone_number?: string;
  employment_type?: string;
  hire_date?: string;
  manager: string;
}

interface Project {
  project_id: number;
  abbreviation: string;
  title: string;
  reference_number: string;
}

interface Task {
  task_id: number;
  employee_id: number;
  project: string;
  task_title: string;
  task_description: string;
  priority: string;
  start_date: string;
  due_date: string;
  status: string;
  progress_percent: number;
  expected_mins: number;
  realized_mins: number;
  employees: {
    first_name: string;
    last_name: string;
    company: string;
  };
}

export default function HomePage() {
  const [isMounted, setIsMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [companies, setCompanies] = useState<string[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [darkMode, setDarkMode] = useState(false);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [selectedDueDate, setSelectedDueDate] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  
  const [reportPeriod, setReportPeriod] = useState<string>('this_month');
  const [reportFromDate, setReportFromDate] = useState<string>('');
  const [reportToDate, setReportToDate] = useState<string>('');

  const [taskForm, setTaskForm] = useState({
    employee_id: '',
    project: '',
    task_title: '',
    task_description: '',
    priority: 'Medium',
    start_date: '',
    due_date: '',
    status: 'Not Started',
    progress_percent: 0,
    expected_mins: '',
  });

  const [editTaskForm, setEditTaskForm] = useState({
    employee_id: '',
    project: '',
    task_title: '',
    task_description: '',
    priority: 'Medium',
    start_date: '',
    due_date: '',
    status: 'Not Started',
    progress_percent: 0,
    expected_mins: '',
    realized_mins: '',
  });

  const [employeeForm, setEmployeeForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    role: 'Trainer',
    department: 'Training',
    company: 'L4Y',
    manager: 'Ahmet Ateş',
    employment_type: 'Full-Time',
    hire_date: '',
  });

  const [projectForm, setProjectForm] = useState({
    abbreviation: '',
    title: '',
    reference_number: '',
  });

  const theme = getTaskGenTheme(darkMode);

  useEffect(() => {
    setIsMounted(true);
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    }
  }, [darkMode, isMounted]);

  useEffect(() => {
    initializeUser();
  }, []);

  useEffect(() => {
    if (employee) {
      loadData();
    }
  }, [employee]);

  useEffect(() => {
    applyFilters();
  }, [tasks, selectedCompany, selectedEmployee, selectedProject, selectedTaskId, selectedDueDate, selectedStatus]);

  const initializeUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        window.location.href = '/';
        return;
      }

      setUser(user);

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*, employees(*)')
        .eq('auth_uid', user.id)
        .single();

      if (!profile) {
        const { data: employeeData } = await supabase
          .from('employees')
          .select('*')
          .eq('email', user.email)
          .single();

        if (employeeData) {
          await supabase
            .from('user_profiles')
            .insert({
              auth_uid: user.id,
              email: user.email,
              employee_id: employeeData.employee_id
            });

          setEmployee(employeeData);
        }
      } else {
        setEmployee(profile.employees);
      }
    } catch (error) {
      console.error('Error initializing user:', error);
      window.location.href = '/';
    }
  };

  const loadData = async () => {
    if (!employee) return;

    setIsLoading(true);
    try {
      let tasksQuery = supabase
        .from('tasks')
        .select(`
          *,
          employees!inner(first_name, last_name, company)
        `)
        .neq('status', 'Completed')
        .order('due_date', { ascending: true });

      if (employee.role === 'Super-Admin' || employee.role === 'Super-Manager') {
      } else if (employee.role === 'Admin' || employee.role === 'Manager') {
        tasksQuery = tasksQuery.eq('employees.company', employee.company);
      } else {
        tasksQuery = tasksQuery.eq('employee_id', employee.employee_id);
      }

      const { data: tasksData, error: tasksError } = await tasksQuery;

      if (tasksError) throw tasksError;
      setTasks(tasksData || []);

      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .order('abbreviation');

      if (projectsError) throw projectsError;
      setProjects(projectsData || []);

      if (employee.role === 'Super-Admin' || employee.role === 'Super-Manager') {
        setCompanies(['L4Y', 'MAT', 'ArtWN', 'AAN']);
        
        const { data: employeesData } = await supabase
          .from('employees')
          .select('*')
          .order('first_name');
        setEmployees(employeesData || []);
      } else if (employee.role === 'Admin' || employee.role === 'Manager') {
        setCompanies([employee.company]);
        
        const { data: employeesData } = await supabase
          .from('employees')
          .select('*')
          .eq('company', employee.company)
          .order('first_name');
        setEmployees(employeesData || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getReportDateRange = () => {
    const now = new Date();
    let fromDate: Date;
    let toDate: Date;

    if (reportPeriod === 'this_month') {
      fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
      toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (reportPeriod === 'last_month') {
      fromDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      toDate = new Date(now.getFullYear(), now.getMonth(), 0);
    } else if (reportPeriod === 'custom' && reportFromDate && reportToDate) {
      fromDate = new Date(reportFromDate);
      toDate = new Date(reportToDate);
    } else {
      return null;
    }

    return { fromDate, toDate };
  };

  const calculateTotalRealizedHours = () => {
    const dateRange = getReportDateRange();
    if (!dateRange) return 0;

    const { fromDate, toDate } = dateRange;

    return filteredTasks
      .filter(task => {
        if (!task.due_date) return false;
        const taskDate = new Date(task.due_date);
        return taskDate >= fromDate && taskDate <= toDate;
      })
      .reduce((total, task) => total + (task.realized_mins || 0), 0);
  };

  const calculateTotalExpectedHours = () => {
    const dateRange = getReportDateRange();
    if (!dateRange) return 0;

    const { fromDate, toDate } = dateRange;

    return filteredTasks
      .filter(task => {
        if (!task.due_date) return false;
        const taskDate = new Date(task.due_date);
        return taskDate >= fromDate && taskDate <= toDate;
      })
      .reduce((total, task) => total + (task.expected_mins || 0), 0);
  };

  const applyFilters = () => {
    let filtered = [...tasks];

    if (selectedCompany) {
      filtered = filtered.filter(task => task.employees.company === selectedCompany);
    }

    if (selectedEmployee) {
      filtered = filtered.filter(task => task.employee_id === parseInt(selectedEmployee));
    }

    if (selectedProject) {
      filtered = filtered.filter(task => task.project === selectedProject);
    }

    if (selectedTaskId) {
      filtered = filtered.filter(task => task.task_id === parseInt(selectedTaskId));
    }

    if (selectedDueDate) {
      filtered = filtered.filter(task => task.due_date === selectedDueDate);
    }

    if (selectedStatus) {
      filtered = filtered.filter(task => task.status === selectedStatus);
    }

    setFilteredTasks(filtered);
  };

// END OF PART 1 - Continue with Part 2 for CRUD handlers*******

  const handleCreateTask = async () => {
    try {
      if (!taskForm.employee_id || !taskForm.project || !taskForm.task_title || !taskForm.due_date) {
        alert('Please fill in all required fields (Employee, Project, Task Title, and Due Date)');
        return;
      }

      const taskData: any = {
        employee_id: parseInt(taskForm.employee_id),
        project: taskForm.project,
        task_title: taskForm.task_title,
        priority: taskForm.priority,
        due_date: taskForm.due_date,
        status: taskForm.status,
        progress_percent: taskForm.progress_percent || 0,
      };

      if (taskForm.task_description) {
        taskData.task_description = taskForm.task_description;
      }
      
      if (taskForm.start_date) {
        taskData.start_date = taskForm.start_date;
      }
      
      if (taskForm.expected_mins) {
        taskData.expected_mins = parseInt(taskForm.expected_mins);
      }

      const { data, error } = await supabase
        .from('tasks')
        .insert(taskData);

      if (error) {
        console.error('❌ FULL SUPABASE ERROR:', error);
        let userMessage = error.message;
        if (error.details) {
          userMessage += `\n\nDetails: ${error.details}`;
        }
        if (error.hint) {
          userMessage += `\n\nHint: ${error.hint}`;
        }
        alert(`Failed to create task:\n${userMessage}`);
        throw error;
      }

      alert('✅ Task created successfully!');
      
      setShowTaskModal(false);
      setTaskForm({
        employee_id: '',
        project: '',
        task_title: '',
        task_description: '',
        priority: 'Medium',
        start_date: '',
        due_date: '',
        status: 'Not Started',
        progress_percent: 0,
        expected_mins: '',
      });
      
      loadData();
    } catch (error: any) {
      console.error('❌ Caught error:', error);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setEditTaskForm({
      employee_id: task.employee_id.toString(),
      project: task.project,
      task_title: task.task_title,
      task_description: task.task_description,
      priority: task.priority,
      start_date: task.start_date,
      due_date: task.due_date,
      status: task.status,
      progress_percent: task.progress_percent,
      expected_mins: task.expected_mins.toString(),
      realized_mins: task.realized_mins?.toString() || '',
    });
    setShowEditTaskModal(true);
  };

  const handleUpdateTask = async () => {
    if (!editingTask) return;

    try {
      if (!editTaskForm.employee_id || !editTaskForm.project || !editTaskForm.task_title || !editTaskForm.due_date) {
        alert('Please fill in all required fields');
        return;
      }

      const updateData: any = {
        employee_id: parseInt(editTaskForm.employee_id),
        project: editTaskForm.project,
        task_title: editTaskForm.task_title,
        priority: editTaskForm.priority,
        due_date: editTaskForm.due_date,
        status: editTaskForm.status,
        progress_percent: editTaskForm.progress_percent,
      };

      if (editTaskForm.task_description) {
        updateData.task_description = editTaskForm.task_description;
      }
      
      if (editTaskForm.start_date) {
        updateData.start_date = editTaskForm.start_date;
      }
      
      if (editTaskForm.expected_mins) {
        updateData.expected_mins = parseInt(editTaskForm.expected_mins);
      }
      
      if (editTaskForm.realized_mins) {
        updateData.realized_mins = parseInt(editTaskForm.realized_mins);
      }

      const { data, error } = await supabase
        .from('tasks')
        .update(updateData)
        .eq('task_id', editingTask.task_id)
        .select();

      if (error) {
        console.error('❌ Supabase error:', JSON.stringify(error, null, 2));
        throw new Error(error.message || 'Failed to update task');
      }

      alert('✅ Task updated successfully!');
      setShowEditTaskModal(false);
      setEditingTask(null);
      loadData();
    } catch (err) {
      const error = err as any;
      console.error('❌ Error updating task:', JSON.stringify(error, null, 2));
      alert('Failed to update task: ' + (error?.message || String(error) || 'Unknown error'));
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('task_id', taskId);

      if (error) throw error;

      alert('✅ Task deleted successfully!');
      loadData();
    } catch (error: any) {
      console.error('Error deleting task:', error);
      alert(`Failed to delete task: ${error.message || 'Unknown error'}`);
    }
  };

  const handleCreateEmployee = async () => {
    try {
      if (!employeeForm.first_name || !employeeForm.last_name || !employeeForm.email) {
        alert('Please fill in all required fields (First Name, Last Name, Email)');
        return;
      }

      const employeeData = {
        first_name: employeeForm.first_name,
        last_name: employeeForm.last_name,
        email: employeeForm.email,
        phone_number: employeeForm.phone_number || null,
        role: employeeForm.role,
        department: employeeForm.department,
        company: employeeForm.company,
        manager: employeeForm.manager,
        employment_type: employeeForm.employment_type,
        hire_date: employeeForm.hire_date || null,
        status: 'Active',
      };

      const { data, error } = await supabase
        .from('employees')
        .insert([employeeData])
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      alert('✅ Employee created successfully!');
      
      setShowEmployeeModal(false);
      setEmployeeForm({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        role: 'Trainer',
        department: 'Training',
        company: 'L4Y',
        manager: 'Ahmet Ateş',
        employment_type: 'Full-Time',
        hire_date: '',
      });
      
      loadData();
    } catch (error: any) {
      console.error('Error creating employee:', error);
      alert(`Failed to create employee: ${error.message || 'Unknown error'}`);
    }
  };

  const handleCreateProject = async () => {
    try {
      if (!projectForm.abbreviation || !projectForm.title) {
        alert('Please fill in all required fields (Abbreviation and Title)');
        return;
      }

      const projectData = {
        abbreviation: projectForm.abbreviation,
        title: projectForm.title,
        reference_number: projectForm.reference_number || '-',
      };

      const { data, error } = await supabase
        .from('projects')
        .insert([projectData])
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      alert('✅ Project created successfully!');
      
      setShowProjectModal(false);
      setProjectForm({
        abbreviation: '',
        title: '',
        reference_number: '',
      });
      
      loadData();
    } catch (error: any) {
      console.error('Error creating project:', error);
      alert(`Failed to create project: ${error.message || 'Unknown error'}`);
    }
  };

  const canEditTask = () => {
    return ['Super-Admin', 'Super-Manager', 'Admin', 'Manager'].includes(employee?.role || '');
  };

  const canDeleteTask = () => {
    return employee?.role === 'Super-Admin';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return theme.priorityHigh;
      case 'Medium': return theme.priorityMedium;
      case 'Low': return theme.priorityLow;
      default: return theme.statusNotStarted;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Not Started': return theme.statusNotStarted;
      case 'In Progress': return theme.statusInProgress;
      case 'Delayed': return theme.statusDelayed;
      case 'Done': return theme.statusDone;
      default: return theme.statusNotStarted;
    }
  };

  if (!isMounted) {
    return (
      <div className={`min-h-screen ${theme.pageBg} flex items-center justify-center`}>
        <div className={`text-2xl font-light ${theme.textPrimary}`}>Loading...</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`min-h-screen ${theme.pageBg} flex items-center justify-center`}>
        <div className={`text-2xl font-light ${theme.textPrimary}`}>Loading...</div>
      </div>
    );
  }


  return (
    <div className={`min-h-screen transition-colors duration-500 ${theme.pageBg}`}>
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />
      
      <div className="p-8">

        {(employee?.role === 'Super-Admin' || employee?.role === 'Admin' || employee?.role === 'Manager') && (
          <div className="max-w-7xl mx-auto mb-8 flex gap-4">
            <button
              onClick={() => setShowTaskModal(true)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-lg ${theme.primaryBtn}`}
            >
              + Create Task
            </button>
            
            {employee?.role === 'Super-Admin' && (
              <>
                <button
                  onClick={() => setShowEmployeeModal(true)}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-lg ${theme.primaryBtn}`}
                >
                  + Create Employee
                </button>
                <button
                  onClick={() => setShowProjectModal(true)}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-lg ${theme.primaryBtn}`}
                >
                  + Create Project
                </button>
              </>
            )}
          </div>
        )}

        {(employee?.role === 'Super-Admin' || employee?.role === 'Super-Manager' || employee?.role === 'Admin' || employee?.role === 'Manager') && (
          <div className={`max-w-7xl mx-auto mb-8 rounded-2xl p-6 ${theme.cardBg} ${theme.border} shadow-xl`}>
            <h2 className={`text-2xl font-bold mb-4 ${theme.textPrimary}`}>Filters</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(employee?.role === 'Super-Admin' || employee?.role === 'Super-Manager') && (
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Company</label>
                  <select value={selectedCompany} onChange={(e) => setSelectedCompany(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                    <option value="">All Companies</option>
                    {companies.map(company => (
                      <option key={company} value={company}>{company}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Employee</label>
                <select value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                  <option value="">All Employees</option>
                  {employees.map(emp => (
                    <option key={emp.employee_id} value={emp.employee_id}>{emp.first_name} {emp.last_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Project</label>
                <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                  <option value="">All Projects</option>
                  {projects.map(project => (
                    <option key={project.project_id} value={project.abbreviation}>
                      {project.abbreviation} - {project.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Task ID</label>
                <input type="number" value={selectedTaskId} onChange={(e) => setSelectedTaskId(e.target.value)} placeholder="Enter task ID" className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
              </div>

              <div>
                <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Due Date</label>
                <input type="date" value={selectedDueDate} onChange={(e) => setSelectedDueDate(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
              </div>

              <div>
                <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Status</label>
                <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                  <option value="">All Statuses</option>
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Delayed">Delayed</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedCompany('');
                setSelectedEmployee('');
                setSelectedProject('');
                setSelectedTaskId('');
                setSelectedDueDate('');
                setSelectedStatus('');
              }}
              className={`mt-4 px-6 py-3 rounded-xl font-semibold transition-all ${theme.secondaryBtn}`}
            >
              Clear Filters
            </button>
          </div>
        )}



        {(employee?.role === 'Super-Admin' || employee?.role === 'Super-Manager' || employee?.role === 'Admin' || employee?.role === 'Manager') && (
          <div className={`max-w-7xl mx-auto mb-8 rounded-2xl p-6 ${theme.cardBg} ${theme.border} shadow-xl`}>
            <h2 className={`text-2xl font-bold mb-4 ${theme.textPrimary}`}>Reports</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Report Period</label>
                <select value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                  <option value="this_month">This Month</option>
                  <option value="last_month">Last Month</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>

              {reportPeriod === 'custom' && (
                <>
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>From Date</label>
                    <input type="date" value={reportFromDate} onChange={(e) => setReportFromDate(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
                  </div>
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>To Date</label>
                    <input type="date" value={reportToDate} onChange={(e) => setReportToDate(e.target.value)} className={`w-full px-4 py-3 rounded-xl transition-all ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
                  </div>
                </>
              )}
            </div>

            <div className={`rounded-xl p-6 ${theme.inputBg} ${theme.border}`}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <p className={`text-sm ${theme.textSecondary} mb-2`}>Total Realized Hours</p>
                  <p className={`text-4xl font-bold ${theme.textPrimary}`}>
                    {(() => {
                      const total = calculateTotalRealizedHours();
                      const hours = Math.floor(total / 60);
                      const mins = total % 60;
                      return `${hours}h ${mins}m`;
                    })()}
                  </p>
                  <p className={`text-xs ${theme.textTertiary} mt-1`}>
                    ({calculateTotalRealizedHours()} minutes)
                  </p>
                </div>

                <div className="text-center">
                  <p className={`text-sm ${theme.textSecondary} mb-2`}>Total Expected Hours</p>
                  <p className={`text-4xl font-bold ${theme.textPrimary}`}>
                    {(() => {
                      const total = calculateTotalExpectedHours();
                      const hours = Math.floor(total / 60);
                      const mins = total % 60;
                      return `${hours}h ${mins}m`;
                    })()}
                  </p>
                  <p className={`text-xs ${theme.textTertiary} mt-1`}>
                    ({calculateTotalExpectedHours()} minutes)
                  </p>
                </div>

                <div className="text-center">
                  <p className={`text-sm ${theme.textSecondary} mb-2`}>Variance</p>
                  <p className={`text-4xl font-bold ${
                    (() => {
                      const variance = calculateTotalRealizedHours() - calculateTotalExpectedHours();
                      return variance > 0 ? 'text-orange-600' : variance < 0 ? 'text-green-600' : theme.textPrimary;
                    })()
                  }`}>
                    {(() => {
                      const variance = calculateTotalRealizedHours() - calculateTotalExpectedHours();
                      const hours = Math.floor(Math.abs(variance) / 60);
                      const mins = Math.abs(variance) % 60;
                      return `${variance > 0 ? '+' : variance < 0 ? '-' : ''}${hours}h ${mins}m`;
                    })()}
                  </p>
                  <p className={`text-xs ${theme.textTertiary} mt-1`}>
                    {(() => {
                      const variance = calculateTotalRealizedHours() - calculateTotalExpectedHours();
                      return `${variance > 0 ? 'Over' : variance < 0 ? 'Under' : 'On'} estimate`;
                    })()}
                  </p>
                </div>
              </div>

              {filteredTasks.length > 0 && (
                <div className="mt-6 pt-6 border-t border-blue-200">
                  <p className={`text-sm ${theme.textSecondary} mb-2`}>Applied Filters:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedCompany && (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${theme.inputBg} ${theme.textPrimary} border ${theme.border}`}>
                        Company: {selectedCompany}
                      </span>
                    )}
                    {selectedEmployee && (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${theme.inputBg} ${theme.textPrimary} border ${theme.border}`}>
                        Employee: {employees.find(e => e.employee_id === parseInt(selectedEmployee))?.first_name} {employees.find(e => e.employee_id === parseInt(selectedEmployee))?.last_name}
                      </span>
                    )}
                    {selectedProject && (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${theme.inputBg} ${theme.textPrimary} border ${theme.border}`}>
                        Project: {selectedProject}
                      </span>
                    )}
                    {reportPeriod === 'this_month' && (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${theme.inputBg} ${theme.textPrimary} border ${theme.border}`}>
                        Period: This Month
                      </span>
                    )}
                    {reportPeriod === 'last_month' && (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${theme.inputBg} ${theme.textPrimary} border ${theme.border}`}>
                        Period: Last Month
                      </span>
                    )}
                    {reportPeriod === 'custom' && reportFromDate && reportToDate && (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${theme.inputBg} ${theme.textPrimary} border ${theme.border}`}>
                        Period: {new Date(reportFromDate).toLocaleDateString()} - {new Date(reportToDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto">
          <h2 className={`text-3xl font-bold mb-6 ${theme.textPrimary}`}>Tasks ({filteredTasks.length})</h2>
          
          <div className="space-y-4">
            {filteredTasks.length === 0 ? (
              <div className={`rounded-2xl p-8 text-center ${theme.cardBg} ${theme.border} shadow-xl`}>
                <p className={`text-lg ${theme.textSecondary}`}>No tasks found</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div key={task.task_id} className={`rounded-2xl p-6 ${theme.cardBg} ${theme.border} shadow-lg hover:shadow-xl transition-all`}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className={`text-xl font-semibold mb-1 ${theme.textPrimary}`}>{task.task_title}</h3>
                      <p className={`text-sm ${theme.textSecondary}`}>Task ID: #{task.task_id} | {task.employees.first_name} {task.employees.last_name} | {task.employees.company}</p>
                    </div>
                    <div className="flex gap-2 items-center">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getPriorityColor(task.priority)}`}>{task.priority}</span>
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(task.status)}`}>{task.status}</span>
                    </div>
                  </div>

                  {task.task_description && (
                    <p className={`mb-4 ${theme.textSecondary}`}>{task.task_description}</p>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className={`text-xs ${theme.textTertiary} mb-1`}>Project</p>
                      <p className={`text-sm font-medium ${theme.textPrimary}`}>{task.project}</p>
                    </div>
                    <div>
                      <p className={`text-xs ${theme.textTertiary} mb-1`}>Start Date</p>
                      <p className={`text-sm font-medium ${theme.textPrimary}`}>{task.start_date ? new Date(task.start_date).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div>
                      <p className={`text-xs ${theme.textTertiary} mb-1`}>Due Date</p>
                      <p className={`text-sm font-medium ${theme.textPrimary}`}>{task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div>
                      <p className={`text-xs ${theme.textTertiary} mb-1`}>Progress</p>
                      <div className="flex items-center gap-2">
                        <div className={`flex-1 h-2 rounded-full ${theme.progressBg}`}>
                          <div className={`h-full rounded-full ${theme.progressFill}`} style={{ width: `${task.progress_percent}%` }} />
                        </div>
                        <span className={`text-sm font-medium ${theme.textPrimary}`}>{task.progress_percent}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex gap-4 text-sm">
                      <div>
                        <span className={theme.textSecondary}>Expected: </span>
                        <span className={`font-medium ${theme.textPrimary}`}>{task.expected_mins ? `${task.expected_mins} mins` : 'N/A'}</span>
                      </div>
                      <div>
                        <span className={theme.textSecondary}>Realized: </span>
                        <span className={`font-medium ${theme.textPrimary}`}>{task.realized_mins ? `${task.realized_mins} mins` : 'N/A'}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {canEditTask() && (
                        <button onClick={() => handleEditTask(task)} className={`px-4 py-2 rounded-lg font-semibold transition-all ${theme.primaryBtn}`}>Edit</button>
                      )}
                      {canDeleteTask() && (
                        <button onClick={() => handleDeleteTask(task.task_id)} className={`px-4 py-2 rounded-lg font-semibold transition-all ${theme.dangerBtn}`}>Delete</button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>



        {showTaskModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowTaskModal(false)}>
            <div className={`rounded-2xl p-8 ${theme.cardBg} ${theme.border} shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
              <h2 className={`text-3xl font-bold mb-6 ${theme.textPrimary}`}>Create New Task</h2>
              <div className="space-y-4">
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Assign To *</label>
                  <select value={taskForm.employee_id} onChange={(e) => setTaskForm({...taskForm, employee_id: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required>
                    <option value="">Select Employee</option>
                    {employees.map(emp => (<option key={emp.employee_id} value={emp.employee_id}>{emp.first_name} {emp.last_name}</option>))}
                  </select>
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Project *</label>
                  <select value={taskForm.project} onChange={(e) => setTaskForm({...taskForm, project: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required>
                    <option value="">Select Project</option>
                    {projects.map(project => (
                      <option key={project.project_id} value={project.abbreviation}>
                        {project.abbreviation} - {project.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Task Title *</label>
                  <input type="text" value={taskForm.task_title} onChange={(e) => setTaskForm({...taskForm, task_title: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Description</label>
                  <textarea value={taskForm.task_description} onChange={(e) => setTaskForm({...taskForm, task_description: e.target.value})} rows={3} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Priority</label>
                    <select value={taskForm.priority} onChange={(e) => setTaskForm({...taskForm, priority: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Status</label>
                    <select value={taskForm.status} onChange={(e) => setTaskForm({...taskForm, status: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Delayed">Delayed</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Start Date</label>
                    <input type="date" value={taskForm.start_date} onChange={(e) => setTaskForm({...taskForm, start_date: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
                  </div>
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Due Date *</label>
                    <input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm({...taskForm, due_date: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />
                  </div>
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Expected Time (minutes)</label>
                  <input type="number" value={taskForm.expected_mins} onChange={(e) => setTaskForm({...taskForm, expected_mins: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} min="0" />
                </div>
                <div className="flex gap-4 mt-6">
                  <button onClick={handleCreateTask} className={`flex-1 py-3 rounded-xl font-semibold ${theme.primaryBtn}`}>Create Task</button>
                  <button onClick={() => setShowTaskModal(false)} className={`flex-1 py-3 rounded-xl font-semibold ${theme.secondaryBtn}`}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showEditTaskModal && editingTask && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowEditTaskModal(false)}>
            <div className={`rounded-2xl p-8 ${theme.cardBg} ${theme.border} shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
              <h2 className={`text-3xl font-bold mb-6 ${theme.textPrimary}`}>Edit Task #{editingTask.task_id}</h2>
              <div className="space-y-4">
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Assign To *</label>
                  <select value={editTaskForm.employee_id} onChange={(e) => setEditTaskForm({...editTaskForm, employee_id: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required>
                    <option value="">Select Employee</option>
                    {employees.map(emp => (<option key={emp.employee_id} value={emp.employee_id}>{emp.first_name} {emp.last_name}</option>))}
                  </select>
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Project *</label>
                  <select value={editTaskForm.project} onChange={(e) => setEditTaskForm({...editTaskForm, project: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required>
                    <option value="">Select Project</option>
                    {projects.map(project => (
                      <option key={project.project_id} value={project.abbreviation}>
                        {project.abbreviation} - {project.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Task Title *</label>
                  <input type="text" value={editTaskForm.task_title} onChange={(e) => setEditTaskForm({...editTaskForm, task_title: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Description</label>
                  <textarea value={editTaskForm.task_description} onChange={(e) => setEditTaskForm({...editTaskForm, task_description: e.target.value})} rows={3} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Priority</label>
                    <select value={editTaskForm.priority} onChange={(e) => setEditTaskForm({...editTaskForm, priority: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Status</label>
                    <select value={editTaskForm.status} onChange={(e) => setEditTaskForm({...editTaskForm, status: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Delayed">Delayed</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Progress (%)</label>
                  <input type="number" value={editTaskForm.progress_percent} onChange={(e) => setEditTaskForm({...editTaskForm, progress_percent: parseInt(e.target.value) || 0})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} min="0" max="100" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Start Date</label>
                    <input type="date" value={editTaskForm.start_date} onChange={(e) => setEditTaskForm({...editTaskForm, start_date: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />
                  </div>
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Due Date *</label>
                    <input type="date" value={editTaskForm.due_date} onChange={(e) => setEditTaskForm({...editTaskForm, due_date: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Expected Time (minutes)</label>
                    <input type="number" value={editTaskForm.expected_mins} onChange={(e) => setEditTaskForm({...editTaskForm, expected_mins: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} min="0" />
                  </div>
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Realized Time (minutes)</label>
                    <input type="number" value={editTaskForm.realized_mins} onChange={(e) => setEditTaskForm({...editTaskForm, realized_mins: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} min="0" />
                  </div>
                </div>
                <div className="flex gap-4 mt-6">
                  <button onClick={handleUpdateTask} className={`flex-1 py-3 rounded-xl font-semibold ${theme.primaryBtn}`}>Update Task</button>
                  <button onClick={() => setShowEditTaskModal(false)} className={`flex-1 py-3 rounded-xl font-semibold ${theme.secondaryBtn}`}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}


        {showEmployeeModal && (           <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowEmployeeModal(false)}>             <div className={`rounded-2xl p-8 ${theme.cardBg} ${theme.border} shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>               <h2 className={`text-3xl font-bold mb-6 ${theme.textPrimary}`}>Create New Employee</h2>               <div className="space-y-4">                 <div className="grid grid-cols-2 gap-4">                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>First Name *</label>                     <input type="text" value={employeeForm.first_name} onChange={(e) => setEmployeeForm({...employeeForm, first_name: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />                   </div>                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Last Name *</label>                     <input type="text" value={employeeForm.last_name} onChange={(e) => setEmployeeForm({...employeeForm, last_name: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />                   </div>                 </div>                 <div>                   <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Email *</label>                   <input type="email" value={employeeForm.email} onChange={(e) => setEmployeeForm({...employeeForm, email: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />                 </div>                 <div>                   <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Phone Number</label>                   <input type="tel" value={employeeForm.phone_number} onChange={(e) => setEmployeeForm({...employeeForm, phone_number: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />                 </div>                 <div className="grid grid-cols-2 gap-4">                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Role</label>                     <select value={employeeForm.role} onChange={(e) => setEmployeeForm({...employeeForm, role: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>                       <option value="Super-Admin">Super-Admin</option>                       <option value="Super-Manager">Super-Manager</option>                       <option value="Admin">Admin</option>                       <option value="Manager">Manager</option>                       <option value="Trainer">Trainer</option>                       <option value="Social Media Content Creator">Social Media Content Creator</option>                       <option value="Project Manager">Project Manager</option>                     </select>                   </div>                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Department</label>                     <select value={employeeForm.department} onChange={(e) => setEmployeeForm({...employeeForm, department: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>                       <option value="Management">Management</option>                       <option value="Project Management">Project Management</option>                       <option value="Social Media">Social Media</option>                       <option value="Training">Training</option>                     </select>                   </div>                 </div>                 <div className="grid grid-cols-2 gap-4">                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Company</label>                     <select value={employeeForm.company} onChange={(e) => setEmployeeForm({...employeeForm, company: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>                       <option value="L4Y">L4Y</option>                       <option value="MAT">MAT</option>                       <option value="ArtWN">ArtWN</option>                       <option value="AAN">AAN</option>                     </select>                   </div>                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Manager</label>                     <select value={employeeForm.manager} onChange={(e) => setEmployeeForm({...employeeForm, manager: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>                       <option value="Ahmet Ateş">Ahmet Ateş</option>                       <option value="Selin Selim">Selin Selim</option>                     </select>                   </div>                 </div>                 <div className="grid grid-cols-2 gap-4">                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Employment Type</label>                     <select value={employeeForm.employment_type} onChange={(e) => setEmployeeForm({...employeeForm, employment_type: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>                       <option value="Full-Time">Full-Time</option>                       <option value="Part-Time">Part-Time</option>                       <option value="Contract">Contract</option>                       <option value="Intern">Intern</option>                     </select>                   </div>                   <div>                     <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Hire Date</label>                     <input type="date" value={employeeForm.hire_date} onChange={(e) => setEmployeeForm({...employeeForm, hire_date: e.target.value})} className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />                   </div>                 </div>                 <div className="flex gap-4 mt-6">                   <button onClick={handleCreateEmployee} className={`flex-1 py-3 rounded-xl font-semibold ${theme.primaryBtn}`}>Create Employee</button>                   <button onClick={() => setShowEmployeeModal(false)} className={`flex-1 py-3 rounded-xl font-semibold ${theme.secondaryBtn}`}>Cancel</button>                 </div>               </div>             </div>           </div>         )}          {showProjectModal && (           <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowProjectModal(false)}>             <div className={`rounded-2xl p-8 ${theme.cardBg} ${theme.border} shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>               <h2 className={`text-3xl font-bold mb-6 ${theme.textPrimary}`}>Create New Project</h2>               <div className="space-y-4">                 <div>                   <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Abbreviation *</label>                   <input type="text" value={projectForm.abbreviation} onChange={(e) => setProjectForm({...projectForm, abbreviation: e.target.value})} placeholder="e.g., L4Y Projects" className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />                 </div>                 <div>                   <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Title *</label>                   <input type="text" value={projectForm.title} onChange={(e) => setProjectForm({...projectForm, title: e.target.value})} placeholder="e.g., Social Media" className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} required />                 </div>                 <div>                   <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Reference Number</label>                   <input type="text" value={projectForm.reference_number} onChange={(e) => setProjectForm({...projectForm, reference_number: e.target.value})} placeholder="e.g., 2024-1-DE02-KA210-VET-000251001 or -" className={`w-full px-4 py-3 rounded-xl ${theme.inputBg} ${theme.border} ${theme.textPrimary} ${theme.placeholder} ${theme.focusBorder} focus:outline-none focus:ring-2 focus:ring-blue-500/20`} />                 </div>                 <div className="flex gap-4 mt-6">                   <button onClick={handleCreateProject} className={`flex-1 py-3 rounded-xl font-semibold ${theme.primaryBtn}`}>Create Project</button>                   <button onClick={() => setShowProjectModal(false)} className={`flex-1 py-3 rounded-xl font-semibold ${theme.secondaryBtn}`}>Cancel</button>                 </div>               </div>             </div>           </div>         )}       </div>     </div>   ); }