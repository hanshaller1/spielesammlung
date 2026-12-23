"use strict";

// Separate from the in-flight, anonymous record and campaign saves.
function createLeaderboard(difficulty) {
  const key = "kranichflug.top10.v1." + difficulty;
  let temporary = null;

  function cleanName(value) {
    if (typeof value !== "string") return "";
    const name = value
      .normalize("NFC")
      .replace(/\s+/g, " ")
      .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "")
      .trim();
    return name.length <= 18 ? name : "";
  }

  function identity(name) {
    return name.toLocaleLowerCase("de-DE");
  }

  function read() {
    if (temporary) return temporary;
    let data;
    try {
      data = JSON.parse(localStorage.getItem(key));
    } catch {
      return [];
    }
    if (!Array.isArray(data)) return [];
    const rows = [];
    for (const row of data) {
      const name = cleanName(row?.name);
      if (name && Number.isSafeInteger(row.points) && row.points > 0) rows.push({ name, points: row.points });
    }
    rows.sort((a, b) => b.points - a.points);
    const seen = new Set();
    return rows
      .filter(({ name }) => {
        const id = identity(name);
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .slice(0, 10);
  }

  function qualifies(points, rows = read()) {
    return Number.isSafeInteger(points) && points > 0 && (rows.length < 10 || points > rows[9].points);
  }

  function submit(rawName, points) {
    const name = cleanName(rawName);
    if (!name) return { error: "Bitte gib einen Namen mit bis zu 18 Zeichen ein." };
    const rows = read();
    const old = rows.find((row) => identity(row.name) === identity(name));
    if (old && old.points >= points)
      return { error: "Für diesen Namen zählt bereits ein gleich guter oder besserer Flug." };
    if (!qualifies(points, rows)) return { error: "Die Punkte reichen leider nicht für die Top 10." };
    const entry = { name, points };
    const next = rows.filter((row) => row !== old);
    // Keep earlier entrants ahead on ties, including at the cutoff.
    next.push(entry);
    next.sort((a, b) => b.points - a.points);
    next.splice(10);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      temporary = null;
    } catch {
      temporary = next;
    }
    return { entry };
  }

  return {
    read,
    qualifies,
    submit,
    get temporary() {
      return temporary !== null;
    },
  };
}
