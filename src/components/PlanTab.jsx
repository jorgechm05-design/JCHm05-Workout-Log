import { useState } from 'react';
import {
  EXERCISE_CATEGORIES,
  CATEGORY_LABELS,
  SESSION_TYPES,
  SESSION_LABELS,
  SESSION_ABBR,
} from '../data/defaultData';
import { formatShortDate } from '../utils/date';

const DOW_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function PlanTab({ log }) {
  const [editing, setEditing] = useState(false);

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Plan</h2>
        <button
          type="button"
          className={`edit-toggle${editing ? ' active' : ''}`}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>

      <WeekScheduleCard log={log} />

      {EXERCISE_CATEGORIES.map((category) => (
        <ExerciseCategoryCard key={category} log={log} category={category} editing={editing} />
      ))}

      <MeasurementsCard log={log} />
    </div>
  );
}

function WeekScheduleCard({ log }) {
  const { data, today, setScheduleDay } = log;
  const [expandedDay, setExpandedDay] = useState(null);
  const todayIndex = new Date(today).getDay();

  return (
    <div className="card">
      <h3 className="section-title">Weekly Workout Schedule</h3>
      <div className="week-grid">
        {data.weekSchedule.map((type, i) => (
          <button
            key={i}
            type="button"
            className={`week-cell${i === todayIndex ? ' today' : ''}`}
            onClick={() => setExpandedDay((cur) => (cur === i ? null : i))}
            aria-expanded={expandedDay === i}
            aria-label={`${DOW_LETTERS[i]}: ${SESSION_LABELS[type]}, tap to reassign`}
          >
            <span className="dow">{DOW_LETTERS[i]}</span>
            <span className="abbr mono">{SESSION_ABBR[type]}</span>
          </button>
        ))}
      </div>

      {expandedDay !== null && (
        <div className="week-editor">
          <div className="week-editor-label mono">
            Reassign {DOW_LETTERS[expandedDay]}
          </div>
          <div className="pill-row" style={{ marginBottom: 0 }}>
            {SESSION_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={`pill${data.weekSchedule[expandedDay] === type ? ' active' : ''}`}
                onClick={() => {
                  setScheduleDay(expandedDay, type);
                  setExpandedDay(null);
                }}
              >
                {SESSION_LABELS[type]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ExerciseCategoryCard({ log, category, editing }) {
  const { data, addExercise, removeExercise } = log;
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const list = data.exercises[category] || [];

  function handleAdd() {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    addExercise(category, trimmedName, subtitle.trim());
    setName('');
    setSubtitle('');
  }

  return (
    <div className="card">
      <h3 className="section-title">{CATEGORY_LABELS[category]}</h3>

      {list.length === 0 ? (
        <div className="empty-state">No exercises yet.</div>
      ) : (
        <div className="exercise-list">
          {list.map((ex) => (
            <div className="exercise-row" key={ex.id}>
              <div className="exercise-info">
                <span className="exercise-name">{ex.name}</span>
                {ex.subtitle && <div className="exercise-subtitle mono">{ex.subtitle}</div>}
              </div>
              {editing && (
                <button
                  type="button"
                  className="remove-btn"
                  aria-label={`Remove ${ex.name}`}
                  onClick={() => removeExercise(category, ex.id)}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="add-row">
        <input
          type="text"
          placeholder="Exercise name"
          aria-label="Exercise name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          className="subtitle-input"
          placeholder="Sets x reps"
          aria-label="Sets x reps"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
        />
        <button
          type="button"
          className="add-btn-circle"
          aria-label={`Add exercise to ${CATEGORY_LABELS[category]}`}
          disabled={!name.trim()}
          onClick={handleAdd}
        >
          +
        </button>
      </div>
    </div>
  );
}

function MeasurementsCard({ log }) {
  const {
    data,
    allMeasurementFields,
    setMeasurementCurrent,
    addMeasurementField,
    removeMeasurementField,
    saveMeasurementsToday,
  } = log;
  const [editing, setEditing] = useState(false);
  const [addingField, setAddingField] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState('');

  function handleAddField() {
    const label = newFieldLabel.trim();
    if (!label) return;
    addMeasurementField(label);
    setNewFieldLabel('');
    setAddingField(false);
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="section-title" style={{ margin: 0 }}>Body Measurements</h3>
        <div className="card-actions">
          <button
            type="button"
            className={`edit-toggle${editing ? ' active' : ''}`}
            onClick={() => setEditing((v) => !v)}
          >
            {editing ? 'Done' : 'Edit'}
          </button>
          <button
            type="button"
            className="add-field-btn"
            onClick={() => setAddingField((v) => !v)}
          >
            + Add
          </button>
        </div>
      </div>

      {addingField && (
        <div className="add-row" style={{ marginTop: 0, marginBottom: 14 }}>
          <input
            type="text"
            placeholder="Field name"
            aria-label="Custom field name"
            value={newFieldLabel}
            onChange={(e) => setNewFieldLabel(e.target.value)}
          />
          <button
            type="button"
            className="add-btn-circle"
            aria-label="Confirm add custom field"
            disabled={!newFieldLabel.trim()}
            onClick={handleAddField}
          >
            +
          </button>
        </div>
      )}

      <div className="measure-grid">
        {allMeasurementFields.map((field) => (
          <div className="measure-field" key={field.id}>
            <div className="measure-field-label-row">
              <label htmlFor={`measure-${field.id}`}>{field.label}</label>
              {editing && !field.builtin && (
                <button
                  type="button"
                  className="remove-btn"
                  aria-label={`Remove ${field.label} field`}
                  onClick={() => removeMeasurementField(field.id)}
                >
                  ×
                </button>
              )}
            </div>
            <input
              id={`measure-${field.id}`}
              type="number"
              inputMode="decimal"
              placeholder="—"
              value={data.measurements.current[field.id] ?? ''}
              onChange={(e) => setMeasurementCurrent(field.id, e.target.value)}
            />
          </div>
        ))}
      </div>

      <button type="button" className="full-btn" onClick={saveMeasurementsToday}>
        Save Today's Measurements
      </button>

      {data.measurements.history.length > 0 && (
        <div className="history-list">
          {data.measurements.history.map((entry) => (
            <div className="history-row" key={entry.date}>
              <span className="history-date mono">{formatShortDate(entry.date)}</span>
              <span className="history-summary">{summarize(entry, allMeasurementFields)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function summarize(entry, fields) {
  const parts = fields
    .filter((f) => entry.values[f.id] !== undefined && entry.values[f.id] !== '')
    .slice(0, 3)
    .map((f) => `${entry.values[f.id]} ${f.label}`);
  return parts.length ? parts.join(' · ') : '—';
}
