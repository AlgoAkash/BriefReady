package com.briefready;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.regex.*;
import java.util.stream.Collectors;

public class ReviewService {
    public enum Status { CONFIRMED, UNCLEAR, MISSING }
    public record Requirement(String id,String field,String value,Status status,Integer sourceStart,Integer sourceEnd,String quote,String reason){}
    public record Question(String field,String question,String priority,String requirementId){}
    public record Review(String original,List<Requirement> requirements,List<String> checklist,List<Question> questions,String brief){}
    record Rule(String field,Pattern mention,Pattern concrete,String question,int priority){}
    record Segment(int start,int end,String text){}
    private static Pattern p(String regex){return Pattern.compile(regex,Pattern.CASE_INSENSITIVE|Pattern.UNICODE_CASE);}
    private static Rule rule(String field,String mention,String precise,String question,int priority){return new Rule(field,p(mention),p(precise),question,priority);}
    private static final List<Rule> RULES = List.of(
        rule("Project scope","\\b(website|site|portal|app|application|dashboard|landing page|portfolio|redesign|maintenance|migration|integration|system)\\b","\\b(build|create|develop|design|redesign|fix|maintain|migrate|integrate|need|want|require|deliver)\\b.*\\b(website|site|portal|app|application|dashboard|landing page|portfolio|maintenance|migration|integration|system)\\b|\\b(website|site|app|application|dashboard|portal)\\b.*\\b(must|should|needs?)\\b","What product and boundaries are in scope, and what is explicitly out of scope?",1),
        rule("Deliverables","\\b(pages?|screens?|deliverables?|reports?|exports?|modules?|home|contact|portfolio|work|about)\\b","\\b\\d+[- ]?(?:pages?|screens?|reports?|modules?)\\b|\\b(?:home|about|work|contact|pricing|products?|dashboard)\\s*(?:,|and|/)\\s*(?:home|about|work|contact|pricing|products?|dashboard)\\b|\\b(?:deliver|export|provide|include)\\b.*\\b(?:pdf|csv|report|documentation|source code|prototype)\\b","Which specific pages, screens, files or deliverables should be included?",1),
        rule("Functionality","\\b(contact|form|login|sign[ -]?in|search|filter|payment|checkout|booking|upload|download|notifications?|authentication|workflow|features?|email|account|register|registration|cart|crud|export|api)\\b","\\b(contact form|login|sign[ -]?in|search|filter|payment|checkout|booking|upload|download|notifications?|authentication|registration|cart|crud|export|api integration)\\b.*|\\b(send|submit|edit|view|create|delete|track|manage|receive|book|pay)\\b.*\\b(form|request|account|order|email|report|file|booking|payment|data)\\b","What must each interaction do, including inputs, outputs and success behavior?",1),
        rule("Device support","\\b(mobile|responsive|desktop|tablet|browser|accessibility|accessible)\\b","\\b(mobile[- ]friendly|responsive|desktop|tablet|chrome|safari|keyboard|wcag|accessible)\\b","Which devices, browsers and accessibility requirements must be supported?",2),
        rule("Delivery date","\\b(deadline|delivery|deliver by|due|by|asap|urgent|soon|tomorrow|next week|friday|monday|tuesday|wednesday|thursday|saturday|sunday)\\b|\\b\\d{4}-\\d{2}-\\d{2}\\b","\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b\\d{1,2}[ /.-](?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?[ ,]+\\d{4}\\b|\\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?\\s+\\d{1,2},?\\s+\\d{4}\\b","What specific delivery date and time, and are intermediate milestones required?",1),
        rule("Budget","\\b(budget|cost|price|pricing|fees?|afford|cheap|expensive|quote|inr|usd|rupees|dollars)\\b|[$₹€£]","(?:[$₹€£]\\s*\\d[\\d,]*(?:\\.\\d+)?|\\b(?:inr|usd|eur|gbp)\\s*\\d[\\d,]*|\\b\\d[\\d,]*\\s*(?:inr|usd|rupees|dollars|eur|gbp)\\b)","What budget or approval limit should we use, including any recurring costs?",1),
        rule("Content & assets","\\b(logo|copy|content|images?|photos?|brand assets?|text|product data|assets?)\\b","\\b(i|we|client|you|team)\\s+(?:will|shall|must|can)\\s+(?:send|provide|supply|write|create|share)\\b.*\\b(logo|copy|content|images?|photos?|brand assets?|text|product data|assets?)\\b|\\b(logo|copy|content|images?|photos?|assets?)\\b.*\\b(?:provided|supplied|sent)\\s+by\\b","Who supplies each logo, image, copy and other required asset, and when?",2),
        rule("Visual direction","\\b(modern|clean|professional|beautiful|sleek|minimal|design|theme|colors?|colours?|style|look|reference|brand)\\b","\\b(?:navy|black|white|blue|red|green|purple|orange|teal|dark mode|light mode|brand guide|design reference|#[0-9a-f]{6})\\b","Which colors, example designs or brand guidelines define the desired look?",2),
        rule("Acceptance criteria","\\b(acceptance|approved|approval|success|criteria|complete|completion|performance|load|response time|uptime|wcag|test|passes?)\\b","\\b(?:must|shall|should)\\b.*\\b(?:\\d+(?:\\.\\d+)?\\s*(?:ms|seconds?|%|users?|requests?)|pass(?:es)?\\s+(?:all|the)\\s+tests?|wcag\\s*(?:2\\.[012])?)\\b|\\bacceptance criteria\\s*:\\s*\\S+","How will the client verify and approve a completed result?",1)
    );
    private static final Pattern NEGATIVE=p("\\b(?:no|not|never|without|don't|doesn't|won't|cannot|can't|except|exclude|avoid)\\b");
    private static final Pattern HEDGE=p("\\b(?:maybe|possibly|perhaps|if possible|if needed|might|could|may|ideally|optional|preferred|tbd|not sure|around|approximately|something|etc)\\b");
    private static final Pattern ASAP=p("\\b(asap|soon|urgent|quickly|tomorrow|next week|as soon as possible|flexible)\\b");
    private static final Pattern ISO=p("\\b\\d{4}-\\d{2}-\\d{2}\\b");
    private static final Pattern MONEY=p("[$₹€£]\\s*\\d[\\d,]*(?:\\.\\d+)?|\\b(?:inr|usd|eur|gbp)\\s*\\d[\\d,]*|\\b\\d[\\d,]*\\s*(?:inr|usd|rupees|dollars|eur|gbp)\\b");
    private static final Pattern CLAUSE=Pattern.compile("[^\\r\\n;!?]+?(?:[!?]+|(?<=\\.)\\s+|(?=\\r|\\n|;|$))");
    static List<Segment> segments(String source) {
        List<Segment> result=new ArrayList<>();
        Matcher m=CLAUSE.matcher(source);
        while(m.find()){
            int a=m.start(), b=m.end();
            while(a<b && Character.isWhitespace(source.charAt(a))) a++;
            while(b>a && Character.isWhitespace(source.charAt(b-1))) b--;
            if(b>a) result.add(new Segment(a,b,source.substring(a,b)));
        }
        return result;
    }
    public Review review(String original) {
        if(original==null||original.isBlank()||original.length()>12000) throw new IllegalArgumentException();
        List<Segment> segments=segments(original);
        List<Requirement> cards=new ArrayList<>(); List<Question> questions=new ArrayList<>();
        int i=0;
        for(Rule rule:RULES){
            List<Segment> detected=segments.stream().filter(s->rule.mention.matcher(s.text).find()).toList();
            if(detected.isEmpty()){
                String id="r"+(++i);
                cards.add(new Requirement(id,rule.field,"Not specified",Status.MISSING,null,null,null,"No supporting statement found."));
                questions.add(new Question(rule.field,rule.question,rule.priority==1?"BLOCKER":"NEXT",id));
                continue;
            }
            boolean conflict=isConflict(rule.field,detected);
            boolean asked=false;
            Set<String> seen=new HashSet<>();
            for(Segment s:detected) {
                if(!seen.add(s.text.toLowerCase(Locale.ROOT))) continue;
                String reason=reason(rule,s,conflict);
                Status status=reason==null?Status.CONFIRMED:Status.UNCLEAR;
                // Evidence offsets are always Java and JavaScript UTF-16 indices into the ORIGINAL request.
                if(!original.substring(s.start,s.end).equals(s.text)) {status=Status.UNCLEAR;reason="Evidence validation failed; review manually.";}
                String id="r"+(++i);
                cards.add(new Requirement(id,rule.field,status==Status.CONFIRMED?confirmedValue(rule,s):s.text,status,s.start,s.end,s.text,reason==null?"Explicit phrase in the original request; verify scope with the client.":reason));
                if(status==Status.UNCLEAR&&!asked){
                    questions.add(new Question(rule.field,rule.question,rule.priority==1?"BLOCKER":"NEXT",id));asked=true;
                }
            }
        }
        questions.sort(Comparator.comparing((Question q)->q.priority.equals("BLOCKER")?0:1));
        List<String> checklist=cards.stream().filter(c->c.status==Status.CONFIRMED).map(c->c.field+": "+c.value).toList();
        String brief=renderBrief(cards,questions);
        return new Review(original,List.copyOf(cards),checklist,List.copyOf(questions),brief);
    }
    static String reason(Rule r,Segment s,boolean conflict){
        if(conflict) return "Multiple incompatible or alternative values; confirm which applies.";
        if(NEGATIVE.matcher(s.text).find()) return "Negative or exclusion wording; verify scope rather than confirming it.";
        if(HEDGE.matcher(s.text).find()||s.text.endsWith("?")) return "Tentative or conditional wording; needs a decision.";
        if(r.field.equals("Delivery date")){
            if(ASAP.matcher(s.text).find()) return "Urgency or a relative date is not a confirmed delivery date.";
            if(!p("\\b(deadline|deliver(?:y)?|due|by|finish|complete)\\b").matcher(s.text).find()) return "Date mentioned without delivery context.";
            Matcher m=ISO.matcher(s.text);
            while(m.find())try{LocalDate.parse(m.group());}catch(DateTimeParseException e){return "Invalid calendar date; clarify the actual deadline.";}
            if(!m.reset().find() && !r.concrete.matcher(s.text).find()) return "No unambiguous calendar date found.";
            // Textual dates are conservatively sent for calendar validation rather than guessed.
            if(!m.reset().find()) return "Textual date needs manual validation and time-zone confirmation.";
        }
        if(r.field.equals("Budget")&&!p("\\b(budget|cost|quote|fees?|afford|price limit|spend)\\b").matcher(s.text).find()) return "Amount mentioned without clear project-budget context.";
        if(!r.concrete.matcher(s.text).find()) return "Mentioned, but the specific decision is not explicit.";
        return null;
    }
    static String confirmedValue(Rule r,Segment s) {
        if(r.field.equals("Delivery date")) {
            Matcher m=ISO.matcher(s.text); if(m.find()) return m.group();
        }
        if(r.field.equals("Budget")) {
            Matcher m=MONEY.matcher(s.text); if(m.find()) return m.group();
        }
        if(r.field.equals("Device support") || r.field.equals("Visual direction")) {
            Matcher m=r.concrete.matcher(s.text); List<String> matches=new ArrayList<>();
            while(m.find()) if(!matches.contains(m.group())) matches.add(m.group());
            if(!matches.isEmpty()) return String.join(", ",matches);
        }
        return s.text;
    }
    static boolean isConflict(String field,List<Segment> segments){
        if(!field.equals("Budget")&&!field.equals("Delivery date")) return false;
        Set<String> values=new HashSet<>();
        Pattern pattern=field.equals("Budget")?MONEY:ISO;
        for(Segment s:segments) {
            Matcher m=pattern.matcher(s.text);
            while(m.find())values.add(m.group().toLowerCase(Locale.ROOT).replaceAll("[,\\s]",""));
        }
        return values.size()>1;
    }
    static String renderBrief(List<Requirement> cards,List<Question> questions){
        StringBuilder b=new StringBuilder("DRAFT PROJECT BRIEF — client confirmation required\n\nCONFIRMED SCOPE\n");
        cards.stream().filter(c->c.status==Status.CONFIRMED).forEach(c->b.append("- ").append(c.field).append(": ").append(c.value).append("\n"));
        b.append("\nOPEN DECISIONS\n");
        cards.stream().filter(c->c.status!=Status.CONFIRMED).forEach(c->b.append("- ").append(c.field).append(": TBD").append(c.status==Status.UNCLEAR?" (source: "+c.quote+")":"").append("\n"));
        b.append("\nCLIENT QUESTIONS\n");
        questions.forEach(q->b.append("- [").append(q.priority).append("] ").append(q.question).append("\n"));
        return b.toString();
    }
}
