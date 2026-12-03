"use client";

import { useToday } from "../../../lib/use-today";
import { newsFor } from "../surgery-data";

/** The strongest notice, shown at the top of the home page. */
export function LatestNotice() {
  const latest = newsFor(useToday())[0];
  return (
    <p>
      <strong>
        {latest.title}: {latest.date}.
      </strong>{" "}
      {latest.body}
    </p>
  );
}

/** Every notice, newest first. Dates are counted from today. */
export function SurgeryNews() {
  const news = newsFor(useToday());
  return (
    <ul className="gp-news">
      {news.map((item) => (
        <li key={item.title} className="gp-news__item">
          <p className="gp-news__date">{item.date}</p>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </li>
      ))}
    </ul>
  );
}
