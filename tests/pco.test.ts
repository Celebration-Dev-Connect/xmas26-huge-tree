// Starts the Practice Planning Center with this repo's pco-data/ and checks the client.
// A broken pco-data/ fails here, so it fails the deploy before going live.
import { spawn, type ChildProcess } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { directory, pcoGet, type PcoRecord } from "../src/pco.ts";

const CMD = process.env.PCO_PRACTICE_CMD ?? "npx -y github:Celebration-Dev-Connect/pco-practice-api";
let standIn: ChildProcess;

beforeAll(async () => {
  standIn = spawn(`${CMD} --data pco-data --port 0`, { shell: true, stdio: ["ignore", "pipe", "pipe"] });
  let errors = "";
  standIn.stderr?.on("data", (d) => (errors += d));
  process.env.PCO_BASE_URL = await new Promise<string>((resolve, reject) => {
    standIn.stdout?.on("data", (d) => {
      const m = /on (http:\/\/\S+)/.exec(String(d));
      if (m) resolve(m[1]);
    });
    standIn.on("exit", () => reject(new Error(`The Practice Planning Center didn't start:\n${errors}`)));
  });
}, 120_000);

afterAll(() => {
  standIn?.kill();
});

describe("Planning Center client", () => {
  it("lists people in PCO's layout", async () => {
    const res = await pcoGet<PcoRecord[]>("/people/v2/people?per_page=5");
    expect(res.data.length).toBeGreaterThan(0);
    expect(res.data[0].type).toBe("Person");
    expect(typeof res.data[0].id).toBe("string");
    expect(res.meta?.total_count).toBeGreaterThan(0);
  });
});
it('combines invented volunteer plans, check-ins, group attendance and signups',async()=>{
  const d=await directory(Date.parse('2026-12-12T17:00:00Z'));
  expect(d.list.length).toBeGreaterThan(200);
  expect(d.byId.get('1001')?.teams).toContain('Parking');
  expect(d.list.some(p=>p.signal==='Group attendance')).toBe(true);
  expect(d.list.some(p=>p.signal==='Confirmed serving plan')).toBe(true);
  expect(d.list.some(p=>p.youthCheck>Date.parse('2026-12-01'))).toBe(true);
  expect(d.list.some(p=>p.registrations.includes('Alpha'))).toBe(true);
},30000);
