import React, { useEffect, useMemo, useState } from "react";

import {
  Check,
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  Moon,
  Sun,
  Plus,
  Search,
  Bell,
  Clock,
  Play,
  TrendingUp,
  MoreVertical,
  Trash2,
  Pencil,
  X,
  LogOut,
  User,
  CheckCircle2,
  ArrowRight,
  Target,
  Lock,
  Mail,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Circle
} from "lucide-react";

const readStorage = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getToday = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

const getTaskStorageKey = (email) => {
  return `taskit_tasks_${email}`;
};

const initialForm = () => ({
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
  category: "Personal",
  date: getToday()
});

const navigation = [
  {
    name: "Dashboard",
    icon: LayoutDashboard
  },
  {
    name: "My Tasks",
    icon: ListTodo
  },
  {
    name: "Calendar",
    icon: CalendarDays
  },
  {
    name: "Insights",
    icon: ChartNoAxesCombined
  },
  {
    name: "Settings",
    icon: Settings
  }
];

function App() {
  const [accounts, setAccounts] = useState(() =>
    readStorage("taskit_accounts", [])
  );

  const [user, setUser] = useState(() =>
    readStorage("taskit_user", null)
  );

  const [tasks, setTasks] = useState(() =>
    user
      ? readStorage(getTaskStorageKey(user.email), [])
      : []
  );

  const [activePage, setActivePage] = useState("Dashboard");

  const [darkMode, setDarkMode] = useState(() =>
    readStorage("taskit_dark", false)
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [menuTask, setMenuTask] = useState(null);

  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");

  const [showNotifications, setShowNotifications] = useState(false);

  const [currentMonth, setCurrentMonth] = useState(new Date());

  const [form, setForm] = useState(initialForm());

  const [greeting, setGreeting] = useState(getGreeting());

  useEffect(() => {
    const interval = setInterval(() => {
      setGreeting(getGreeting());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    saveStorage("taskit_accounts", accounts);
  }, [accounts]);

  useEffect(() => {
    saveStorage("taskit_user", user);
  }, [user]);

  useEffect(() => {
    if (user) {
      saveStorage(getTaskStorageKey(user.email), tasks);
    }
  }, [tasks, user]);

  useEffect(() => {
    saveStorage("taskit_dark", darkMode);
  }, [darkMode]);

  const completed = tasks.filter(
    task => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    task => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    task => task.status === "In Progress"
  ).length;

  const total = tasks.length;

  const progress = total
    ? Math.round((completed / total) * 100)
    : 0;

  const todayTasks = tasks.filter(
    task => task.date === getToday()
  );

  const upcomingTasks = tasks.filter(
    task =>
      task.date >= getToday() &&
      task.status !== "Completed"
  );

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        const matchesSearch =
          task.title.toLowerCase().includes(search.toLowerCase()) ||
          task.category.toLowerCase().includes(search.toLowerCase()) ||
          task.description.toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
          filter === "All" || task.status === filter;

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [tasks, search, filter]);

  const updateForm = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const openAddModal = () => {
    setEditingTask(null);
    setForm(initialForm());
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);

    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      category: task.category,
      date: task.date
    });

    setMenuTask(null);
    setShowModal(true);
  };

  const saveTask = (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      return;
    }

    if (editingTask) {
      setTasks(previous =>
        previous.map(task =>
          task.id === editingTask.id
            ? {
                ...task,
                ...form,
                title: form.title.trim()
              }
            : task
        )
      );
    } else {
      const newTask = {
        ...form,
        id: crypto.randomUUID(),
        title: form.title.trim(),
        createdAt: new Date().toISOString()
      };

      setTasks(previous => [...previous, newTask]);
    }

    setShowModal(false);
    setEditingTask(null);
    setForm(initialForm());
  };

  const toggleComplete = (id) => {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? {
              ...task,
              status:
                task.status === "Completed"
                  ? "Pending"
                  : "Completed"
            }
          : task
      )
    );
  };

  const changeStatus = (id, status) => {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, status }
          : task
      )
    );

    setMenuTask(null);
  };

  const deleteTask = (id) => {
    setTasks(previous =>
      previous.filter(task => task.id !== id)
    );

    setMenuTask(null);
  };

  const authenticate = (event) => {
    event.preventDefault();

    const data = new FormData(event.target);

    const name = data.get("name")?.trim();
    const email = data.get("email")?.trim().toLowerCase();
    const password = data.get("password");

    if (!email || !password) {
      setAuthError("Please fill in all required fields.");
      return;
    }

    if (authMode === "signup") {
      if (!name) {
        setAuthError("Please enter your full name.");
        return;
      }

      if (password.length < 6) {
        setAuthError("Password must contain at least 6 characters.");
        return;
      }

      if (accounts.some(account => account.email === email)) {
        setAuthError("This email is already registered.");
        return;
      }

      const newAccount = {
        name,
        email,
        password
      };

      setAccounts(previous => [...previous, newAccount]);

      setTasks([]);
      setUser({
        name,
        email
      });

      setAuthError("");
      setActivePage("Dashboard");
      return;
    }

    const account = accounts.find(
      account =>
        account.email === email &&
        account.password === password
    );

    if (!account) {
      setAuthError("Incorrect email or password.");
      return;
    }

    setTasks(
      readStorage(getTaskStorageKey(email), [])
    );

    setUser({
      name: account.name,
      email: account.email
    });

    setAuthError("");
    setActivePage("Dashboard");
  };

  const logout = () => {
    setUser(null);
    setTasks([]);
    setActivePage("Dashboard");
    setSearch("");
    setFilter("All");
    setAuthMode("login");
  };

  const changeMonth = (direction) => {
    setCurrentMonth(previous =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      )
    );
  };

  const notifications = tasks.filter(
    task =>
      task.status !== "Completed" &&
      task.date < getToday()
  );

  if (!user) {
    return (
      <div className={`auth-page ${darkMode ? "dark" : ""}`}>
        <div className="auth-card">

          <div className="brand auth-brand">
            <span className="brand-icon">
              <Check size={27} />
            </span>
            Taskit
          </div>

          <div className="auth-heading">
            <h1>
              {authMode === "login"
                ? "Welcome back!"
                : "Create your account"}
            </h1>

            <p>
              {authMode === "login"
                ? "Sign in to continue managing your tasks."
                : "Start organizing your day with Taskit."}
            </p>
          </div>

          <form onSubmit={authenticate}>

            {authMode === "signup" && (
              <label>
                Full Name

                <div className="input-wrapper">
                  <User size={19} />

                  <input
                    name="name"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </label>
            )}

            <label>
              Email Address

              <div className="input-wrapper">
                <Mail size={19} />

                <input
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </label>

            <label>
              Password

              <div className="input-wrapper">
                <Lock size={19} />

                <input
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  minLength="6"
                  required
                />
              </div>
            </label>

            {authError && (
              <div className="auth-error">
                <AlertCircle size={17} />
                {authError}
              </div>
            )}

            <button className="primary-button auth-submit">
              {authMode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>

          </form>

          <div className="auth-switch">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "signup" : "login"
                );

                setAuthError("");
              }}
            >
              {authMode === "login"
                ? "Sign Up"
                : "Sign In"}
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>

      <aside className="sidebar">

        <div className="brand">
          <span className="brand-icon">
            <Check size={27} />
          </span>
          Taskit
        </div>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setSearch("");
                  setFilter("All");
                }}
              >
                <Icon size={22} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode
              ? <Sun size={21} />
              : <Moon size={21} />}

            <span>
              {darkMode ? "Light Mode" : "Dark Mode"}
            </span>

            <span className={`switch ${darkMode ? "on" : ""}`}>
              <span />
            </span>
          </button>

          <div className="profile">

            <div className="avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{user.name}</strong>
              <small>Taskit Member</small>
            </div>

            <button
              className="icon-button"
              onClick={logout}
              title="Sign out"
            >
              <LogOut size={19} />
            </button>

          </div>

        </div>

      </aside>

      <main className="main">

        <header className="topbar">

          <div className="search-box">
            <Search size={22} />

            <input
              placeholder="Search tasks..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={17} />
              </button>
            )}
          </div>

          <div className="top-actions">

            <div className="notification-wrapper">
              <button
                className="notification"
                onClick={() =>
                  setShowNotifications(!showNotifications)
                }
              >
                <Bell size={24} />

                {notifications.length > 0 && (
                  <span />
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <h3>Notifications</h3>

                  {notifications.length === 0 ? (
                    <p>No overdue tasks. You're all caught up!</p>
                  ) : (
                    notifications.map(task => (
                      <div key={task.id}>
                        <AlertCircle size={17} />
                        <span>{task.title} is overdue.</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              className="primary-button new-task"
              onClick={openAddModal}
            >
              <Plus size={21} />
              New Task
            </button>

          </div>

        </header>

        {activePage === "Dashboard" && (
          <>

            <section className="welcome">

              <h1>
                {greeting}, {user.name.split(" ")[0]}
              </h1>

              <p>Stay organized. Stay productive.</p>

              <div className="welcome-line" />

            </section>

            <section className="stats-grid">

              <StatCard
                icon={<Check />}
                label="Total Tasks"
                value={total}
                color="mint"
              />

              <StatCard
                icon={<Play />}
                label="In Progress"
                value={inProgress}
                color="blue"
              />

              <StatCard
                icon={<Clock />}
                label="Pending"
                value={pending}
                color="orange"
              />

              <StatCard
                icon={<TrendingUp />}
                label="Progress"
                value={`${progress}%`}
                color="purple"
              />

            </section>

            <section className="dashboard-grid">

              <div className="panel tasks-panel">

                <div className="panel-heading">
                  <h2>Your Tasks</h2>

                  <button
                    onClick={() => setActivePage("My Tasks")}
                  >
                    View all
                    <ArrowRight size={19} />
                  </button>
                </div>

                {filteredTasks.length === 0 ? (
                  <EmptyState onAdd={openAddModal} />
                ) : (
                  filteredTasks.slice(0, 5).map(task => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onComplete={toggleComplete}
                      onEdit={openEditModal}
                      onDelete={deleteTask}
                      menuTask={menuTask}
                      setMenuTask={setMenuTask}
                      onStatusChange={changeStatus}
                    />
                  ))
                )}

              </div>

              <div className="reminder-card">

                <div className="reminder-heading">
                  <CalendarDays size={27} />
                  <h2>Daily Reminder</h2>
                </div>

                <p>
                  Small steps create
                  <br />
                  big changes.
                </p>

                <div className="reminder-bottom">
                  <span>Today's tasks</span>
                  <strong>{todayTasks.length}</strong>
                </div>

              </div>

            </section>

            <section className="panel progress-panel">

              <div className="progress-heading">

                <div>
                  <h2>Your Progress</h2>
                  <p>Track your daily accomplishments.</p>
                </div>

                <strong>{progress}%</strong>

              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="progress-footer">
                {completed} completed · {total - completed} remaining
              </div>

            </section>

          </>
        )}

        {activePage === "My Tasks" && (
          <section className="page-section">

            <div className="page-heading">

              <div>
                <h1>My Tasks</h1>
                <p>Manage and organize all your activities.</p>
              </div>

              <button
                className="primary-button"
                onClick={openAddModal}
              >
                <Plus size={20} />
                Add Task
              </button>

            </div>

            <div className="filter-bar">

              {["All", "Pending", "In Progress", "Completed"].map(item => (
                <button
                  key={item}
                  className={filter === item ? "filter-active" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}

            </div>

            <div className="panel all-tasks">

              {filteredTasks.length === 0 ? (
                <EmptyState onAdd={openAddModal} />
              ) : (
                filteredTasks.map(task => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onComplete={toggleComplete}
                    onEdit={openEditModal}
                    onDelete={deleteTask}
                    menuTask={menuTask}
                    setMenuTask={setMenuTask}
                    onStatusChange={changeStatus}
                  />
                ))
              )}

            </div>

          </section>
        )}

        {activePage === "Calendar" && (
          <section className="page-section">

            <div className="page-heading">
              <div>
                <h1>Calendar</h1>
                <p>Keep track of your tasks and deadlines.</p>
              </div>
            </div>

            <div className="panel calendar-panel">

              <div className="calendar-header">

                <h2>
                  {currentMonth.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric"
                  })}
                </h2>

                <div>
                  <button onClick={() => changeMonth(-1)}>
                    <ChevronLeft size={21} />
                  </button>

                  <button onClick={() => changeMonth(1)}>
                    <ChevronRight size={21} />
                  </button>
                </div>

              </div>

              <Calendar
                tasks={tasks}
                currentMonth={currentMonth}
              />

            </div>

            <div className="panel upcoming-panel">

              <h2>Upcoming Tasks</h2>

              {upcomingTasks.length === 0 ? (
                <EmptyState onAdd={openAddModal} />
              ) : (
                upcomingTasks
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map(task => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onComplete={toggleComplete}
                      onEdit={openEditModal}
                      onDelete={deleteTask}
                      menuTask={menuTask}
                      setMenuTask={setMenuTask}
                      onStatusChange={changeStatus}
                    />
                  ))
              )}

            </div>

          </section>
        )}

        {activePage === "Insights" && (
          <section className="page-section">

            <div className="page-heading">
              <div>
                <h1>Insights</h1>
                <p>Understand your productivity.</p>
              </div>
            </div>

            <section className="stats-grid">

              <StatCard
                icon={<ListTodo />}
                label="Total Tasks"
                value={total}
                color="mint"
              />

              <StatCard
                icon={<CheckCircle2 />}
                label="Completed"
                value={completed}
                color="blue"
              />

              <StatCard
                icon={<Clock />}
                label="Pending"
                value={pending}
                color="orange"
              />

              <StatCard
                icon={<Target />}
                label="Completion Rate"
                value={`${progress}%`}
                color="purple"
              />

            </section>

            <div className="insights-grid">

              <div className="panel insight-card">

                <h2>Task Status</h2>

                <InsightRow
                  label="Completed"
                  value={completed}
                  total={total}
                  color="#168574"
                />

                <InsightRow
                  label="In Progress"
                  value={inProgress}
                  total={total}
                  color="#3984d8"
                />

                <InsightRow
                  label="Pending"
                  value={pending}
                  total={total}
                  color="#e3a347"
                />

              </div>

              <div className="panel insight-card">

                <h2>Priority Breakdown</h2>

                {["High", "Medium", "Low"].map(priority => {
                  const count = tasks.filter(
                    task => task.priority === priority
                  ).length;

                  return (
                    <InsightRow
                      key={priority}
                      label={`${priority} Priority`}
                      value={count}
                      total={total}
                      color={
                        priority === "High"
                          ? "#d35e6d"
                          : priority === "Medium"
                            ? "#e3a347"
                            : "#168574"
                      }
                    />
                  );
                })}

              </div>

            </div>

            <div className="panel productivity-panel">

              <h2>Productivity Summary</h2>

              <div className="summary-grid">

                <div>
                  <span>Total Tasks</span>
                  <strong>{total}</strong>
                </div>

                <div>
                  <span>Completed Tasks</span>
                  <strong>{completed}</strong>
                </div>

                <div>
                  <span>Remaining Tasks</span>
                  <strong>{total - completed}</strong>
                </div>

                <div>
                  <span>Overdue Tasks</span>
                  <strong>{notifications.length}</strong>
                </div>

              </div>

            </div>

          </section>
        )}

        {activePage === "Settings" && (
          <section className="page-section">

            <div className="page-heading">
              <div>
                <h1>Settings</h1>
                <p>Manage your account and preferences.</p>
              </div>
            </div>

            <div className="panel settings-panel">

              <h2>Profile Information</h2>

              <div className="settings-profile">

                <div className="avatar large">
                  {user.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                </div>

              </div>

              <div className="settings-divider" />

              <h2>Appearance</h2>

              <div className="setting-row">

                <div>
                  <strong>Dark Mode</strong>
                  <p>Change the appearance of Taskit.</p>
                </div>

                <button
                  className={`switch-button ${
                    darkMode ? "enabled" : ""
                  }`}
                  onClick={() => setDarkMode(!darkMode)}
                >
                  <span />
                </button>

              </div>

              <div className="settings-divider" />

              <h2>Account</h2>

              <button
                className="logout-button"
                onClick={logout}
              >
                <LogOut size={18} />
                Sign Out
              </button>

            </div>

          </section>
        )}

      </main>

      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >

          <div
            className="modal"
            onClick={event => event.stopPropagation()}
          >

            <div className="modal-heading">

              <div>
                <h2>
                  {editingTask ? "Edit Task" : "Create New Task"}
                </h2>

                <p>Fill in the details of your task.</p>
              </div>

              <button onClick={() => setShowModal(false)}>
                <X size={22} />
              </button>

            </div>

            <form onSubmit={saveTask}>

              <label>
                Task Title

                <input
                  name="title"
                  value={form.title}
                  onChange={updateForm}
                  placeholder="Enter your task title"
                  required
                  autoFocus
                />
              </label>

              <label>
                Description

                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateForm}
                  placeholder="Describe your task..."
                  rows="3"
                />
              </label>

              <div className="form-row">

                <label>
                  Priority

                  <select
                    name="priority"
                    value={form.priority}
                    onChange={updateForm}
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </label>

                <label>
                  Status

                  <select
                    name="status"
                    value={form.status}
                    onChange={updateForm}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </label>

              </div>

              <div className="form-row">

                <label>
                  Category

                  <select
                    name="category"
                    value={form.category}
                    onChange={updateForm}
                  >
                    <option>Personal</option>
                    <option>Work</option>
                    <option>Study</option>
                    <option>Health</option>
                    <option>Shopping</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Due Date

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={updateForm}
                    required
                  />
                </label>

              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  className="primary-button"
                  type="submit"
                >
                  {editingTask
                    ? "Save Changes"
                    : "Create Task"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">

      <div className={`stat-icon ${color}`}>
        {icon}
      </div>

      <p>{label}</p>

      <h2>{value}</h2>

    </div>
  );
}

function TaskRow({
  task,
  onComplete,
  onEdit,
  onDelete,
  menuTask,
  setMenuTask,
  onStatusChange
}) {
  const priorityClass = task.priority.toLowerCase();

  return (
    <div className="task-row">

      <button
        className={`task-check ${
          task.status === "Completed" ? "checked" : ""
        }`}
        onClick={() => onComplete(task.id)}
        title="Toggle completion"
      >
        {task.status === "Completed" && (
          <Check size={18} />
        )}
      </button>

      <div
        className={`task-title ${
          task.status === "Completed" ? "strike" : ""
        }`}
      >
        <span>{task.title}</span>
        <small>{task.category}</small>
      </div>

      <span className={`priority ${priorityClass}`}>
        {task.priority}
      </span>

      <span className="task-date">
        <CalendarDays size={17} />

        {new Date(
          task.date + "T00:00:00"
        ).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })}
      </span>

      <div className="task-menu-wrapper">

        <button
          className="icon-button"
          onClick={() =>
            setMenuTask(
              menuTask === task.id ? null : task.id
            )
          }
        >
          <MoreVertical size={20} />
        </button>

        {menuTask === task.id && (
          <div className="dropdown">

            <button onClick={() => onEdit(task)}>
              <Pencil size={15} />
              Edit
            </button>

            {task.status !== "Completed" && (
              <button
                onClick={() =>
                  onStatusChange(task.id, "In Progress")
                }
              >
                <Play size={15} />
                In Progress
              </button>
            )}

            <button
              onClick={() => onDelete(task.id)}
              className="delete-action"
            >
              <Trash2 size={15} />
              Delete
            </button>

          </div>
        )}

      </div>

    </div>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="empty-state">

      <div className="empty-icon">
        <ListTodo size={38} />
      </div>

      <h3>No tasks yet</h3>

      <p>
        Your task list is empty. Add your first task to get started.
      </p>

      <button
        className="primary-button"
        onClick={onAdd}
      >
        <Plus size={18} />
        Create Your First Task
      </button>

    </div>
  );
}

function InsightRow({ label, value, total, color }) {
  const percentage = total
    ? (value / total) * 100
    : 0;

  return (
    <div className="insight-row">

      <div className="insight-label">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${percentage}%`,
            background: color
          }}
        />
      </div>

    </div>
  );
}

function Calendar({ tasks, currentMonth }) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const dates = [];

  for (let i = 0; i < firstDay; i++) {
    dates.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    dates.push(day);
  }

  return (
    <div className="calendar-grid">

      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
        <div className="calendar-day-name" key={day}>
          {day}
        </div>
      ))}

      {dates.map((day, index) => {
        if (!day) {
          return (
            <div
              className="calendar-date empty-date"
              key={`empty-${index}`}
            />
          );
        }

        const date =
          `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const dayTasks = tasks.filter(
          task => task.date === date
        );

        const isToday = date === getToday();

        return (
          <div
            className={`calendar-date ${
              isToday ? "today" : ""
            }`}
            key={date}
          >

            <span>{day}</span>

            {dayTasks.map(task => (
              <div
                key={task.id}
                className={`calendar-task ${task.priority.toLowerCase()}`}
                title={task.title}
              >
                {task.title}
              </div>
            ))}

          </div>
        );
      })}

    </div>
  );
}

export default App;