---
creation date: <% tp.date.now("YYYY-MM-DD HH:mm") %>
modification date: <% tp.date.now("dddd Do MMMM YYYY HH:mm:ss") %>
author: Dr. Tony Dunsworth
title: Daily Journal <% tp.date.now("YYYY-MM-DD") %>
workday: false
tags:
  - journal
  - daily
  - <% await tp.system.suggester(["work", "personal", "research", "dma", "toastmasters", "reflection", "wins", "challenges"], ["work", "personal", "research", "dma", "toastmasters", "reflection", "wins", "challenges"], false, "Select primary tag for today:") %>
---
<< [[<% tp.date.now("YYYY-MM-DD", -1) %>]] | [[<% tp.date.now("YYYY-MM-DD", 1) %>]] >>

# <% moment(tp.date.now("YYYY-MM-DD"),'YYYY-MM-DD').format("dddd, MMMM DD, YYYY") %>

## 🌙 Almanac
<%* 
  try {
    // Scripts folder is at vault root
    const vaultPath = app.vault.adapter.basePath;
    const almanac = require(`${vaultPath}/Scripts/almanac.js`);
    const today = tp.date.now('YYYY-MM-DD');
    const result = await almanac(today);
    tR += result;
  } catch (e) {
    tR += `*Almanac unavailable: ${e.message}*`;
  }
%>

<%*
const __ro = await tp.system.suggester(["All", "None", "Choose"], ["All", "None", "Choose"], false, "Run optional daily sections?");
globalThis.__runOptional = __ro || "Choose";
-%>

## Starting Notes

<%* tp.file.cursor() %>

<%*
const day = tp.date.now("dddd", 0);
const isWeekday = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(day);
if (isWeekday) {
  tR += "## ALX Work\n\n";
}
-%>

## DMA Work


## TI Work



## NENA Work


## TODO

<%*
// Carry forward unchecked TODOs from previous day, sorted by due date then priority
const prevDate = tp.date.now("YYYY-MM-DD", -1);
const folder = tp.file.folder(true);
const prevPath = folder ? `${folder}/${prevDate}.md` : `${prevDate}.md`;
const prevFile = app.vault.getAbstractFileByPath(prevPath);
const PRIORITY_ORDER = { "⏫": 0, "🔼": 1, "🔽": 2 };
if (prevFile && typeof prevFile.extension === "string") {
  const prevContent = await tp.file.include(prevFile);
  const todoSection = prevContent.split(/^##[ \t]+TODO[ \t]*$/m)[1];
  if (todoSection) {
    const lines = todoSection.split(/^##[ \t]+/m)[0].split("\n");
    const unchecked = lines.filter((line) => line.trim().startsWith("- [ ]"));
    if (unchecked.length > 0) {
      const parsed = unchecked.map((line) => {
        const dueMatch = line.match(/📅\s*(\d{4}-\d{2}-\d{2})/);
        const dueDate = dueMatch ? dueMatch[1] : null;
        let prio = 3;
        for (const [emoji, order] of Object.entries(PRIORITY_ORDER)) {
          if (line.includes(emoji)) { prio = order; break; }
        }
        return { line, hasDue: !!dueDate, dueDate, prio };
      });
      parsed.sort((a, b) => {
        if (a.hasDue !== b.hasDue) return a.hasDue ? -1 : 1;
        if (a.hasDue && b.hasDue && a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
        return a.prio - b.prio;
      });
      tR += parsed.map((p) => p.line).join("\n") + "\n";
    }
  }
}
-%>

- [ ]


## Daily Mood Log

<%*
const includeMoodLog = globalThis.__runOptional === "All" ? "Yes" : (globalThis.__runOptional === "None" ? "No" : await tp.system.suggester(["Yes", "No"], ["Yes", "No"], false, "Include Daily Mood Log?"));
if (includeMoodLog === "Yes") {
  tR += "\n" + await tp.file.include("Templates/scripts/daily_mood_log_template_templater.md");
}
-%>

## Project Updates



## Research Projects



## Habit Tracker

<%*
const includeHabitTracker = globalThis.__runOptional === "All" ? "Yes" : (globalThis.__runOptional === "None" ? "No" : await tp.system.suggester(["Yes", "No"], ["Yes", "No"], false, "Include Habit Tracker?"));
if (includeHabitTracker === "Yes") {
  tR += "\n" + await tp.file.include("Templates/scripts/habit_tracker_template_templater.md");
}
-%>

## Daily Reflection

<%*
const includeReflection = globalThis.__runOptional === "All" ? "Yes" : (globalThis.__runOptional === "None" ? "No" : await tp.system.suggester(["Yes", "No"], ["Yes", "No"], false, "Include Daily Reflection?"));
if (includeReflection === "Yes") {
  tR += "\n" + await tp.file.include("Templates/scripts/daily_reflection_template_templater.md");
}
-%>

## Daily Tarot Reading - <% tp.date.now("dddd, MMMM DD, YYYY") %>

<%*
const includeTarot = globalThis.__runOptional === "All" ? "Yes" : (globalThis.__runOptional === "None" ? "No" : await tp.system.suggester(["Yes", "No"], ["Yes", "No"], false, "Include full Tarot reading template?"));
if (includeTarot === "Yes") {
  tR += "\n" + await tp.file.include("Templates/scripts/daily_tarot_reading_template_templater.md");
}
-%>

## Blog Post Ideas

<%*
const includeBlog = globalThis.__runOptional === "All" ? "Yes" : (globalThis.__runOptional === "None" ? "No" : await tp.system.suggester(["Yes", "No"], ["Yes", "No"], false, "Include Blog Idea Capture template?"));
if (includeBlog === "Yes") {
  tR += "\n" + await tp.file.include("Templates/scripts/blog_idea_capture_template_templater.md");
}
-%>

## Personal Measurements

<%*
const includeMeasurements = globalThis.__runOptional === "All" ? "Yes" : (globalThis.__runOptional === "None" ? "No" : await tp.system.suggester(["Yes", "No"], ["Yes", "No"], false, "Include Personal Measurements?"));
if (includeMeasurements === "Yes") {
  tR += "\n" + await tp.file.include("Templates/scripts/personal_measurements_template_templater.md");
}
-%>

### Interesting Links.
