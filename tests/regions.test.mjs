import test from "node:test";
import assert from "node:assert/strict";
import {
  states,
  cityChoice,
  fits,
  india,
  cityName,
  services,
  conditions,
  popular,
} from "../src/club/india.ts";

const g = { city: "Delhi", area: "Dwarka" };
test("States, union territories and shortcuts", () => {
  assert.equal(Object.keys(states).length, 36);
  for (const city of popular) assert.ok(cityChoice(city).state);
});
test("City, locality and clear filters", () => {
  assert.ok(fits(g, india));
  assert.ok(fits(g, cityChoice(" Delhi ")));
  assert.ok(fits(g, { ...cityChoice("Delhi"), locality: "dwarka" }));
  assert.ok(!fits(g, { ...cityChoice("Delhi"), locality: "Saket" }));
  assert.ok(!fits(g, cityChoice("Mumbai")));
  assert.ok(!fits(g, { ...cityChoice("Delhi"), state: "Haryana" }));
});
test("Custom towns and Indian script", () => {
  const place = { state: "Maharashtra", city: "नाशिक", locality: "पंचवटी" };
  assert.equal(cityName(place), "पंचवटी, नाशिक");
  assert.ok(fits({ city: "नाशिक", area: "पंचवटी" }, place));
  assert.ok(!fits(g, place));
});
test("Every service and term has a description and next step", () => {
  for (const entry of [...services, ...conditions]) {
    assert.ok(entry.every(Boolean));
    assert.ok(entry.at(-1).startsWith("/"));
  }
});
