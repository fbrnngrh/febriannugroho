import demo from "../data/github-contributions.json";

const mode = import.meta.env.MODE;

export default {
  weeks:
    mode === "empty"
      ? []
      : demo.weeks.map((week, w) =>
          week.map((day, d) =>
            mode === "one" ? { ...day, count: w === 60 && d === 0 ? 1 : 0, level: 0 } : { ...day, count: day.count * 12_840, level: 4 },
          ),
        ),
};
