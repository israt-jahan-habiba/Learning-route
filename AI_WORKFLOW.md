# AI Workflow

## 1. Why did you use AI, and what did you decide on your own?

I used AI to understand the assessment requirements, save development time, and build the initial application using React, TypeScript, and Tailwind CSS.

After reviewing the initial solution, I focused on making the learning plan more relevant to the student's updated interests. I decided that negative statements should not trigger incorrect recommendations and that learning steps should be reordered according to the student's current priorities while preserving pinned steps. I also wanted to keep the application simple without adding unnecessary features.

## 2. How did you use AI to think through the problem?

I used Claude for the initial application development and ChatGPT to review the implementation against the assessment requirements, identify limitations, and evaluate potential improvements.

My initial prompt was:

> read all the instructions properly nd do it 100% accurately for me

After reviewing the initial implementation, Claude presented several areas for improvement. I identified two issues that could negatively affect the user experience:

- **Handling negative statements:** The application incorrectly interpreted statements such as "I don't like robotics" as a positive interest in robotics. I wanted the recommendation logic to recognize negative statements and avoid misleading suggestions.
- **Dynamic learning priorities:** React remained the first recommended step even after the student expressed a new interest in robotics. I wanted unpinned steps to be reordered according to the student's updated priorities while preserving pinned steps.

When Claude asked for my feedback, I responded:

> I disagreed with two parts of the AI-generated solution. First, the app interpreted “I don't like robotics” as a positive interest in robotics, which could lead to incorrect recommendations. Second, React remained the first suggested step even after the student selected robotics as a new interest. I wanted the recommendations to reflect the student's updated interests and priorities while respecting pinned steps.

Based on this feedback, the recommendation logic was refined to handle negative statements and dynamically reorder unpinned learning steps.

This process helped me understand the importance of critically evaluating AI-generated solutions, identifying edge cases, and making engineering decisions based on actual user needs rather than accepting generated output without review.

## 3. How will you go forward from here?

If thousands of students used this application with a real backend, the first challenges would likely be slow API responses, unnecessary requests, and keeping student data synchronized.

I would focus on three improvements:

- **API optimization and caching:** Reduce unnecessary requests and improve response times.
- **Persistent student profiles:** Save learning plans, preferences, and pinned steps so students can continue after refreshing or switching devices.
- **Error handling and retry options:** Provide clear feedback when the backend is slow or unavailable without losing the student's current learning plan.

I would prioritize reliability, performance, and user experience before introducing more complex features.
