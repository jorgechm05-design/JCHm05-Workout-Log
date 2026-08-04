import logo from '../assets/logo.png';
import { formatHeaderDate } from '../utils/date';

export function Header({ header7 }) {
  return (
    <header className="app-header">
      <div className="header-row1">
        <div className="header-brand">
          <img src={logo} alt="" className="header-logo" />
          <span className="header-title">Workout Log</span>
        </div>
        <span className="header-date mono">{formatHeaderDate()}</span>
      </div>
      <div className="day-strip" role="list" aria-label="Last 7 days completion">
        {header7.map((day, i) => {
          const isToday = i === header7.length - 1;
          const filled = day.completed;
          return (
            <span
              key={day.key}
              role="listitem"
              aria-label={`${day.key}${filled ? ', completed' : ''}`}
              className={`day-segment${filled ? ' filled' : ''}${isToday ? ' today' : ''}`}
            />
          );
        })}
      </div>
    </header>
  );
}
