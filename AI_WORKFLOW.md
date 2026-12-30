# AI workflow

Tool used: Claude. It wrote the first version of the code, tests and README, including the initial design and planner rules.

## 1. Why did you use AI?

I used AI to save time, understand the assessment requirements, and help with the React components, TypeScript logic, and UI design. I reviewed the generated code against the assessment instructions and focused on whether the application clearly explained changes to the student's learning plan. I also wanted to keep the application simple and avoid unnecessary features.

## 2. How did you use AI to think through the problem?

**Example 1: first build.** I sent the assessment brief with this prompt:

> read all the instructions properly nd do it 100% accurately for me

Claude built the first version and pointed out choices I could challenge, including how notes were read and how steps were ordered.

**Example 2: a suggestion I disagreed with.** Claude asked which of its choices I wanted changed, and I picked two. My explanation:

> I disagreed with two parts of the AI-generated solution. First, the app interpreted “I don't like robotics” as a positive interest in robotics, which could lead to incorrect recommendations. Second, React remained the first suggested step even after the student selected robotics as a new interest. I wanted the recommendations to reflect the student's updated interests and priorities while respecting pinned steps.

What changed:

- Negated phrases such as "I don't like robotics" no longer count.
- Unpinned steps are now ordered by current priority, so the robot project moves to step 1. Pinned steps stay where they are.
- Because steps can now move, the before view became a list showing what was removed or moved, and why.

## 3. How will you go forward from here?

The first issues would probably be slow API responses, repeated requests, and keeping each student's learning plan synchronized with the backend.

I would focus on three improvements:

- **API optimization and caching:** Reduce unnecessary requests and improve loading speed.
- **Persistent student profiles:** Save learning plans, preferences, and pinned steps so students can continue after refreshing or switching devices.
- **Error handling:** Add clear error messages and retry options when the backend is slow or unavailable.

I would prioritize reliability and user experience before adding more complex features.
