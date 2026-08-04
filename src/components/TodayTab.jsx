import { SESSION_TYPES, SESSION_LABELS, CATEGORY_LABELS } from '../data/defaultData';
import { dayOfWeek } from '../utils/date';
import { ExerciseRow } from './ExerciseRow';
import { ProgressRing } from './ProgressRing';

export function TodayTab({ log }) {
  const { today, data, getEffectiveType, getDayRecord, getCategoriesForDay, getDayStats } = log;

  const scheduledType = data.weekSchedule[dayOfWeek(today)];
  const effectiveType = getEffectiveType(today);
  const dayRecord = getDayRecord(today);
  const stats = getDayStats(today);
  const { mobilityBlock } = getCategoriesForDay(today);

  const mainCategory = effectiveType !== 'rest' ? effectiveType : null;
  const otherBlock = mobilityBlock === 'mobilityA' ? 'mobilityB' : 'mobilityA';
  const otherBlockLetter = otherBlock === 'mobilityA' ? 'A' : 'B';

  return (
    <div>
      <div className="scheduled-row">
        <span className="scheduled-label">
          Scheduled: {SESSION_LABELS[scheduledType]}
        </span>
        <span className="scheduled-hint mono">tap to override</span>
      </div>

      <div className="pill-row" role="radiogroup" aria-label="Session type">
        {SESSION_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={effectiveType === type}
            className={`pill${effectiveType === type ? ' active' : ''}`}
            onClick={() => log.setTypeOverride(today, type)}
          >
            {SESSION_LABELS[type]}
          </button>
        ))}
      </div>

      {effectiveType === 'rest' ? (
        <div className="card rest-card">
          <h2>Rest Day</h2>
          <p>Recover today — stretch, hydrate, and get good sleep.</p>
        </div>
      ) : (
        <>
          <ProgressRing pct={stats.pct} />

          <div className="card">
            <div className="block-toggle-row">
              <span className="section-title" style={{ margin: 0 }}>
                Mobility — Block {mobilityBlock === 'mobilityA' ? 'A' : 'B'}
              </span>
              <button
                type="button"
                className="link-toggle"
                onClick={() => log.setMobilityBlock(today, otherBlock === 'mobilityA' ? 'A' : 'B')}
              >
                Switch to Block {otherBlockLetter}
              </button>
            </div>
            <ExerciseList
              log={log}
              category={mobilityBlock}
              dayRecord={dayRecord}
              showWeight={false}
            />
          </div>

          <div className="card">
            <h3 className="section-title">{SESSION_LABELS[mainCategory].toUpperCase()} SESSION</h3>
            {data.exercises[mainCategory]?.length ? (
              <ExerciseList
                log={log}
                category={mainCategory}
                dayRecord={dayRecord}
                showWeight
              />
            ) : (
              <div className="empty-state">
                No exercises yet. Add some in the Plan tab.
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="section-title">{CATEGORY_LABELS.cooldown.toUpperCase()}</h3>
            <ExerciseList
              log={log}
              category="cooldown"
              dayRecord={dayRecord}
              showWeight={false}
            />
          </div>
        </>
      )}
    </div>
  );
}

function ExerciseList({ log, category, dayRecord, showWeight }) {
  const { today, data, toggleCheck, setWeight } = log;
  const list = data.exercises[category] || [];

  if (list.length === 0) {
    return <div className="empty-state">No exercises yet.</div>;
  }

  return (
    <div className="exercise-list">
      {list.map((ex) => (
        <ExerciseRow
          key={ex.id}
          exercise={ex}
          checked={!!dayRecord.checks[category]?.[ex.id]}
          onToggle={() => toggleCheck(today, category, ex.id)}
          weight={dayRecord.weights[category]?.[ex.id]}
          onWeightChange={(v) => setWeight(today, category, ex.id, v)}
          showWeight={showWeight}
        />
      ))}
    </div>
  );
}
