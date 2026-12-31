---
title: "February has 28 days. March still has 31."
description: "How I keep Rent Khata’s billing cycles tied to the day a tenant moved in, even when that day disappears for a month."
published: "2026-12-31"
project: rent-khata
status: published
---

Two tenants move in on January 28 and January 31. In 2026, their next billing cycles both start on February 28. When should the ones after that start?

If all I keep is February 28, I can’t answer that question.

## Keep the move-in day

Rent Khata bills by the anniversary of the move-in date. I use the last day of a short month when the anniversary doesn’t exist. That gives me a valid date for February, but it also throws away information. The two tenants should be back on different schedules in March.

| Move-in | February start | March start |
| --- | --- | --- |
| Jan 28 | Feb 28 | Mar 28 |
| Jan 31 | Feb 28 | Mar 31 |

The detail that matters in `BillingCycleService` is the extra argument to `addRentalMonths`. Here’s the call inside the loop that finds the cycle containing a given date:

```dart
final nextCycleStart = addRentalMonths(
  cycleStart,
  1,
  originalAnchorDay: service._originalAnchorDay,
);
```

`cycleStart` advances each time through the loop. The original day stays put. For the second tenant, the calculation in March is the smaller of 31 and 31. Using the previous start’s day instead would give me the smaller of 28 and 31.

## Which bill includes February 28?

I store both ends of the billing period as inclusive dates. For the January 31 move-in, the first bill covers January 31 through February 27. February 28 belongs to the second bill, which runs through March 30.

That’s why I work out the next start first. Once I know it, the current period ends on the preceding calendar day.

## Test the month after February

A test that stops at February 28 would pass even if I’d lost the anchor. The direct test for `addRentalMonths` goes one step further: it takes the clamped date, passes 31 as the original day and checks for March 31.

The other case I like is a tenant who moved in on February 29, 2028. A year later the cycle starts on February 28, 2029 and ends on March 28. The next start is March 29. Treating a move-in on the last day of a month as a permanent “end of month” instruction would get that one wrong too.
