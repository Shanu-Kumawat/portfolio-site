---
title: "February has 28 days. March still has 31."
description: "How I keep Rent Khata’s billing cycles tied to the day a tenant moved in, even when that day disappears for a month."
published: "2026-12-31"
project: rent-khata
event: store
status: published
---

Two tenants move in on January 28 and January 31. In 2026, their next billing cycles both start on February 28. When should the ones after that start?

If all I keep is February 28, I can’t answer that question.

## Keep the move-in day

Rent Khata bills by the anniversary of the move-in date. I use the last day of a short month when the anniversary doesn’t exist. That gives me a valid date for February, but it also throws away information. The two tenants should be back on different schedules in March.

<figure class="comparison">
  <figcaption>Cycle starts for the same two move-in days.</figcaption>
  <fieldset>
    <legend>Choose a year</legend>
    <label><input type="radio" name="year" value="2026" checked> 2026</label>
    <label><input type="radio" name="year" value="2028"> 2028 (leap year)</label>
  </fieldset>
  <table>
    <caption>2026 / 28 days in February</caption>
    <thead><tr><th>Move-in</th><th>February</th><th>March</th></tr></thead>
    <tbody>
      <tr><th scope="row">Jan 28</th><td>Feb 28</td><td>Mar 28</td></tr>
      <tr><th scope="row">Jan 31</th><td>Feb 28</td><td>Mar 31</td></tr>
    </tbody>
  </table>
  <table>
    <caption>2028 / 29 days in February</caption>
    <thead><tr><th>Move-in</th><th>February</th><th>March</th></tr></thead>
    <tbody>
      <tr><th scope="row">Jan 28</th><td>Feb 28</td><td>Mar 28</td></tr>
      <tr><th scope="row">Jan 31</th><td>Feb 29</td><td>Mar 31</td></tr>
    </tbody>
  </table>
</figure>

The detail that matters in `BillingCycleService` is the extra argument to `addRentalMonths`. Here’s the call inside the loop that finds the cycle containing a given date:

```dart
final nextCycleStart = addRentalMonths(
  cycleStart,
  1,
  originalAnchorDay: service._originalAnchorDay,
);
```

`cycleStart` advances each time through the loop. The original day stays put. You can see why the distinction matters in the [implementation of `addRentalMonths`](https://github.com/Shanu-Kumawat/RentKhata/blob/77c5db950e5ea53eb3ee22511ed031509d7e6ff5/lib/services/billing_cycle_service.dart#L83-L112). The method accepts the original day as an optional argument:

```dart
final targetDay = originalAnchorDay ?? anchor.day;
```

After working out the target year and month, it limits that day to the length of the month:

```dart
final maxDay = daysInMonth(newYear, newMonth);
final clampedDay = targetDay > maxDay ? maxDay : targetDay;
```

For the second tenant, leave out the argument when advancing from February 28 and `anchor.day` gives you 28. March has room for that day, so the clamp does nothing. There’s no error to catch. You just start the next bill three days early.

## Which bill includes February 28?

I store both ends of the billing period as inclusive dates. For the January 31 move-in, the first bill covers January 31 through February 27. February 28 belongs to the second bill, which runs through March 30.

That’s why I work out the next start first. Once I know it, the current period ends on the preceding calendar day.

There’s a useful check here. Ask for the bill covering March 29. With a drifting start date, March 29 is already in the third cycle. With the original anchor it’s still in the second. Both schedules cover every day exactly once. Checking for gaps and overlaps alone can’t tell them apart.

## Test the month after February

A test that stops at February 28 would pass even if I’d lost the anchor. The [direct test for `addRentalMonths`](https://github.com/Shanu-Kumawat/RentKhata/blob/77c5db950e5ea53eb3ee22511ed031509d7e6ff5/test/e2e/t2_billing_cycle_math_test.dart#L135-L146) goes one step further:

```dart
expect(
  BillingCycleService.addRentalMonths(
    DateTime(2026, 2, 28),
    1,
    originalAnchorDay: 31,
  ),
  DateTime(2026, 3, 31),
);
```

That test supplies the argument itself. It would still pass if the loop forgot to pass it. And the [January 31 test](https://github.com/Shanu-Kumawat/RentKhata/blob/77c5db950e5ea53eb3ee22511ed031509d7e6ff5/test/e2e/t2_billing_cycle_math_test.dart#L46-L62) checks the March 30 boundary through `getCycleByNumber`. That method counts forward from January directly. It never has to remember how it got to February 28.

The [leap-year test](https://github.com/Shanu-Kumawat/RentKhata/blob/77c5db950e5ea53eb3ee22511ed031509d7e6ff5/test/e2e/t2_billing_cycle_math_test.dart#L64-L86) takes the other route. A tenant moves in on February 29, 2028. The test asks `getCycleForDate` which bill covers March 5, 2029. Now the loop has to step through a February that has only 28 days.

The expected bill starts on February 28 and ends on March 28. Lose the anchor and it ends on March 27. Treat the original move-in as a permanent “last day of the month” instruction and it ends on March 30. One assertion on the end date catches both mistakes.
