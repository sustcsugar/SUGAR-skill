---
name: sugar-tdd
description: Implement behavior one slice at a time through public interfaces, observing each test fail for the expected reason before making the minimal change.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Test First

Agree with the user on the public interface to verify. Read one concrete input, action, and expected outcome from the spec, then write a test that observes behavior through that interface. Derive the expectation from a business example or confirmed rule.

Run the test first and confirm the failure identifies missing behavior. If it already passes, verify existing behavior or choose a sample that distinguishes the old implementation from the new one. Make the minimal change, rerun the same test, and check affected regressions. Record the result, then proceed to the next behavior.
