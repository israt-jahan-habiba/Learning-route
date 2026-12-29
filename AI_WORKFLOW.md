# AI workflow

> DRAFT NOTES, NOT READY TO SUBMIT. The brief asks for your own words.
> Replace every "YOUR ANSWER" with your own writing, then delete this box and the "Facts" lists.

## 1. Why did you use AI?

Facts:
- Tool: Claude (Anthropic).
- From one prompt and the brief, Claude wrote the code, tests and README and made the first design decisions (layout, colours, fonts, planner rules, mock data).

YOUR ANSWER: Why did you use it? What did you check, change or decide yourself afterwards?

## 2. How did you use AI to think through the problem?

Facts:
- First prompt, exactly as typed, sent with the assessment brief: "read all the instructions properly nd do it 100% accurately for me"
- A test Claude wrote expected the robotics step to move into position 1. React tied on score and stayed there; Claude corrected the test.
- A screenshot showed "1 step replaced" when a step had been removed with nothing in its place; Claude fixed the message.

YOUR ANSWER: 2-3 real prompts you typed and what came of each.

YOUR ANSWER: One suggestion you disagreed with or rewrote, and why.

## 3. How will you go forward from here?

Facts about the current code:
- The planner and step list run in the browser.
- Note matching is keyword-only.
- Pins, skips and updates are lost on refresh.
- There is no request failure or retry state, because there are no requests.

YOUR ANSWER: What breaks or feels slow first with a real backend and thousands of students? Which 2-3 things would you build next?
