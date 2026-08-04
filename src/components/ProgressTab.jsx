import { BarChart } from './BarChart';
import { Sparkline } from './Sparkline';

const COMPOSITION_FIELDS = [
  { id: 'bodyFat', label: 'Body Fat %' },
  { id: 'bicep', label: 'Bicep' },
  { id: 'shoulder', label: 'Shoulder' },
];

export function ProgressTab({ log }) {
  const { streak, avg14, totalLogged, chart14, sparklineFor, data } = log;
  const hasHistory = data.measurements.history.length > 0;
  const hasAnyLog = Object.keys(data.daily).length > 0;

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Progress</h2>
      </div>

      <div className="stat-row">
        <StatCard value={streak} label="Day Streak" />
        <StatCard value={`${avg14}%`} label="Avg 14d" />
        <StatCard value={totalLogged} label="Logged" />
      </div>

      <div className="card">
        <h3 className="section-title">Last 14 Days — Completion</h3>
        {hasAnyLog ? (
          <>
            <BarChart data={chart14} />
            <div className="bar-chart-labels">
              <span>14d ago</span>
              <span>Today</span>
            </div>
          </>
        ) : (
          <div className="empty-state">No sessions logged yet.</div>
        )}
      </div>

      <WeightCard log={log} />

      <h3 className="section-title" style={{ marginTop: 4 }}>Body Composition</h3>
      {hasHistory ? (
        <div className="comp-grid">
          {COMPOSITION_FIELDS.map((f) => (
            <CompositionCard key={f.id} field={f} sparklineFor={sparklineFor} />
          ))}
        </div>
      ) : (
        <div className="card empty-state">No measurements logged yet.</div>
      )}
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function WeightCard({ log }) {
  const series = log.sparklineFor('weight');
  const latest = series[series.length - 1];
  const prev = series[series.length - 2];
  const delta = latest && prev ? latest.value - prev.value : null;

  return (
    <div className="card">
      <div className="spark-card-header">
        <div>
          <h3 className="section-title" style={{ margin: 0 }}>Body Weight</h3>
        </div>
      </div>
      {latest ? (
        <>
          <div className="spark-value">{latest.value}</div>
          {delta !== null && (
            <div className={`spark-delta${delta > 0 ? ' up' : delta < 0 ? ' down' : ''}`}>
              {delta > 0 ? '+' : ''}
              {delta.toFixed(1)} since last log
            </div>
          )}
          <Sparkline values={series.map((s) => s.value)} />
        </>
      ) : (
        <div className="empty-state">No weight logged yet.</div>
      )}
    </div>
  );
}

function CompositionCard({ field, sparklineFor }) {
  const series = sparklineFor(field.id);
  const latest = series[series.length - 1];
  const prev = series[series.length - 2];
  const delta = latest && prev ? latest.value - prev.value : null;

  return (
    <div className="card">
      <h3 className="section-title">{field.label}</h3>
      {latest ? (
        <>
          <div className="spark-value">{latest.value}</div>
          {delta !== null && (
            <div className={`spark-delta${delta > 0 ? ' up' : delta < 0 ? ' down' : ''}`}>
              {delta > 0 ? '+' : ''}
              {delta.toFixed(1)}
            </div>
          )}
          <Sparkline values={series.map((s) => s.value)} />
        </>
      ) : (
        <div className="empty-state">No data yet.</div>
      )}
    </div>
  );
}
