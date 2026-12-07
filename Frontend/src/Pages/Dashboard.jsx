import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Car, Wrench, CircleDollarSign, Plus, AlertCircle, ChevronRight, Clock,
  TrendingUp, AlertTriangle, CheckCircle2, PackageSearch, CalendarClock, UserX, Hourglass
} from 'lucide-react';
import API from '../api';

const BRAND = '#BC0202';
const lkr = (n, d = 2) =>
  `LKR ${Number(n).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d })}`;

const STATUSES = ['Pending Inspection', 'In Progress', 'Awaiting Parts', 'Ready for Pickup', 'Completed'];
const STATUS_STYLE = {
  'Pending Inspection': { pill: 'bg-rose-50 text-rose-800 ring-rose-200', dot: 'bg-rose-500' },
  'In Progress': { pill: 'bg-sky-50 text-sky-800 ring-sky-200', dot: 'bg-sky-500' },
  'Awaiting Parts': { pill: 'bg-amber-50 text-amber-800 ring-amber-200', dot: 'bg-amber-500' },
  'Ready for Pickup': { pill: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
  Completed: { pill: 'bg-slate-800 text-white ring-slate-800', dot: 'bg-slate-300' }
};

const ALERT_STYLE = {
  critical: { bar: 'bg-red-500', chip: 'bg-red-100 text-red-700' },
  warning: { bar: 'bg-amber-500', chip: 'bg-amber-100 text-amber-700' },
  info: { bar: 'bg-sky-500', chip: 'bg-sky-100 text-sky-700' }
};
const ALERT_ICON = { unassigned: UserX, inspection_delay: Hourglass, parts_delay: PackageSearch, overdue_delivery: CalendarClock };

const StatusSelect = ({ value, onChange, full }) => {
  const s = STATUS_STYLE[value] || STATUS_STYLE['Pending Inspection'];
  return (
    <div className={`relative ${full ? 'w-full' : 'inline-block'}`}>
      <span className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${s.dot}`} />
      <select
        value={value}
        onChange={onChange}
        className={`appearance-none w-full cursor-pointer rounded-full ring-1 ring-inset pl-7 pr-8 py-1.5 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#BC0202] ${s.pill}`}
      >
        {STATUSES.map(st => <option key={st} value={st} className="bg-white text-slate-800">{st}</option>)}
      </select>
      <ChevronRight className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rotate-90 w-3.5 h-3.5 opacity-60" />
    </div>
  );
};

const Kpi = ({ icon: Icon, label, value, valueClass = 'text-slate-900', iconClass, foot, tag }) => (
  <div className="bg-white rounded-2xl ring-1 ring-slate-200/80 shadow-sm p-5 flex flex-col justify-between gap-5">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className={`mt-1.5 text-2xl xl:text-[26px] font-bold tracking-tight truncate ${valueClass}`}>{value}</p>
      </div>
      <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${iconClass}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
      <span className="truncate">{foot}</span>
      <span className="shrink-0 rounded-md bg-slate-100 text-slate-700 font-semibold px-2 py-0.5">{tag}</span>
    </div>
  </div>
);

const Dashboard = () => {
  const [allJobs, setAllJobs] = useState([]);
  const [activeJobs, setActiveJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [analyticsView, setAnalyticsView] = useState('revenue'); // 'revenue' | 'profit'

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      navigate('/login');
      return;
    }

    try {
      setCurrentUser(JSON.parse(userStr));
    } catch {
      navigate('/login');
      return;
    }

    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [activeRes, allRes] = await Promise.all([
        API.get('/api/jobs/active').catch(() => ({ data: [] })),
        API.get('/api/jobs').catch(() => ({ data: [] }))
      ]);

      setActiveJobs(activeRes.data || []);
      setAllJobs(allRes.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } else {
        setError('Failed to load garage dashboard intelligence from server.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      await API.put(`/api/jobs/${jobId}/status`, { status: newStatus });
      setActiveJobs(prev =>
        prev.map(j => (j.id === jobId || j._id === jobId) ? { ...j, status: newStatus } : j)
      );
      setAllJobs(prev =>
        prev.map(j => (j.id === jobId || j._id === jobId) ? { ...j, status: newStatus } : j)
      );
    } catch {
      alert('Failed to update status on server.');
    }
  };

  // Helper to extract clean YYYY-MM-DD from any date string/timestamp
  const toISODate = (d) => {
    if (!d) return '';
    try {
      return new Date(d).toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Today's exact income & net profit
  const todayFinancials = useMemo(() => {
    let billedTotal = 0;
    let actualCostTotal = 0;
    let itemsCount = 0;

    allJobs.forEach(job => {
      const isJobCreatedToday = toISODate(job.jobDate || job.createdAt) === todayStr;

      if (Array.isArray(job.lineItems) && job.lineItems.length > 0) {
        job.lineItems.forEach(item => {
          const itemDate = toISODate(item.date) || (isJobCreatedToday ? todayStr : '');
          if (itemDate === todayStr) {
            const actual = Math.max(0, Number(item.costPrice) || 0);
            const rate = Math.max(0, Number(item.rate) || 0);

            actualCostTotal += actual;
            billedTotal += rate;
            itemsCount++;
          }
        });
      } else if (isJobCreatedToday && job.total) {
        // Fallback if legacy job without lineItems
        billedTotal += Number(job.total) || 0;
      }
    });

    const grossProfit = billedTotal - actualCostTotal;
    const margin = billedTotal > 0 ? ((grossProfit / billedTotal) * 100).toFixed(1) : '0.0';

    return { billedTotal, actualCostTotal, grossProfit, margin, itemsCount };
  }, [allJobs, todayStr]);

  // Precise 7-day rolling revenue & profit analytics
  const preciseWeeklyAnalytics = useMemo(() => {
    const daysMap = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const target = new Date(now);
      target.setDate(now.getDate() - i);
      const dateKey = target.toISOString().split('T')[0];
      const shortDay = target.toLocaleDateString('en-US', { weekday: 'short' });

      daysMap.push({ dateKey, name: shortDay, revenue: 0, cost: 0, profit: 0 });
    }

    allJobs.forEach(job => {
      const fallbackDate = toISODate(job.jobDate || job.createdAt);

      if (Array.isArray(job.lineItems) && job.lineItems.length > 0) {
        job.lineItems.forEach(item => {
          const itemDate = toISODate(item.date) || fallbackDate;
          const targetDay = daysMap.find(d => d.dateKey === itemDate);
          if (targetDay) {
            targetDay.revenue += Math.max(0, Number(item.rate) || 0);
            targetDay.cost += Math.max(0, Number(item.costPrice) || 0);
          }
        });
      } else if (fallbackDate) {
        const targetDay = daysMap.find(d => d.dateKey === fallbackDate);
        if (targetDay && job.total) {
          targetDay.revenue += Number(job.total) || 0;
        }
      }
    });

    daysMap.forEach(d => { d.profit = d.revenue - d.cost; });

    const total7DayRevenue = daysMap.reduce((acc, curr) => acc + curr.revenue, 0);
    const total7DayProfit = daysMap.reduce((acc, curr) => acc + curr.profit, 0);
    const peakDay = [...daysMap].sort((a, b) => b.revenue - a.revenue)[0];

    return {
      chartData: daysMap,
      total7DayRevenue,
      total7DayProfit,
      peakDay: peakDay || { name: 'N/A', revenue: 0 }
    };
  }, [allJobs]);

  // Live garage warnings
  const workshopAlerts = useMemo(() => {
    const alerts = [];
    const nowMs = Date.now();

    const unassignedJobs = activeJobs.filter(j => {
      const mechs = Array.isArray(j.mechanics) ? j.mechanics : [j.mechanic].filter(Boolean);
      return mechs.length === 0;
    });
    if (unassignedJobs.length > 0) {
      alerts.push({
        id: 'unassigned',
        type: 'critical',
        title: `${unassignedJobs.length} vehicle(s) have no mechanic assigned`,
        desc: `Job(s) ${unassignedJobs.map(j => j.id || j.jobId || j._id).slice(0, 3).join(', ')} are idling on the workshop floor without a lead technician.`
      });
    }

    const delayedInspections = activeJobs.filter(j => {
      if (j.status !== 'Pending Inspection') return false;
      const createdMs = new Date(j.createdAt || j.jobDate).getTime();
      return nowMs - createdMs > 24 * 60 * 60 * 1000;
    });
    if (delayedInspections.length > 0) {
      alerts.push({
        id: 'inspection_delay',
        type: 'warning',
        title: `${delayedInspections.length} inspection(s) delayed past 24 hours`,
        desc: 'Vehicles waiting for initial diagnostic writeup. Prioritize immediate inspection.'
      });
    }

    const awaitingParts = activeJobs.filter(j => j.status === 'Awaiting Parts');
    if (awaitingParts.length > 0) {
      alerts.push({
        id: 'parts_delay',
        type: 'info',
        title: `${awaitingParts.length} repair(s) awaiting spare parts`,
        desc: `Work paused pending inventory or local supplier delivery for job(s) ${awaitingParts.map(j => j.id || j.jobId || j._id).slice(0, 3).join(', ')}.`
      });
    }

    const overdueJobs = activeJobs.filter(j => {
      if (!j.deliveryDate || j.status === 'Completed') return false;
      return toISODate(j.deliveryDate) < todayStr;
    });
    if (overdueJobs.length > 0) {
      alerts.push({
        id: 'overdue_delivery',
        type: 'critical',
        title: `${overdueJobs.length} vehicle(s) past promised delivery date`,
        desc: `Customer promised date has lapsed for ${overdueJobs.map(j => j.vehicle?.licensePlate || j.id || j._id).slice(0, 3).join(', ')}. Action required.`
      });
    }

    return alerts;
  }, [activeJobs, todayStr]);

  const renderMechanicsBadges = (job) => {
    const list = Array.isArray(job.mechanics) && job.mechanics.length > 0
      ? job.mechanics
      : job.mechanic ? String(job.mechanic).split(',').map(s => s.trim()).filter(Boolean)
        : [];

    if (list.length === 0) {
      return (
        <span className="inline-flex items-center gap-1 text-red-700 bg-red-50 ring-1 ring-inset ring-red-200 text-[11px] font-semibold px-2 py-0.5 rounded-full mt-1.5">
          <AlertCircle className="w-3 h-3" /> Unassigned
        </span>
      );
    }

    return (
      <div className="flex flex-wrap gap-1.5 mt-1.5">
        {list.map((mech, idx) => (
          <span key={idx} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded-full">
            <Wrench className="w-2.5 h-2.5 text-slate-400" />
            {mech}
          </span>
        ))}
      </div>
    );
  };

  const plateChip = (job) => (
    <span className="inline-block rounded-md border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-2 py-0.5 text-[11px] font-bold tracking-wider text-slate-800 shadow-sm">
      {job.vehicle?.licensePlate || job.licensePlate || 'NO-PLATE'}
    </span>
  );
  const jobId = (job) => job.id || job.jobId || job._id;
  const vehicleName = (job) => job.vehicle?.make ? `${job.vehicle.make} ${job.vehicle.model || ''}` : (job.vehicle || 'N/A');
  const customerName = (job) => job.customer?.name || job.customerName || job.customer || 'N/A';

  if (!currentUser) return null;

  const inProgress = activeJobs.filter(j => j.status === 'In Progress').length;
  const pendingInspection = activeJobs.filter(j => j.status === 'Pending Inspection').length;
  const readyForPickup = activeJobs.filter(j => j.status === 'Ready for Pickup').length;
  const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 font-sans text-slate-900 antialiased">
      <div className="max-w-[1600px] mx-auto space-y-6">

        {/* Hero */}
        <header
          className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
          style={{
            backgroundImage:
              'radial-gradient(60% 120% at 100% 0%, rgba(188,2,2,.55) 0%, rgba(188,2,2,0) 60%), repeating-linear-gradient(135deg, rgba(255,255,255,.035) 0 2px, transparent 2px 14px)'
          }}
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/15 px-3 py-1 text-xs font-medium text-white/90">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-400" />
              </span>
              Workshop live
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">DK Automobile Control Center</h1>
            <p className="mt-2 text-sm text-white/70">
              Signed in as <span className="font-semibold text-white">{currentUser.username}</span>
              <span className="capitalize"> ({currentUser.role || 'staff'})</span>. {dateLabel}.
            </p>
          </div>

          <Link
            to="/job-cards/workspace"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#BC0202] hover:bg-[#d40303] active:scale-[.98] px-6 py-3 text-sm font-semibold shadow-lg shadow-red-950/40 ring-1 ring-white/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Plus className="w-5 h-5" />
            New job card
          </Link>
        </header>

        {error && (
          <div role="alert" className="bg-red-50 ring-1 ring-red-200 text-red-900 p-4 rounded-xl flex items-center justify-between text-sm">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-xs text-red-800 underline font-semibold cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Alerts */}
        {workshopAlerts.length > 0 && (
          <section className="space-y-3">
            <h2 className="px-1 text-sm font-semibold text-slate-700">
              Needs attention <span className="ml-1 rounded-full bg-[#BC0202] text-white text-xs px-2 py-0.5">{workshopAlerts.length}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {workshopAlerts.map(alert => {
                const st = ALERT_STYLE[alert.type];
                const Icon = ALERT_ICON[alert.id] || AlertTriangle;
                return (
                  <div key={alert.id} className="relative overflow-hidden bg-white rounded-2xl ring-1 ring-slate-200/80 shadow-sm p-4 pl-5 flex items-start gap-3">
                    <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${st.bar}`} />
                    <div className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${st.chip}`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 leading-snug">{alert.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{alert.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* KPIs */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          <Kpi
            icon={CircleDollarSign}
            label="Today's billed income"
            value={lkr(todayFinancials.billedTotal)}
            iconClass="bg-emerald-100 text-emerald-700"
            foot={`${todayFinancials.itemsCount} billed item(s) today`}
            tag="Gross billed"
          />
          <Kpi
            icon={TrendingUp}
            label="Today's net profit"
            value={lkr(todayFinancials.grossProfit)}
            valueClass={todayFinancials.grossProfit >= 0 ? 'text-slate-900' : 'text-red-600'}
            iconClass="bg-amber-100 text-amber-700"
            foot={`Actual cost ${lkr(todayFinancials.actualCostTotal, 0)}`}
            tag={`${todayFinancials.margin}% margin`}
          />
          <Kpi
            icon={Car}
            label="Active in workshop"
            value={activeJobs.length}
            iconClass="bg-slate-900 text-white"
            foot={`${inProgress} under repair`}
            tag="Floor load"
          />
          <Kpi
            icon={Clock}
            label="Awaiting inspection"
            value={pendingInspection}
            valueClass="text-[#BC0202]"
            iconClass="bg-red-100 text-[#BC0202]"
            foot={`${readyForPickup} ready for pickup`}
            tag="Priority"
          />
        </section>

        {/* Main grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Active repairs */}
          <div className="lg:col-span-7 xl:col-span-8 bg-white rounded-2xl ring-1 ring-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Wrench className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900 leading-tight">Active repairs</h2>
                  <p className="text-xs text-slate-500">{activeJobs.length} vehicle(s) on the workshop floor</p>
                </div>
              </div>
              <Link
                to="/job-cards"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#BC0202] rounded-lg ring-1 ring-slate-200 hover:ring-red-200 px-3 py-1.5 transition-colors"
              >
                View all job cards <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-500 text-xs font-medium">
                    <th className="py-3 px-5 font-medium">Job and vehicle</th>
                    <th className="py-3 px-5 font-medium">Customer and mechanics</th>
                    <th className="py-3 px-5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && [0, 1, 2].map(i => (
                    <tr key={i}>
                      <td colSpan={3} className="px-5 py-4"><div className="h-10 rounded-lg bg-slate-100 animate-pulse" /></td>
                    </tr>
                  ))}
                  {activeJobs.map((job) => (
                    <tr key={job.id || job._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5 align-top">
                        <Link
                          to={`/job-cards/workspace/${jobId(job)}`}
                          className="font-semibold text-slate-900 hover:text-[#BC0202] hover:underline"
                        >
                          {jobId(job)}
                        </Link>
                        <p className="text-slate-600 text-xs mt-0.5 mb-1.5">{vehicleName(job)}</p>
                        {plateChip(job)}
                      </td>
                      <td className="py-4 px-5 align-top">
                        <p className="font-medium text-slate-900">{customerName(job)}</p>
                        <p className="text-xs text-slate-500">{job.customer?.phone || job.customerPhone || ''}</p>
                        {renderMechanicsBadges(job)}
                      </td>
                      <td className="py-4 px-5 align-top text-right">
                        <StatusSelect value={job.status} onChange={(e) => handleStatusChange(job.id || job._id, e.target.value)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {activeJobs.map((job) => (
                <div key={job.id || job._id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link to={`/job-cards/workspace/${jobId(job)}`} className="font-semibold text-slate-900 hover:underline">
                        {jobId(job)}
                      </Link>
                      <p className="text-slate-600 text-sm">{vehicleName(job)}</p>
                    </div>
                    {plateChip(job)}
                  </div>
                  <p className="text-xs text-slate-500">
                    Customer: <span className="font-semibold text-slate-900">{customerName(job)}</span>
                  </p>
                  <div>
                    <span className="text-xs text-slate-500">Mechanics</span>
                    {renderMechanicsBadges(job)}
                  </div>
                  <StatusSelect full value={job.status} onChange={(e) => handleStatusChange(job.id || job._id, e.target.value)} />
                </div>
              ))}
            </div>

            {activeJobs.length === 0 && !loading && (
              <div className="py-16 px-6 text-center flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="font-semibold text-slate-800">The workshop floor is clear</p>
                <p className="text-sm text-slate-500">No active repair cards right now. Create a job card when the next vehicle arrives.</p>
              </div>
            )}
          </div>

          {/* Analytics */}
          <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl ring-1 ring-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="font-semibold text-slate-900 leading-tight">Last 7 days</h2>
                <p className="text-xs text-slate-500 mt-0.5">Calculated from billed jobs</p>
              </div>
              <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold" role="tablist">
                {['revenue', 'profit'].map(v => (
                  <button
                    key={v}
                    type="button"
                    role="tab"
                    aria-selected={analyticsView === v}
                    onClick={() => setAnalyticsView(v)}
                    className={`px-3 py-1.5 rounded-md capitalize transition-all cursor-pointer ${analyticsView === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={preciseWeeklyAnalytics.chartData} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={BRAND} />
                      <stop offset="100%" stopColor="#830000" />
                    </linearGradient>
                    <linearGradient id="barProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34d399" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }} dy={6} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                    tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                  />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9', radius: 8 }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="p-3 bg-slate-900 text-white rounded-xl shadow-xl text-xs space-y-1.5 min-w-[190px]">
                            <p className="font-semibold border-b border-white/10 pb-1.5">{data.name} <span className="text-white/50 font-normal">{data.dateKey}</span></p>
                            <div className="flex justify-between gap-4 text-white/70"><span>Billed revenue</span><span className="text-white font-semibold">LKR {data.revenue.toFixed(2)}</span></div>
                            <div className="flex justify-between gap-4 text-white/70"><span>Actual cost</span><span>LKR {data.cost.toFixed(2)}</span></div>
                            <div className="flex justify-between gap-4 border-t border-white/10 pt-1.5 text-emerald-300 font-semibold"><span>Gross margin</span><span>LKR {data.profit.toFixed(2)}</span></div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey={analyticsView} fill={analyticsView === 'revenue' ? 'url(#barRevenue)' : 'url(#barProfit)'} radius={[8, 8, 2, 2]} maxBarSize={34} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <dl className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Total billed</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900 break-words">{lkr(preciseWeeklyAnalytics.total7DayRevenue)}</dd>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <dt className="text-xs text-emerald-800/70">Net profit</dt>
                <dd className="mt-0.5 text-sm font-bold text-emerald-700 break-words">{lkr(preciseWeeklyAnalytics.total7DayProfit)}</dd>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-xl ring-1 ring-slate-200 px-3 py-2.5 text-xs">
                <span className="text-slate-500">Best day: <span className="font-semibold text-slate-800">{preciseWeeklyAnalytics.peakDay.name}</span></span>
                <span className="font-bold text-slate-900">{lkr(preciseWeeklyAnalytics.peakDay.revenue, 0)}</span>
              </div>
            </dl>
          </div>

        </section>
      </div>
    </div>
  );
};

export default Dashboard;
