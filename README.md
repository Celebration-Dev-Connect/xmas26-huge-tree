# The Pilgrim’s Path

**Huge Tree · Celebration Dev Connect Christmas Hackathon**

Someone curious about Alpha may want a person to meet them after church. Someone else may have stopped showing up and would appreciate a call. Our map gives members a way to ask, and gives leaders a way to follow through.

## One-minute demo

1. Open the map, choose **Sign in** and pick **Mary Example** (1001). Mary is the fictional care coordinator. Try any other adult profile to experience a different journey.
2. Open Caesarea Philippi and choose **Ask my leader**. Switch to **Leader → Requests**. Claim the request and set a seven-day follow-up. See the update under your name in the member profile.
3. Return to **Member**, choose Alpha and mark it complete to collect a wax seal. Turn on sound to hear it. Revisit the story through **Badges**.
4. Try the **Scroll** word challenge to unlock Scroll Keeper, or light a lantern for your group's weekly welcome challenge.
5. Explore **4-week review** and **RIZN**. Check the record before reaching out. A draft can be copied but no SMS is sent.

## Live demo of the Living Village and Carry the Light

1. Open **Village** from the map on the projector. Use the public Launchpad URL so phones can reach it. The weekly village at `/village` combines guest lights with group quest lanterns across practice groups. Its goal is eight lights and its week starts on Monday in Edmonton.
2. Choose **New gathering**, set a goal from 1 to 99 (try three) and click **Start gathering**. Choose **Full screen** if supported. A new gathering has its own QR code and starts at zero. Bookmark the projector URL to return to the same gathering after a refresh or deploy.
3. Ask people to scan the code or use **Copy join link**. Each person picks one kind action and taps **Light my lantern**. A new light rises within a few seconds. At the goal, the Star of Bethlehem shines. Guests can undo their own light. The tally keeps counting beyond the 99 lanterns that fit in the sky.
4. In a second browser, sign into a fictional practice profile. Complete Alpha, add a serve team, mark baptism or record an invitation. Watch for campfires, houses, river sparkles and travellers. All gatherings share this scenery. The projector receives aggregate numbers, never names or other visitors’ choices. **Pause motion** stops animation while the tally keeps updating.

The QR code is generated locally. Participation uses a separate, anonymous 30-day browser cookie. Postgres stores a per-gathering hash and one predefined choice per cookie. Anyone with the link can participate. Changing browsers or clearing cookies can create another lantern. Gathering links are for a public demo and do not authenticate participants. No Planning Center sign-in or AI call is needed to join.

## The Scribe

Choose **The Scribe**, sign in with a fictional adult profile and try “I’m new here and would like to make friends.” A small Naive Bayes classifier in the browser suggests **Belonging**. You can skip typing or change the suggestion. Choose **Open my scroll** for a reading, reflection, question, prayer, weekly quest and a link to the first unsealed course. When all six places are sealed the letter points to the collection instead.

- A draft note stays in this tab through refreshes until you open the scroll, sign out or switch profiles. You can reopen the last reflection in the same tab while your next step is unchanged. Only a theme number goes to the app. The server looks up the next step and sends the theme name, Scripture reference and suggested course to OpenRouter. No names, member IDs, contact information, free text, attendance or leader records go to the model.
- The server uses `nvidia/nemotron-3.5-super-vl:free` with a zero price ceiling. It shares generated text for each theme and stage in memory. A restart clears this cache. Invalid responses, a timeout, a missing key or service limits produce a clearly labelled prepared reflection. Generated reflections are prompts for conversation. Check the linked passage with a trusted leader.
- For live generation, configure the GitHub Actions secret `APP_OPENROUTER_API_KEY` and run the manual deployment. Launchpad passes it to the server as a container environment variable. Use a dedicated limited key and revoke it after the event. For local testing supply the same variable via the process environment or leave it unset to test the prepared version. Tests never require a key.

## How the demo works

- Click the snowflake beside the theme control to turn snowfall on or off. It starts off and remembers the setting in this browser. Reduced motion keeps the flakes still.

- Open a missing path such as `/bethlehem` to play No Room at the Inn. Try the three doors to find the lost sheep, then follow the link back to the map.
- Choose **Invite a friend to Alpha** at Caesarea Philippi or in Group quest. Review the text, open an unaddressed draft in your email app or copy it. The app never sends email, saves contacts or awards a lantern for opening a draft.

- Start at the Jordan River and follow the trail down to Jerusalem. Use Previous and Next beneath the map to explore without earning a seal. With a landmark or navigation button focused, use the left and right arrows to move one stop, Home for Jordan River and End for Jerusalem. The ring shows your position and the checks show completed stops.
- The footer shows **System (dark)** or **System (light)** based on the browser’s current preference. The moon or sun previews the opposite theme until reload or a system change. Choose **Light** or **Dark** in the footer to save an override in this browser, or **System** to clear it. Older theme settings reset to System once. Badge sound and snow are browser preferences.
- The six locations are symbolic. The stories connect Joshua 3, Matthew 16, Joshua 6, John 11 and Acts 11 and 2 with Celebration's pathway. The Isaiah puzzle uses excerpts of Isaiah 58:7–9 (KJV).
- [Practice Planning Center](PCO.md) supplies fictional adult profiles, groups, registrations, serving teams, plans and check-ins. The server reads a cached five-minute snapshot using the practice bearer token on loopback. The mock has no OAuth endpoints. Sign-in selects a practice identity for eight hours. Postgres stores a hash of the session cookie so a restart preserves new sign-ins. Signing out revokes the session.
- Anyone can choose an invented adult profile. This is a public demo. Never enter real names or connect real accounts. Badges and answers stay out of the leader dashboard. Badges, serving team, solved puzzles, lantern selections and follow-ups are saved per practice profile in Postgres. Production requires the Launchpad DATABASE_URL. Unsubmitted team and weekly choices stay in this tab until sign-out or a profile switch. Member requests can be withdrawn.
- Adult group leaders see their own group members. The fictional care coordinator sees all queues including RIZN. Group attendance, confirmed past serving plans and check-ins count as activity. Membership and registration alone do not count. RIZN uses its youth roster and the current Edmonton calendar month. The data includes fictional December check-ins and attendance added for the hackathon. Missing records warrant human review.
- Seven-day follow-ups are due dates in the queue, with no outgoing notifications. Inactivity reviews are monthly snapshots of people who currently meet the criteria. The lantern challenge uses the first non-youth group or the welcome team and counts each profile once per week. The profile can see its own selection. The group sees only the total. Older lanterns without a selection still count.
- Artwork includes AI-generated illustrations and Celebration’s logo for the hackathon concept.

## Run and deploy

Use Node 24. From this folder run `npm ci`, then in separate terminals run `npx -y github:Celebration-Dev-Connect/pco-practice-api` and `./launchpad dev`. Open http://localhost:8080. Local data is kept in the ignored .data folder. See [QUICKSTART.md](QUICKSTART.md) and [AGENTS.md](AGENTS.md).

Run `./launchpad test` and `npx tsc --noEmit`. The Tests workflow runs both on every push. Deploy remains manual and repeats the tests before building the image. The tests start their own temporary practice server. Push to main and run `./launchpad deploy`. The workflow builds one container including the practice API and provisions the team Postgres database. Use `./launchpad status` for the URL and `./launchpad logs` for the team page.
