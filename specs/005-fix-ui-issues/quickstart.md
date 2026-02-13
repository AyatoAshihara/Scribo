# Quickstart: Fix UI Issues

## Prerequisites
- Python 3.11+
- Node.js (for Tailwind/DaisyUI if rebuilding assets, though CDN is used)

## Running the App
1. `cd app`
2. `uvicorn main:app --reload`
3. Open `http://localhost:8000`

## Verifying Fixes
1. **Sidebar**: Open any page, check left sidebar (desktop) or open drawer (mobile). Verify menu items are visible.
2. **Answer Input**: Go to `/problem/st/2024h` (or any problem). Click "設計する" or just view the problem page. Check the answer textarea in the right column. It should have standard rounded corners.
