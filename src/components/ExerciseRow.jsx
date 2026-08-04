import { Checkbox } from './Checkbox';

export function ExerciseRow({ exercise, checked, onToggle, weight, onWeightChange, showWeight }) {
  return (
    <div className="exercise-row">
      <Checkbox checked={checked} onChange={onToggle} label={`Mark ${exercise.name} complete`} />
      <div className="exercise-info">
        <span className={`exercise-name${checked ? ' checked' : ''}`}>{exercise.name}</span>
        {exercise.subtitle && <div className="exercise-subtitle mono">{exercise.subtitle}</div>}
      </div>
      {showWeight && (
        <input
          type="number"
          inputMode="decimal"
          className="weight-input"
          placeholder="lbs"
          aria-label={`Weight used for ${exercise.name}`}
          value={weight ?? ''}
          onChange={(e) => onWeightChange(e.target.value)}
        />
      )}
    </div>
  );
}
