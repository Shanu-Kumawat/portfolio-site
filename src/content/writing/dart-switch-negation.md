---
title: "The missing ! in Dart’s switch assist"
description: "Dart’s analysis server produced the same switch for opposite conditions. Here’s where the negation disappeared and why the fix declines the edit."
published: "2027-01-01"
project: dart-sdk
event: switch
status: published
---

Change `is` to `is!` in an `if` statement and the opposite branch runs. Ask the old Dart assist to convert each version to a switch and you get the same code, byte for byte.

`deakjahn` [reported the inversion](https://github.com/dart-lang/sdk/issues/64909) using Dart 3.13.7 in Android Studio. The local reproduction used `3.15.0-edge` at `a558d631a31`. I didn’t run the reporter’s SDK.

## Follow one value

Here’s the input from the November 18, 2026 probe:

```dart
if (other is! Colors) {
  print('then');
} else {
  print('else');
}
```

And here’s the recorded output of **Convert to switch statement**:

```dart
switch (other) {
  case Colors():
    print('then');
  default:
    print('else');
}
```

Look at the two `print` calls. They’re in the same order. What changed is the set of values that can reach the first one.

<figure class="comparison">
  <figcaption>Trace the original condition and the generated pattern.</figcaption>
  <fieldset>
    <legend>Choose a value for <code>other</code></legend>
    <label><input type="radio" name="other" value="colors" checked> A Colors instance</label>
    <label><input type="radio" name="other" value="null"> null</label>
  </fieldset>
  <table>
    <caption>other is a Colors instance</caption>
    <thead><tr><th>Test</th><th>Matches?</th><th>Prints</th></tr></thead>
    <tbody>
      <tr><th scope="row">is! Colors</th><td>No</td><td>else</td></tr>
      <tr><th scope="row">case Colors()</th><td>Yes</td><td>then</td></tr>
    </tbody>
  </table>
  <table>
    <caption>other is null</caption>
    <thead><tr><th>Test</th><th>Matches?</th><th>Prints</th></tr></thead>
    <tbody>
      <tr><th scope="row">is! Colors</th><td>Yes</td><td>then</td></tr>
      <tr><th scope="row">case Colors()</th><td>No</td><td>else</td></tr>
    </tbody>
  </table>
</figure>

For an instance of `Colors`, the original prints `else`. The switch prints `then`. Both snippets parse. Checking that the generated code compiles would have missed the bug.

## Where the token went

The analysis server builds a list of cases from the `if` chain. For each condition it needs a subject to switch on and a pattern to put after `case`. By the time it writes out the bodies, that choice has already been made.

For an `IsExpression`, `_patternOfBoolCondition` read the expression (`other`) and the type (`Colors`). The `!` has its own place in the syntax tree: `node.notOperator`. The old code never read it.

That explains the identical output. Both inputs reached the code that turns an interface type into an object pattern with the same subject and the same type. By then, there was nothing left to tell `is` and `is!` apart.

## A different failure at the same line

Trying `x is String?` exposed a second problem. The assist kept the `?` and appended `()`, producing `case String?():`. This time the parser rejected the result at the question mark.

It’s tempting to drop the `?` to make that parse. Try `x = null` first. The original `is String?` accepts it. `case String():` doesn’t.

The distinction is between pattern forms. A separate probe with `case String? _:` matched a string and `null`, and rejected an integer. So a nullable type can be useful in a pattern. The object pattern the assist was generating was the problem.

## Why decline the edit?

For the first example, you could swap the two bodies. Now take the shape of the chain in the regression test:

```dart
if (x case int()) {
  // first
} else if (x is! String) {
  // second
} else {
  // last
}
```

An integer also satisfies `is! String`. It must still reach the first body. A rewrite has to preserve which test gets the first chance to match. There’s no direct negated object pattern to put in the second slot.

In [my issue comment](https://github.com/dart-lang/sdk/issues/64909#issuecomment-6988028209) I laid out three options: swap bodies for a simple pair and skip chains, decline negated tests, or keep the test in a guard. [Brian Wilkerson chose to decline](https://github.com/dart-lang/sdk/issues/64909#issuecomment-6993782450) and asked that nullable types be excluded too.

Here’s the [guard that landed](https://github.com/dart-lang/sdk/blob/9b482a21ab0c09ac19635a9f0a6062eb82096ebb/pkg/analysis_server/lib/src/services/correction/dart/convert_to_switch_statement.dart#L161-L175):

```dart
var type = node.type.typeOrThrow;
if (node.notOperator != null ||
    type.nullabilitySuffix != NullabilitySuffix.none) {
  return null;
}
```

Returning `null` here stops construction of the whole switch. There’s no partial edit to apply. The follow-up probe still got conversions for a positive type test and `x != null`.

The nullable check is broad. For example, the old path for `void Function()?` used the form `case void Function()? _:`. A separate probe showed that this parses and matches `null`. The new check declines that conversion too.

## What went upstream

The [merged change](https://github.com/dart-lang/sdk/commit/9b482a21ab0c09ac19635a9f0a6062eb82096ebb) added three tests. Each ends in `assertNoAssist()`: a single `is! List<int>` test, a nullable `is List<int>?` test, and a negated test inside a chain. The recorded November 22 run passed all 38 tests in that file. The comparisons of generated output and the pattern experiments were separate probes.

I directed the investigation, checked claims against a second agent’s review, rewrote the public issue comment and relayed corrections. AI agents wrote the reproduction harness, probes, implementation and tests. I checked and uploaded the change. Brian Wilkerson and Samuel Rawlins reviewed [CL 579720](https://dart-review.googlesource.com/c/sdk/+/579720). The commit queue merged it upstream on November 20, 2026.
