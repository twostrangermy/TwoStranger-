# TwoStranger.my

Anonymous 18+ text chat. Next.js, TypeScript, Tailwind, Supabase.

## Run it on your computer
1. Install Node.js (LTS) from https://nodejs.org
2. In this folder run: `npm install`
3. Copy the settings file: `cp .env.example .env.local` (Windows: `copy .env.example .env.local`)
4. Run: `npm run dev` and open http://localhost:3000

## Supabase keys (needed from Milestone 2)
1. Go to https://supabase.com/dashboard and create a project.
2. Open Project Settings, then API Keys.
3. Put the Project URL, the anon key and the service_role key in `.env.local`.
4. Never share or commit the service_role key.

## Status
- [x] 1. Foundation and homepage (shadcn/ui not added yet)
- [ ] 2. Database, sign-in, profiles (partly done: no password reset, guest upgrade or avatar yet)
- [ ] 3. Matching and chat
- [ ] 4. Friends, messages, notifications
- [ ] 5. Moderation and admin
- [ ] 6. Testing and deployment
