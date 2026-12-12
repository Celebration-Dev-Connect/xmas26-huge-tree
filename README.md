# The Pilgrim’s Path

**Huge Tree · Celebration Dev Connect Christmas Hackathon**

Someone curious about Alpha may want a person to meet them after church. Someone else may have stopped showing up and would appreciate a call. Our map gives members a way to ask, and gives leaders a way to follow through.

## One-minute demo

1. Open the map, choose **Sign in** and pick **Mary Example** (1001). Mary is the fictional care coordinator. Try any other adult profile to experience a different journey.
2. Open Caesarea Philippi and choose **Ask my leader**. Switch to **Leader → Requests**. Claim the request and set a seven-day follow-up. See the update under your name in the member profile.
3. Return to **Member**, choose Alpha and mark it complete to collect a wax seal. Turn on sound to hear it. Revisit the story through **Badges**.
4. Try the **Scroll** word challenge to unlock Scroll Keeper, or light a lantern for your group's weekly welcome challenge.
5. Explore **4-week review** and **RIZN**. Check the record before reaching out. A draft can be copied but no SMS is sent.

## How the demo works

- Open a missing path such as `/bethlehem` to play No Room at the Inn. Try the three doors to find the lost sheep, then follow the link back to the map.
- Choose **Invite a friend to Alpha** at Caesarea Philippi or in Group quest. Review the text, open an unaddressed draft in your email app or copy it. The app never sends email, saves contacts or awards a lantern for opening a draft.

- Start at the Jordan River and follow the trail down to Jerusalem. Use Previous and Next beneath the map to explore without earning a seal. With a landmark or navigation button focused, use the left and right arrows to move one stop, Home for Jordan River and End for Jerusalem. The ring shows your position and the checks show completed stops.
- Use the moon or sun beside the sound button to switch between parchment and dark mode in either workspace. The app follows your device until you choose a theme, then remembers it in this browser across practice profiles.
- The six locations are symbolic. The stories connect Joshua 3, Matthew 16, Joshua 6, John 11 and Acts 11 and 2 with Celebration's pathway. The Isaiah puzzle uses excerpts of Isaiah 58:7–9 (KJV).
- [Practice Planning Center](PCO.md) supplies fictional adult profiles, groups, registrations, serving teams, plans and check-ins. The server reads a cached five-minute snapshot using the practice bearer token on loopback. The mock has no OAuth endpoints. Sign-in selects a practice identity for an eight-hour, in-memory session. Restarting the app requires signing in again.
- Anyone can choose an invented adult profile. This is a public demo. Never enter real names or connect real accounts. Badges and answers stay out of the leader dashboard. Progress and tasks are saved per practice profile in Postgres. Member requests can be withdrawn.
- Adult group leaders see their own group members. The fictional care coordinator sees all queues including RIZN. Group attendance, confirmed past serving plans and check-ins count as activity. Membership and registration alone do not count. RIZN uses its youth roster and the current Edmonton calendar month. The data includes fictional December check-ins and attendance added for the hackathon. Missing records warrant human review.
- Seven-day follow-ups are due dates in the queue, with no outgoing notifications. Inactivity reviews are monthly snapshots of people who currently meet the criteria. The lantern challenge uses the first non-youth group or the welcome team and counts each profile once per week. Its contributions store no activity description.
- Artwork includes AI-generated illustrations and Celebration’s logo for the hackathon concept.

## Run and deploy

Use Node 24. From this folder run `npm ci`, then in separate terminals run `npx -y github:Celebration-Dev-Connect/pco-practice-api` and `./launchpad dev`. Open http://localhost:8080. Local data is kept in the ignored .data folder. See [QUICKSTART.md](QUICKSTART.md) and [AGENTS.md](AGENTS.md).

Run `./launchpad test` and `npx tsc --noEmit`. The Tests workflow runs both on every push. Deploy remains manual and repeats the tests before building the image. The tests start their own temporary practice server. Push to main and run `./launchpad deploy`. The workflow builds one container including the practice API and provisions the team Postgres database. Use `./launchpad status` for the URL and `./launchpad logs` for the team page.
