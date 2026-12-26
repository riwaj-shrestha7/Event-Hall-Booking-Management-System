const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Calendar({ month, events, selected, onSelect, onMonth, stateOf }) {
  const year = month.getFullYear();
  const index = month.getMonth();
  const offset = new Date(year, index, 1).getDay();
  const cells = Math.ceil((offset + new Date(year, index + 1, 0).getDate()) / 7) * 7;
  const todayKey = new Date().toLocaleDateString("en-CA");

  return (
    <>
      <div className="sc-nav">
        <button type="button" aria-label="Previous month" onClick={() => onMonth(-1)}>‹</button>
        <button type="button" aria-label="Next month" onClick={() => onMonth(1)}>›</button>
        <h2>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2>
      </div>
      <div className="sc-grid">
        {WEEKDAYS.map((day) => <span key={day} className="cd-muted">{day}</span>)}
        {Array.from({ length: cells }, (_, i) => {
          const date = new Date(year, index, i - offset + 1);
          const key = date.toLocaleDateString("en-CA");
          const classes = [date.getMonth() !== index && "out", key === todayKey && "today", key === selected && "selected"];
          return (
            <button type="button" key={key} aria-label={key} className={classes.filter(Boolean).join(" ")}
              onClick={() => onSelect(key === selected ? "" : key)}>
              {date.getDate()}
              <span>
                {events.filter((e) => e.event_date === key).slice(0, 3).map((e) => <i key={e.id} className={stateOf(e)} />)}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
