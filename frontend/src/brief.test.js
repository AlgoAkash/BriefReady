import {test} from "node:test";
import assert from "node:assert/strict";
import {makeBrief,highlightParts,effectiveStatus} from "./brief.js";
const original="Build a website. Need it ASAP.";
const review={original,requirements:[
  {id:"r1",field:"Scope",value:"Build a website.",status:"CONFIRMED",sourceStart:0,sourceEnd:16,quote:"Build a website."},
  {id:"r2",field:"Deadline",value:"Need it ASAP.",status:"UNCLEAR",sourceStart:17,sourceEnd:30,quote:"Need it ASAP."},
  {id:"r3",field:"Budget",value:"Not specified",status:"MISSING",sourceStart:null,sourceEnd:null,quote:null}
],questions:[{field:"Deadline",priority:"BLOCKER",question:"What date?",requirementId:"r2"},{field:"Budget",priority:"BLOCKER",question:"What budget?",requirementId:"r3"}]};
test("confirmed scope and unresolved decisions stay separate",()=>{const b=makeBrief(review);assert.match(b,/SOURCE-LINKED CONFIRMED SCOPE\n- \[ \] Scope: Build a website\./);assert.match(b,/Deadline: TBD/);assert.match(b,/Budget: TBD/);});
test("exact source highlight",()=>{assert.deepEqual(highlightParts(original,review.requirements[0]),["","Build a website."," Need it ASAP."]);assert.deepEqual(highlightParts(original,{...review.requirements[0],quote:"invented"}),[original,"",""]);});
test("manual input is separately labelled",()=>{const b=makeBrief(review,{r2:{value:"2027-02-01",confirmed:true}});assert.match(b,/Deadline: 2027-02-01 \(reviewer input, not original evidence\)/);assert.doesNotMatch(b,/What date\?/);assert.match(b,/What budget\?/);});
test("tentative edit does not become confirmed",()=>{const b=makeBrief(review,{r3:{value:"₹5000",confirmed:false}});assert.match(b,/Budget: TBD \(proposed: ₹5000\)/);assert.match(b,/What budget\?/);});
test("checklist state and status",()=>{assert.match(makeBrief(review,{}, {r1:true}),/\[x\] Scope:/);assert.equal(effectiveStatus(review.requirements[1],{confirmed:true,value:"date"}),"REVIEWED");});
