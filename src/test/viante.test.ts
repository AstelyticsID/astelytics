import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { VIANTE_GALLERY, VERIFICATION_THRESHOLD, RECOGNITION_THRESHOLD, livenessConsensus, visibleMatches, whitelistedAttributes, normalizedBox, vianteRequestSchema, decodePhoto } from "@/lib/viante";
import { analyzeViante, authorizedTemporaryFace, parseDetection, parseMatches, parseAttributes, checkVianteLiveness, safeVianteError, startVianteSession, recognizeVianteFrame, endVianteSession } from "@/lib/viante.server";
const cookies = vi.hoisted(() => new Map<string,string>());
vi.mock("@tanstack/react-start/server", () => ({ getCookie: (name: string) => cookies.get(name), setCookie: (name: string, value: string) => cookies.set(name,value), deleteCookie: (name: string) => cookies.delete(name), getRequest: () => new Request("https://example.test/face-live-demo") }));
const bytes = readFileSync("src/assets/kyc-selfie.jpg");
const image = `data:image/jpeg;base64,${bytes.toString("base64")}`;
// Local test-only credentials; no environment secrets are read or logged in these tests.
const config = { recognitionUrl: "https://api.viante.tech", recognitionUsername: "test", recognitionPassword: "test", livenessUrl: "https://liveness.viante.tech", livenessUsername: "test", livenessPassword: "test", sessionSecret: "test-only-session-key" };
const detection = { num_detections: 1, detections: [{ bbox: { x: 120, y: 80, w: 200, h: 240 }, score: .99 }] };
const request = (module: "FACE VERIFICATION" | "FACE SEARCH") => vianteRequestSchema.parse({ module, images: [image,image], dimensions: [{width:800,height:600},{width:800,height:600}], landmarks:5, threshold:90, consent:true });
function fakeFetch(handler: (url: URL, options: RequestInit) => Response | Promise<Response>) {
  const calls: Array<{url:URL; method:string}> = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, options: RequestInit = {}) => { const parsed = new URL(url); calls.push({url:parsed,method:options.method ?? "GET"}); return handler(parsed,options); }));
  return calls;
}
const json = (data: unknown, status=200) => new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}});
afterEach(() => { vi.unstubAllGlobals(); cookies.clear(); });
describe("Viante contract and safeguards", () => {
  it("uses exactly the existing admin:Demo list gallery", () => { expect(VIANTE_GALLERY).toBe("admin:Demo list"); });
  it("uses the 0.9 verification decision threshold", () => { expect(VERIFICATION_THRESHOLD).toBe(.9); });
  it("uses the 0.9 recognition decision threshold", () => { expect(RECOGNITION_THRESHOLD).toBe(.9); });
  it("requires explicit consent", () => { expect(vianteRequestSchema.safeParse({...request("FACE SEARCH"),consent:false}).success).toBe(false); });
  it("accepts a single query photo for database search", () => { expect(vianteRequestSchema.safeParse({...request("FACE SEARCH"),images:[image],dimensions:[{width:800,height:600}]}).success).toBe(true); });
  it("renders original-image box coordinates correctly", () => { expect(normalizedBox(parseDetection(detection)[0]?.box ?? [0,0,0,0],{width:800,height:600})).toEqual([.15,80/600,.25,.4]); });
  it("accepts zero-face detections without making up boxes", () => { expect(parseDetection({num_detections:0,detections:[]})).toEqual([]); });
  it("parses live nested bucket matches from every detected face", () => {
    expect(parseMatches({faces:[
      {bucket_matches:[{face_id:1795295649799714,identity:"temp_reference",similarity:1}]},
      {bucket_matches:[{face_id:"gallery-id",identity:"Gallery Identity",similarity:.4476745}]},
    ]})).toEqual([
      {id:"1795295649799714",identity:"temp_reference",similarity:1},
      {id:"gallery-id",identity:"Gallery Identity",similarity:.4476745},
    ]);
  });
  it("excludes other visitors' temporary identities", () => {
    const match = (identity: string) => ({id:identity,identity,similarity:.99});
    expect(visibleMatches([match("permanent"),match("webcam_other"),match("astwebcam_other"),match("astsearch_own"),match("astsearch_other")],"astsearch_own").map(m=>m.identity)).toEqual(["permanent","astsearch_own"]);
  });
  it("exposes only the seven whitelisted attribute fields", () => {
    expect(Object.keys(whitelistedAttributes({age:30,gender:"male",glasses:false,facial_hair:true,mask:false,headwear:false,emotions:{neutral:.9},race:"excluded",quality:.99,headpose:{yaw:2}}))).toEqual(["age","gender","glasses","facial_hair","mask","headwear","emotions"]);
  });
  it("requires five liveness frames and at least four consistent labels", () => { expect(livenessConsensus(["likely_live","likely_live","likely_live","likely_live","suspected_spoof"])).toBe("likely_live"); expect(livenessConsensus(["suspected_spoof","suspected_spoof","suspected_spoof","suspected_spoof","likely_live"])).toBe("suspected_spoof"); expect(livenessConsensus(["likely_live","likely_live","likely_live","suspected_spoof","suspected_spoof"])).toBe("inconclusive"); expect(livenessConsensus(["likely_live"])).toBe("inconclusive"); });
  it("refuses permanent and Viante webcam identities for cleanup", () => {
    expect(authorizedTemporaryFace("webcam_123","same","same","webcam")).toBe(false);
    expect(authorizedTemporaryFace("permanent","same","same","search")).toBe(false);
    expect(authorizedTemporaryFace("astsearch_aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee","other","owned","search")).toBe(false);
    expect(authorizedTemporaryFace("astsearch_aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee","owned","owned","search")).toBe(true);
  });
  it("validates JPEG/PNG binary content rather than trusting the MIME label", () => { expect(decodePhoto(image).type).toBe("image/jpeg"); expect(()=>decodePhoto("data:image/png;base64,YQ==")).toThrow(); expect(()=>decodePhoto("data:image/webp;base64,YQ==")).toThrow(); });
  it("maps multiple attributes faces and drops forbidden fields", () => { expect(parseAttributes({faces:[{bbox:{x:1,y:2,w:3,h:4},features:{age:30,race:"excluded"}},{bbox:{x:5,y:6,w:7,h:8},features:{mask:true}}]})).toEqual([{box:[1,2,3,4],attributes:{age:"30"}},{box:[5,6,7,8],attributes:{mask:"true"}}]); });
  it("verifies at 0.9 and deletes only its unique astverify bucket", async () => {
    const calls=fakeFetch(url=>url.pathname.includes("detect")?json(detection):url.pathname.includes("matches")?json({matches:[{face_id:"owned",identity:"temp_reference",similarity:.9}]}):url.pathname==="/api/bucket/face"?json({face_id:"owned"}):new Response(null,{status:204}));
    expect((await analyzeViante(config,request("FACE VERIFICATION"))).decision).toBe(true);
    const deletion=calls.find(call=>call.method==="DELETE"); expect(deletion?.url.pathname).toMatch(/^\/api\/bucket\/astverify_[a-f0-9-]+$/); expect(calls.filter(call=>call.method==="DELETE")).toHaveLength(1);
  });
  it("cleans verification in finally when matching fails", async () => {
    const calls=fakeFetch(url=>url.pathname.includes("detect")?json(detection):url.pathname.includes("matches")?json({},500):url.pathname==="/api/bucket/face"?json({face_id:"owned"}):new Response(null,{status:204}));
    await expect(analyzeViante(config,request("FACE VERIFICATION"))).rejects.toThrow(); expect(calls.filter(c=>c.method==="DELETE")).toHaveLength(1);
  });
  it.each([[0, true], [89, true], [90, true], [91, false], [100, false]])("uses the selected %i%% verification threshold", async (threshold, expected) => {
    fakeFetch(url => url.pathname.includes("detect") ? json(detection) : url.pathname.includes("matches") ? json({ matches: [{ face_id: "owned", identity: "temp_reference", similarity: .9 }] }) : url.pathname === "/api/bucket/face" ? json({ face_id: "owned" }) : new Response(null, { status: 204 }));
    const output = await analyzeViante(config, { ...request("FACE VERIFICATION"), threshold });
    expect(output.similarity).toBe(90);
    expect(output.decision).toBe(expected);
  });
  it("does not verify an absent match even at a 0% threshold", async () => {
    fakeFetch(url => url.pathname.includes("detect") ? json(detection) : url.pathname.includes("matches") ? json({ matches: [] }) : url.pathname === "/api/bucket/face" ? json({ face_id: "owned" }) : new Response(null, { status: 204 }));
    expect((await analyzeViante(config, { ...request("FACE VERIFICATION"), threshold: 0 })).decision).toBe(false);
  });
  it.each([1, 2])("uses the selected threshold for %i-image search", async count => {
    fakeFetch(url => url.pathname.includes("detect") ? json(detection) : url.pathname.includes("matches") ? json({ matches: [{ face_id: "permanent", identity: "Gallery Identity", similarity: .9 }] }) : url.pathname === "/api/bucket/face" ? json({ face_id: "owned" }) : new Response(null, { status: 204 }));
    const data = request("FACE SEARCH");
    for (const [threshold, expected] of [[0, true], [90, true], [91, false], [100, false]] as const) {
      const output = await analyzeViante(config, { ...data, images: data.images.slice(0, count), dimensions: data.dimensions.slice(0, count), threshold });
      expect(output.decision).toBe(expected);
    }
  });
  it("applies changing webcam thresholds and never matches an empty response at 0%", async () => {
    let empty = false;
    fakeFetch(url => url.pathname.includes("detect") ? json(detection) : url.pathname === "/api/bucket/face" ? json({ face_id: "owned" }) : json({ matches: empty ? [] : [{ face_id: "permanent", identity: "Gallery Identity", similarity: .9 }] }));
    await startVianteSession(config, image);
    for (const [threshold, expected] of [[0, true], [90, true], [91, false], [100, false]] as const) {
      expect((await recognizeVianteFrame(config, image, threshold)).decision).toBe(expected);
    }
    empty = true;
    expect((await recognizeVianteFrame(config, image, 0)).decision).toBe(false);
  });
  it("surfaces failed verification cleanup instead of returning a successful match", async () => {
    fakeFetch((url, options)=>options.method==="DELETE"?json({},500):url.pathname.includes("detect")?json(detection):url.pathname.includes("matches")?json({matches:[{face_id:"owned",identity:"temp_reference",similarity:.95}]}):json({face_id:"owned"}));
    await expect(analyzeViante(config,request("FACE VERIFICATION"))).rejects.toThrow("cleanup could not be confirmed");
  });
  it("recovers only its exact search identity after an ambiguous enrollment response", async () => {
    let createdIdentity = "";
    const calls=fakeFetch((url,options)=>{
      if (url.pathname.includes("detect")) return json(detection);
      if (url.pathname==="/api/bucket/face") { createdIdentity=url.searchParams.get("identity") ?? ""; return json({unexpected:"response"}); }
      if (url.pathname.endsWith("/list")) return json({faces:[{face_id:"other-id",identity:"webcam_other"},{face_id:"own-id",identity:createdIdentity},{face_id:"permanent-id",identity:"Permanent Identity"}]});
      if (options.method==="DELETE") return new Response(null,{status:204});
      return json({matches:[]});
    });
    await expect(analyzeViante(config,request("FACE SEARCH"))).rejects.toThrow();
    expect(calls.filter(c=>c.method==="DELETE").map(c=>c.url.pathname)).toEqual(["/api/bucket/admin%3ADemo%20list/own-id"]);
  });
  it("searches limit=5 in the shared gallery and deletes only the returned temporary face ID", async () => {
    const calls=fakeFetch(url=>url.pathname.includes("detect")?json(detection):url.pathname.includes("matches")?json({matches:[{face_id:"permanent",identity:"Gallery Identity",similarity:.95}]}):url.pathname==="/api/bucket/face"?json({face_id:"exact temporary/id"}):new Response(null,{status:204}));
    const output=await analyzeViante(config,request("FACE SEARCH")); expect(output.hits?.[0]?.score).toBe(95);
    const enroll=calls.find(c=>c.url.pathname==="/api/bucket/face"); expect(enroll?.url.searchParams.get("bucket_name")).toBe("admin:Demo list"); expect(enroll?.url.searchParams.get("identity")).toMatch(/^astsearch_/);
    expect(calls.find(c=>c.url.pathname.includes("matches"))?.url.searchParams.get("limit")).toBe("5");
    expect(calls.find(c=>c.method==="DELETE")?.url.pathname).toBe("/api/bucket/admin%3ADemo%20list/exact%20temporary%2Fid");
  });
  it("selects the largest face by area in both verification photos, ignoring ghost portraits and invalid entries", async () => {
    let detections = 0;
    const calls = fakeFetch(url => {
      if (url.pathname.includes("detect")) {
        detections += 1;
        return json({ detections: [
          { bbox: { x: 10, y: 10, w: 250, h: 20 }, score: .999 },
          { bbox: { x: 100, y: 60, w: detections === 1 ? 200 : 150, h: 240 }, score: .8 },
          { bbox: { x: 20, y: 20, w: 20, h: 20 }, score: 1 },
          { bbox: { x: 0, y: 0, w: 0, h: 0 } },
        ] });
      }
      if (url.pathname.includes("matches")) return json({ matches: [{ face_id: "owned", identity: "temp_reference", similarity: .95 }] });
      return url.pathname === "/api/bucket/face" ? json({ face_id: "owned" }) : new Response(null, { status: 204 });
    });
    const result = await analyzeViante(config, request("FACE VERIFICATION"));
    expect(result.referenceBox).toEqual([.125, .1, .25, .4]);
    expect(result.probeBox).toEqual([.125, .1, .1875, .4]);
    expect(result.decision).toBe(true);
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(1);
  });
  it.each([1, 2])("rejects verification when photo %i has no valid face", async emptyPhoto => {
    let detections = 0;
    const calls = fakeFetch(() => json(++detections === emptyPhoto ? { detections: [] } : detection));
    await expect(analyzeViante(config, request("FACE VERIFICATION"))).rejects.toThrow("No face was detected");
    expect(calls).toHaveLength(emptyPhoto);
  });
  it("still rejects multiple faces for search", async () => {
    const calls=fakeFetch(()=>json({num_detections:2,detections:[detection.detections[0],detection.detections[0]]})); await expect(analyzeViante(config,request("FACE SEARCH"))).rejects.toThrow("exactly one face"); expect(calls).toHaveLength(1);
  });
  it("sends passive liveness multipart field file and retains the service's real score", async () => {
    fakeFetch((_url,options)=>{ expect(options.body).toBeInstanceOf(FormData); expect((options.body as FormData).get("file")).toBeInstanceOf(Blob); return json({result:"likely_live",live_score:.87}); });
    expect(await checkVianteLiveness(config,image)).toEqual({result:"likely_live",live_score:.87});
  });
  it("maps liveness 422 to NO_FACE", async () => { fakeFetch(()=>json({},422)); try { await checkVianteLiveness(config,image); expect.fail("Expected error"); } catch(e) { expect(safeVianteError(e).code).toBe("NO_FACE"); } });
  it("maps liveness 429 to RATE_LIMITED", async () => { fakeFetch(()=>json({},429)); try { await checkVianteLiveness(config,image); expect.fail("Expected error"); } catch(e) { expect(safeVianteError(e).code).toBe("RATE_LIMITED"); } });
  it("sanitizes liveness authentication failures", async () => { fakeFetch(()=>json({private_provider_detail:"not-for-browser"},401)); try { await checkVianteLiveness(config,image); expect.fail("Expected error"); } catch(e) { expect(safeVianteError(e).code).toBe("AUTHENTICATION"); expect(safeVianteError(e).message).not.toContain("not-for-browser"); } });
  it("maps timeouts to a safe TIMEOUT result", async () => { fakeFetch(()=>{ throw new DOMException("provider detail","TimeoutError"); }); try { await checkVianteLiveness(config,image); expect.fail("Expected error"); } catch(e) { expect(safeVianteError(e).code).toBe("TIMEOUT"); } });
  it("never sends Basic Auth to an unapproved host", async () => { const calls=fakeFetch(()=>json({})); await expect(checkVianteLiveness({...config,livenessUrl:"https://unapproved.example"},image)).rejects.toThrow("configuration"); expect(calls).toHaveLength(0); });
  it("keeps webcam deletion ownership inside an encrypted cookie and refuses tampering", async () => {
    const calls=fakeFetch(url=>url.pathname.includes("detect")?json(detection):url.pathname==="/api/bucket/face"?json({face_id:"owned-session-id"}):url.pathname.includes("matches")?json({matches:[]}):new Response(null,{status:204}));
    await startVianteSession(config,image); const cookie=cookies.get("astelytics_face_session"); expect(cookie).toBeDefined(); expect(cookie).not.toContain("owned-session-id");
    await recognizeVianteFrame(config,image); await endVianteSession(config);
    expect(calls.find(c=>c.method==="DELETE")?.url.pathname).toBe("/api/bucket/admin%3ADemo%20list/owned-session-id"); expect(cookies.size).toBe(0);
    cookies.set("astelytics_face_session","arbitrary-client-face-id"); await expect(endVianteSession(config)).rejects.toThrow("invalid"); expect(calls.filter(c=>c.method==="DELETE")).toHaveLength(1);
  });
  it("returns the enrolled session ID and compares inline frames only to that reference", async () => {
    let identity = "";
    fakeFetch(url => {
      if (url.pathname.includes("detect")) return json(detection);
      if (url.pathname === "/api/bucket/face") { identity = url.searchParams.get("identity") ?? ""; return json({ face_id: "owned-reference" }); }
      return json({ matches: [{ face_id: "unrelated", identity: "Permanent Identity", similarity: .99 }, { face_id: "owned-reference", identity, similarity: .85 }] });
    });
    const enrolled = await startVianteSession(config, image);
    expect(enrolled.sessionId).toBe(identity);
    expect(enrolled.referenceId).toBe("owned-reference");
    const result = await recognizeVianteFrame(config, image, 90, enrolled.sessionId);
    expect(result.similarity).toBe(85);
    expect(result.decision).toBe(false);
    expect(result.hits?.map(hit => hit.id)).toEqual(["owned-reference"]);
  });
  it("rejects stale frame sessions and never deletes a newer session for a stale stop", async () => {
    const calls = fakeFetch(url => url.pathname.includes("detect") ? json(detection) : url.pathname === "/api/bucket/face" ? json({ face_id: "owned-reference" }) : new Response(null, { status: 204 }));
    const enrolled = await startVianteSession(config, image);
    await expect(recognizeVianteFrame(config, image, 90, "stale-session")).rejects.toThrow("session changed");
    await endVianteSession(config, "stale-session");
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(0);
    expect(cookies.size).toBe(1);
    await endVianteSession(config, enrolled.sessionId);
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(1);
    expect(cookies.size).toBe(0);
  });
  it("reproduces cookie loss and recognizes with exact IDs plus server-issued proof instead", async () => {
    let identity = "";
    const calls = fakeFetch(url => {
      if (url.pathname.includes("detect")) return json(detection);
      if (url.pathname === "/api/bucket/face") { identity = url.searchParams.get("identity") ?? ""; return json({ face_id: "cookie-independent-face" }); }
      if (url.pathname.includes("matches")) return json({ matches: [{ face_id: "cookie-independent-face", identity, similarity: .97 }, { face_id: "unrelated", identity: "Permanent Identity", similarity: .99 }] });
      return new Response(null, { status: 204 });
    });
    const enrolled = await startVianteSession(config, image);
    cookies.clear();
    await expect(recognizeVianteFrame(config, image, 90, enrolled.sessionId)).rejects.toThrow("Start a recognition session first.");
    const result = await recognizeVianteFrame(config, image, 90, enrolled.sessionId, enrolled.sessionToken, enrolled.referenceId);
    expect(result.similarity).toBe(97);
    expect(result.decision).toBe(true);
    expect(result.hits?.map(hit => hit.id)).toEqual(["cookie-independent-face"]);
    await endVianteSession(config, enrolled.sessionId, enrolled.sessionToken, enrolled.referenceId);
    expect(calls.filter(call => call.method === "DELETE").map(call => call.url.pathname)).toEqual(["/api/bucket/admin%3ADemo%20list/cookie-independent-face"]);
  });
  it("rejects tampered proof and substituted reference IDs before any matching or deletion", async () => {
    const calls = fakeFetch(url => url.pathname.includes("detect") ? json(detection) : json({ face_id: "owned-face" }));
    const enrolled = await startVianteSession(config, image);
    cookies.clear();
    const initial = calls.length;
    await expect(recognizeVianteFrame(config, image, 90, enrolled.sessionId, "arbitrary-proof", enrolled.referenceId)).rejects.toThrow("session is invalid");
    await expect(recognizeVianteFrame(config, image, 90, enrolled.sessionId, enrolled.sessionToken, "someone-else")).rejects.toThrow("does not belong");
    await expect(endVianteSession(config, enrolled.sessionId, enrolled.sessionToken, "someone-else")).rejects.toThrow("does not belong");
    expect(calls).toHaveLength(initial);
  });
  it("cleans an old token-owned ID without removing a newer session cookie", async () => {
    let count = 0;
    const calls = fakeFetch(url => url.pathname.includes("detect") ? json(detection) : url.pathname === "/api/bucket/face" ? json({ face_id: `owned-${++count}` }) : new Response(null, { status: 204 }));
    const old = await startVianteSession(config, image);
    cookies.clear();
    await startVianteSession(config, image);
    const newerCookie = cookies.get("astelytics_face_session");
    await endVianteSession(config, old.sessionId, old.sessionToken, old.referenceId);
    expect(cookies.get("astelytics_face_session")).toBe(newerCookie);
    expect(calls.filter(call => call.method === "DELETE").map(call => call.url.pathname)).toEqual(["/api/bucket/admin%3ADemo%20list/owned-1"]);
  });
  it("rejects an expired stateless proof and cleans only its enrolled reference", async () => {
    const calls = fakeFetch(url => url.pathname.includes("detect") ? json(detection) : url.pathname === "/api/bucket/face" ? json({ face_id: "expired-reference" }) : new Response(null, { status: 204 }));
    const now = Date.now();
    const enrolled = await startVianteSession(config, image);
    cookies.clear();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now + 16 * 60 * 1000);
    try {
      await expect(recognizeVianteFrame(config, image, 90, enrolled.sessionId, enrolled.sessionToken, enrolled.referenceId)).rejects.toThrow("session expired");
      expect(calls.filter(call => call.url.pathname.includes("matches"))).toHaveLength(0);
      expect(calls.filter(call => call.method === "DELETE").map(call => call.url.pathname)).toEqual(["/api/bucket/admin%3ADemo%20list/expired-reference"]);
    } finally { clock.mockRestore(); }
  });
});