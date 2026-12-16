"""Deterministic editorial source for CS forms 06-20. Run with no arguments to audit."""
from pathlib import Path
from itertools import combinations as comb, permutations as perms, product
from collections import Counter,defaultdict,deque
from math import factorial, gcd, lcm, ceil, log2, prod, floor, inf
from fractions import Fraction as F
import random, json, sys, re, sqlite3
from review_queue import template

letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
def show(xs,sep=', '):
    return sep.join(map(str,xs))

def words(s):
    return s.split()

def pick(xs):
    return rng.choice(list(xs))

def sample(xs,n):
    return rng.sample(list(xs),n)

def order(xs):
    return sample(xs,len(xs))

def names(n):
    return show(sample(letters,n),'')

def q(topic,en,ans,why,options=None,multi=False):
    assert len(why)>29,(topic,why)
    if options is None:
        assert isinstance(ans,(int,float))
        questions.append((topic,en,str(ans),why,[],False))
    else:
        opts=order(list(map(str,options)))
        assert len(set(opts))==len(opts)==4,opts
        good=set(map(str,ans)) if multi else {str(ans)}
        assert good <= set(opts) and 1<=len(good)<=3,(good,opts)
        key=show([letters[j] for j,v in enumerate(opts) if v in good],'')
        questions.append((topic,en,key,why,opts,multi))

def one(topic,en,ans,why,*others):
    q(topic,en,ans,why,[ans,*others])

def num(topic,en,a,why,wrong=()):
    pool=list(dict.fromkeys(x for x in wrong if x!=a and (a<0 or x>=0)))
    for x in [a-1,a+1,a-2,a+2,a//2,a*2,a+3,a+4,a+5]:
        if (a<0 or x>=0) and x!=a and x not in pool:pool.append(x)
    one(topic,en,a,why,*pool[:3])

def multiple(topic,en,why,good,bad):
    n=pick([k for k in (2,3) if len(good)>=k and len(bad)>=4-k])
    ans=sample(good,n)
    q(topic,en,ans,why,ans+sample(bad,4-n),True)

def verbal(topic,lines):
    prompt,choices,reason=lines.strip().splitlines()[i].split('|')
    a,*b=choices.split('/')
    one(topic,prompt,a,reason,*b)

def ga():
    verbal('English usage',"""
Choose the completion. Neither of the two estimates ___ accurate.|is/are being/be/have been|Neither is singular in formal agreement. The phrase about estimates does not change the subject.
The number of entries ___ doubled since June. Choose the correct auxiliary.|has/have/were/are|The subject is the singular number, so the present perfect uses has.
Finish the sentence. Hardly had the bell rung ___ the lights went out.|when/than/then/while|Hardly pairs with when for an event immediately following another. Than would follow no sooner.
Choose the correct ending. The revised method is preferable ___ the old one.|to/than/from/over than|Preferable conventionally takes the preposition to for its comparison.
Fill the blank. The jury insisted that the recording ___ replayed before voting.|be/being/has/were being|The demand takes the base form in the mandative subjunctive. The passive requires be replayed.
Complete the sentence. It was Mira ___ the technician called first.|whom/whose/which/what|Mira is the object of called. The fronted relative pronoun in formal English takes the object form.
Choose the missing phrase. By this time next year we ___ the survey.|will have completed/had completed/are completing yesterday/have had completing|The reference point is in the future and the action will already be complete. Use the future perfect.
Fill both gaps. She is ___ honest critic and ___ university lecturer.|an, a/a, an/an, an/a, a|Honest starts with a vowel sound. University starts with a consonant sound like the first sound in yes.
Select the connector. ___ the rain, the race began on time.|Despite/Although/Even though/Whereas|The complement is a noun phrase. Despite accepts it without a finite clause.
Complete the parallel construction. The job involves planning routes, checking loads and ___ drivers.|briefing/to brief/briefed/brief|All three coordinated items serve as objects of involves and use the same gerund form.
The lake contains ___ water but ___ fish than it did last May. Which pair expresses a reduction in both?|less, fewer/fewer, less/less, least/fewest, fewer|Water is a mass noun. Individual fish are countable, so use fewer for them.
Complete the question tag. Let us take a short break, ___?|shall we/will it/did we/has he|An inclusive suggestion introduced by let us takes the tag shall we.
Select the correct word. The report, ___ conclusions were disputed, was withdrawn.|whose/whom/which/who|The gap expresses possession of the conclusions. Whose can refer to an inanimate antecedent.
Choose the standard completion. No sooner did the doors open ___ the queue began to move.|than/when/as/then|The comparative construction no sooner requires than before the second event.
Complete the sentence. Having worked nights for years, Ria is used to ___ during daylight.|sleeping/sleep/slept/have slept|In is used to, the word to is a preposition. A following verb therefore takes its gerund form.
""")
    verbal('Meaning in context',"""
The chair gave a succinct account. Which description is closest?|Brief and clear/Full of errors/Highly speculative/Needlessly detailed|Succinct refers to communicating the main points in few words.
A historian corroborated a claim using independent records. What did the records do?|Supported the claim/Concealed it/Contradicted it/Made it less precise|Corroboration adds confirming evidence from another source.
A design is described as viable after a cost review. What does viable suggest?|It can work in practice/It is free/It has already failed/It is the only design|Viability concerns feasibility. It implies neither zero cost nor uniqueness.
What is the relationship in thermometer to temperature that best matches anemometer to ___?|wind speed/air pressure/humidity/rainfall|Both pairs link an instrument to the physical quantity it measures.
The museum waived the fee on Sunday. What happened to the fee?|Visitors did not have to pay it/It doubled/It was paid in advance/It was split into instalments|Waiving a charge gives up the requirement to collect it on that occasion.
Which word best contrasts with a permanent appointment?|Temporary/Official/Salaried/Competitive|Permanent and temporary distinguish continuing tenure from a limited term.
A provisional result was posted before the final checks. What is its status?|Subject to revision/Legally binding forever/Deliberately false/Unavailable to readers|A provisional result stands for now and may change when checks finish.
The author alluded to a local legend. How was the legend used?|Referred to indirectly/Translated in full/Refuted by experiment/Removed from the work|An allusion is an indirect reference that relies on the reader recognizing its subject.
The engineer sought to mitigate vibration. What was the immediate goal?|Reduce its severity/Measure its frequency/Hide its source/Increase its duration|Mitigation makes an unwanted effect less severe without necessarily eliminating it.
A witness gave a coherent account. Which quality is emphasized?|Its parts fit together logically/It was unusually long/It was written in code/It proved every claim|Coherence refers to logical connection. A coherent account may still require verification.
An obsolete standard was replaced. Which phrase describes the earlier standard?|No longer in current use/Newly proposed/Universally compulsory/Still under development|Obsolete describes something superseded or out of use.
A rise in sales coincided with a festival. Which interpretation preserves the meaning?|The two occurred at the same time/The festival caused the rise/Sales caused the festival/The rise preceded the festival|Coincidence establishes timing alone. Neither causal direction follows.
A fragile agreement survived the vote. Which word preserves the sense of fragile?|Precarious/Irrevocable/Unanimous/Secret|A precarious agreement is vulnerable to disruption even if it has held so far.
Complete the analogy. A cartographer makes maps as a lexicographer compiles ___.|dictionaries/calendars/bridges/paintings|The pairing concerns each specialist and the reference work they produce.
The forecast was revised downwards. Which statement follows?|The new estimate is lower than the old one/The actual value fell/The old estimate was accurate/The forecast is now negative|The direction of revision compares two estimates. It gives neither the realized value nor the sign.
""")
    verbal('Quantitative aptitude',"""
A shop raises a price by 20% and then discounts the marked price by 20%. What is the net change?|4% decrease/No change/4% increase/8% decrease|Take 100 as the initial price. The two successive prices are 120 and 96.
Four identical taps fill a tank in 18 minutes. How many minutes do six such taps need?|12/9/24/27|The job requires 72 tap-minutes. Divide by six simultaneous taps.
A clock gains 90 seconds in 6 hours at a uniform rate. How many minutes does it gain in two days?|12/8/18/24|Two days contain eight six-hour periods, so the gain is 720 seconds.
If a:b=3:5 and b:c=2:7, what is a:c?|6:35/3:7/15:14/5:7|Use ten units for b. The corresponding values of a and c are six and thirty-five.
A postal tariff charges ₹12 for the first 50 grams and ₹5 for each additional 20 grams or part thereof. What does a 113-gram letter cost?|₹32/₹27/₹30/₹37|The excess is 63 grams. Three blocks cover only 60 grams, so four increments cost ₹20 above the initial ₹12.
A wheel of circumference 1.5 m rotates 240 times per minute. Find the speed in metres per second.|6/4/9/12|The wheel travels 360 metres each minute. Divide by sixty seconds.
A digital display changes from 09:58 to 10:03. Counting each digit position separately at every minute change, how many digit changes occur?|8/5/7/9|The last position changes five times. At the hour boundary all three other positions change once each.
How many complete 7 cm cubes can be cut from a 28 by 21 by 14 cm block with cuts parallel to its faces and no cutting loss?|24/18/30/36|The edge counts are four, three and two. Their product is twenty-four.
A sum doubles in eight years under simple interest. What is the annual percentage rate?|12.5/8/16/25|One principal is earned over eight years, giving one eighth of it per year.
Two alarms ring every 18 and 24 minutes. They coincide at noon. When is the next coincidence?|1:12 pm/12:42 pm/1:36 pm/12:48 pm|The least common multiple is 18 times 24 divided by six, or 72 minutes.
A 120-page volume has 30 lines per page. At 24 lines per page with identical line breaks, how many pages are needed?|150/96/144/180|There are 3600 lines. Grouping them in sets of twenty-four gives 150 pages.
A class has 30 students. Each shakes hands once with every other student. How many handshakes occur?|435/450/870/900|Each unordered pair contributes once. Divide 30 times 29 by two.
Which is the smallest integer exceeding both the square root of 80 and the cube root of 730?|10/8/9/11|Nine squared exceeds 80 but nine cubed is only 729. Ten clears both thresholds.
An angle is twice its complement. Find it in degrees.|60/30/45/120|The two angles sum to ninety and are in the ratio two to one.
A bag has only black and white beads in ratio 5:3. Removing four black beads makes the counts equal. How many beads were there initially?|16/8/20/24|Two ratio units represent four beads. Eight units therefore contain sixteen.
""")
    # Direction changes are relative to the current heading.
    directions=words('north east south west')
    start=pick(range(4))
    turns=sample(['left','right','reverse'],2)+[pick(['left','right'])]
    heading=start
    path=[]
    x=y=0
    for t,steps in zip(['straight']+turns,sample(range(1,8),4)):
        heading=(heading+dict(left=-1,right=1,reverse=2,straight=0)[t])%4
        dx,dy=[(0,1),(1,0),(0,-1),(-1,0)][heading]
        x+=steps*dx;y+=steps*dy
        path.append(f'{directions[heading]} {steps}')
    req,answer=pick([('total northward displacement (south counts negative)',y),('total eastward displacement (west counts negative)',x),('minimum return length along grid edges',abs(x)+abs(y)),('squared straight-line distance from the start',x*x+y*y)])
    num('Orientation',f'Facing {directions[start]}, walk {path[0].split()[1]} units. '+show([f'Turn {t} and walk {p.split()[1]}' if t!='reverse' else f'Reverse and walk {p.split()[1]}' for t,p in zip(turns,path[1:])],'. ')+f'. Find the {req} in unit-grid coordinates.',answer,f'The legs are {show(path)}. Adding signed components gives (east, north) = ({x}, {y}). The requested quantity is {answer}.',[abs(x)+abs(y),x*x+y*y,-answer])
    verbal('Reasoning',"""
If the lamp is on, the switch is closed or the battery is connected, possibly both. The lamp is on and the switch is open. What follows?|The battery is connected/The battery is disconnected/The switch is closed/The lamp must be off|The true antecedent forces the disjunction. Its first alternative fails, leaving the battery.
A is the mother of B. B is the father of C. How is A related to C?|Paternal grandmother/Maternal aunt/Sister/Maternal grandmother|Following the father of C and then his mother gives the paternal grandmother.
In a queue R is seventh from the front and eleventh from the back. How many people are there?|17/18/19/16|There are six ahead and ten behind. Add R exactly once.
Some oranges are sour. Every sour fruit in the basket is ripe. Assuming all mentioned oranges are in this basket, what follows?|Some oranges are ripe/Every orange is ripe/No orange is ripe/Every ripe fruit is sour|A sour orange supplies a witness for the ripe-orange claim.
Four friends each send one message to every other friend. How many messages are sent?|12/6/8/16|The sender and recipient have different roles. Four senders each address three others.
An elevator starts at floor 2, rises five floors, descends three and doubles its current floor number by ascending. Where does it stop?|8/4/6/10|After rising and descending the floor is four. Doubling that number gives eight.
A code replaces each letter by the next letter cyclically and then reverses the result. What encodes ZAP?|QBA/ABQ/PBZ/QCB|Shifting ZAP gives ABQ because Z wraps to A. Reverse this sequence.
A drawer has loose socks in three colours, at least four of each. How many must be drawn blindly to guarantee a same-colour pair?|4/3/5/6|Three draws could use three colours. The fourth must repeat one of them.
Monday is day one of a project. On what weekday does day 100 fall?|Tuesday/Monday/Wednesday/Sunday|Advance ninety-nine days from Monday. The remainder modulo seven is one.
A contest awards three points per win and one per draw. A team has no losses and earns 16 points in eight games. How many wins?|4/3/5/6|Eight draws give eight points. Each win adds two relative to a draw, so four wins supply the difference.
The statement “All gates are locked” is false. What must be true?|At least one gate is unlocked/All gates are unlocked/Exactly one gate is unlocked/No gate exists|Negating a universal assertion gives an existential counterexample.
A two-pan balance compares equal-sized groups of coins. One of nine coins is lighter and all others weigh alike. How many weighings suffice in the worst case with an optimal strategy?|2/1/3/4|Compare two triples to isolate the suspect triple. Compare two members to locate the coin. One weighing has only three outcomes.
A word is read identically from either end. Its first five letters are RADAR and its total length is nine. What are its last four letters?|ADAR/RADA/DARA/RAAD|The fifth character is central. Reflect the initial RADA to obtain ADAR.
A transparent cube carries a dot at the centre of each face. Join dots on adjacent faces with straight segments. How many different segments result?|12/6/8/15|Each of six face centres has four adjacent partners. Counting unordered pairs divides 24 by two.
Two siblings differ in age by six years. Four years ago the older was twice the younger. How old is the younger today?|10/6/8/12|Four years ago the difference was the younger age, namely six. Add four years.
""")
    # Derive schedules and rankings from all feasible permutations.
    people=sample(words('Ira Jai Dev Ana Leo Nia Roy Uma Kim Avi Sia Ben Max Pia'),5)
    a,b,c,d,e=people
    clues=[(f'{a} precedes {c}',lambda s:s.index(a)<s.index(c)),
           (f'{d} follows {b} immediately',lambda s:s.index(d)==s.index(b)+1),
           (f'{e} is neither first nor last',lambda s:s[0]!=e!=s[-1]),
           (f'{c} is later than {b}',lambda s:s.index(c)>s.index(b)),
           (f'{a} is not next to {e}',lambda s:abs(s.index(a)-s.index(e))>1),
           (f'{d} is not last',lambda s:s[-1]!=d),
           (f'{a} occupies an odd slot',lambda s:s.index(a)%2==0)]
    used=sample(clues,4)
    schedules=list(perms(people))
    valid=[s for s in schedules if all(test(s) for _,test in used)]
    if not valid:return False
    win=pick(valid)
    losers=[s for s in schedules if sum(not test(s) for _,test in used)==1]
    wrong=sample(losers,3)
    one('Ordering',f'Five speakers occupy slots 1 to 5. {show([l for l,_ in used],". ")}. Which sequence is possible?',show(win),f'{show(win)} satisfies all four conditions. Eliminate the alternatives by their first failed condition. '+show([show(x)+' violates “'+next(l for l,test in used if not test(x))+'”' for x in wrong],'. ')+'.',*map(show,wrong))
    return True
def advanced_ga():
    # Exact comparison, no floating point ties.
    labels=sample(words('Books Music Games Maps Pens Toys Paint Lamps Cards Paper Cloth Glass Juice Soap Rice'),4)
    sales={k:sample(range(12,61,3),3) for k in labels}
    a,b,c=sample(words('East North Central West South'),3)
    tests=[(f'highest percentage growth from {a} to {b}' ,lambda x,y,z:F(y-x,x)),
           (f'largest share of its own total in {c}',lambda x,y,z:F(z,x+y+z)),
           ('greatest range across the three markets',lambda x,y,z:max(x,y,z)-min(x,y,z)),
           (f'largest absolute difference between {b} and the mean of {a} and {c}',lambda x,y,z:abs(y-F(x+z,2))),
           (f'greatest revenue if units sell at 2, 3 and 5 rupees respectively',lambda x,y,z:2*x+3*y+5*z)]
    tests+=[
        (f'greatest increase in units from {a} to {c}',lambda x,y,z:z-x),
        (f'largest ratio of {a} to the combined sales of the other markets',lambda x,y,z:F(x,y+z)),
        ('greatest median sales figure',lambda x,y,z:sorted([x,y,z])[1]),
        ('largest minimum sale in any market',lambda x,y,z:min(x,y,z)),
        (f'largest shortfall of {c} from twice the {b} figure, computed as twice the latter minus the former',lambda x,y,z:2*y-z),
        (f'largest total if {b} sales double and {c} sales are halved',lambda x,y,z:x+2*y+F(z,2)),
        (f'greatest absolute change in share of its own total between {a} and {c}',lambda x,y,z:F(abs(x-z),x+y+z)),
        ('greatest population variance of sales across markets',lambda x,y,z:F((x-y)**2+(x-z)**2+(y-z)**2,9)),
        (f'largest average of the two higher sales figures',lambda x,y,z:F(x+y+z-min(x,y,z),2)),
        (f'greatest absolute deviation of {a} sales from the mean of all three figures',lambda x,y,z:abs(x-F(x+y+z,3)))]
    criterion,fn=tests[i]
    results={k:fn(*v) for k,v in sales.items()}
    if len(set(results.values()))<4:return False
    best=max(results,key=results.get)
    q('Data interpretation',f'Unit sales in {a}, {b} and {c}, respectively, are '+show([f'{k} ({show(v)})' for k,v in sales.items()])+f'. Which line has the {criterion}?',best,'Compute the same measure for each line, using fractions for ratios. '+show([f'{k} gives {v}' for k,v in results.items()])+f'. The maximum belongs to {best}.',labels)
    # Distinct geometry, rates and reasoning problems.
    verbal('Applied mathematics',"""
A bus leaves at 8 am at 40 km/h. A second bus leaves the same point at 9 am along the same route at 60 km/h. At what time is the second 10 km ahead?|11:30 am/11 am/10:30 am/Noon|At nine the lead is 40 km. Closing that gap and gaining ten more takes 50 divided by 20 hours.
A field is triangular with sides 13,14,15 m. Find the distance in metres from its incenter to a side.|4/6/7/8|The semiperimeter is 21. Heron gives area √(21×8×7×6)=84. Divide area by semiperimeter to get the inradius.
A theatre has 12 rows with two more seats per row than the preceding row. Removing the front row leaves 330 seats. How many seats were in the front row?|18/20/22/16|The eleven remaining rows have mean 30, the size of original row seven. Six steps back subtract twelve seats.
An investment grows at 10% compounded annually. After two years the interest exceeds simple interest at the same rate by ₹45. Find the principal.|₹4500/₹450/₹900/₹9000|The extra interest is interest on the first year's interest. This equals one percent of the principal.
A ladder touches a wall at a height of 12 m. When its foot moves 6 m farther away, the contact height falls to 8 m. Find the initial horizontal distance.|11/3 m/3 m/4 m/13/3 m|If the distance is x, the squared lengths give x²+144=(x+6)²+64. Hence 12x=44.
Two workers can finish a wall together in six hours. After working together for two hours one leaves and the other takes ten more hours. How long would the worker who left take alone?|10 hours/12 hours/15 hours/18 hours|The remaining worker finishes two thirds in ten hours, a rate of 1/15. Subtract from 1/6 to obtain 1/10.
A cylindrical tank of radius 2 m contains water to a depth of 3 m. The water is poured into identical cones with base radius 1 m and height 2 m. How many full cones result?|18/6/12/24|The cylinder holds 12π cubic metres and each cone holds 2π divided by three. Their ratio is eighteen.
A path from home to work climbs for 4 km and descends for 6 km. A walker goes uphill at 3 km/h and downhill at 5 km/h. Find the total round-trip time.|5 h 20 min/5 h/4 h 40 min/6 h|Across the round trip each kilometre is walked in both directions. Ten uphill and ten downhill take 10/3+2 hours.
A vendor mixes two teas at ₹240 and ₹360 per kg. Selling the mixture at ₹330 per kg gives a 10% profit on cost. What fraction by mass is the cheaper tea?|One half/One third/One quarter/Two thirds|The cost is 330 divided by 1.1, or 300. This is halfway between the two prices, requiring equal masses.
A line passes through (2,3) and cuts equal positive intercepts on the axes. What area is enclosed by the line and the axes?|12.5/6/10/25|The line has equation x+y=k. The given point sets k=5, so the right triangle has area 25 divided by two.
A trader buys 30 crates. Six break in transit and have no resale value. At what markup on unit purchase price must the remaining crates sell to yield 12% overall profit?|40%/32%/25%/35%|With unit cost one, the revenue target is 33.6. Divide by 24 saleable crates to obtain 1.4 per crate.
A rectangular box with edge lengths 3,4 and 12 cm is to fit inside a sphere. Find the smallest possible sphere radius.|6.5 cm/6 cm/7.5 cm/9.5 cm|Opposite corners are separated by √(9+16+144)=13. A sphere centred at the box centre reaches all corners at radius 6.5.
A shop sells two watches at ₹960 each, one at a gain of 20% and one at a loss of 20% on cost. What is the combined result?|4% loss/No gain or loss/4% gain/8% loss|The costs were 800 and 1200. Total receipts of 1920 fall short by 80 on a cost of 2000.
A train covers the first third of a journey at 30 km/h and the remainder at 60 km/h. What is the average speed?|45 km/h/40 km/h/48 km/h/50 km/h|For 90 km, 30 km takes one hour and 60 km takes another. Divide 90 by two.
A rope runs from a point on the ground to the top of a 6 m pole and then to a point on the opposite side. Ground endpoints are 16 m apart on a line through the pole. What is the least total rope length over all pole positions between them?|20 m/18 m/22 m/28 m|Reflect one endpoint in a horizontal line at height six. The straight segment to its image has horizontal span 16 and vertical span 12. Its length 20 is attained at the midpoint.
""".replace("11/3 m/3 m/4 m/13/3 m","3⅔ m/3 m/4 m/4⅓ m").replace(" km/h/"," km per hour/").replace("50 km/h|","50 km per hour|"))
    # Logic with truthful and false statements about a small set of hidden states.
    boxes=names(5)
    def clue():
        pair=sample(boxes,pick([1,2]))
        inside=pick([True,False])
        return ('in ' if inside else 'in neither ' if len(pair)==2 else 'outside ')+show(pair,' or ' if inside else ' nor '),{b for b in boxes if (b in pair)==inside}
    claims=[clue() for _ in range(4)]
    if len(set(x for x,_ in claims))!=4:return False
    counts={b:sum(b in ok for _,ok in claims) for b in boxes}
    possible=[b for b in boxes if list(counts.values()).count(counts[b])==1 and counts[b] in (1,2,3)]
    if not possible:return False
    k=pick(possible)
    one('Constraints',f'A token occupies one of the boxes {show(boxes)}. Four claims about its location are “'+show([x for x,_ in claims],'”, “')+f'”. Exactly {counts[k]} of the four claims hold. Where is the token?',k,'Check each location against all four statements. The true counts are '+show([f'{b}: {v}' for b,v in counts.items()])+f'. Only {k} gives {counts[k]}.',*sample(setdiff(boxes,k),3))
    verbal('Critical reading',"""
A publisher says the average delivery time fell from four days to three. Which observation could explain that figure even if delivery times for each route were unchanged?|More orders went to nearby towns served faster/The number of pages in each book rose/The cover design changed/The price of paper fell|A mean over routes weights each route by its share of orders. Shifting orders toward shorter trips reduces the combined mean.
A notice says applications received after Friday will be considered only if seats remain. Which inference is sound?|A late application considered on Monday implies seats remained/All late applicants are admitted/Remaining seats guarantee consideration/No application is considered on Monday|Remaining seats are a necessary condition for considering a late application. Admission is a separate decision.
A survey finds that households with more books report higher reading scores. Which missing variable could plausibly affect both?|Access to educational resources/Colour of the survey form/Alphabetical rank of the town/The number of digits in the survey code|Access can affect both ownership and reading practice. The association alone cannot isolate the effect of book ownership.
A machine met its target on at least 90% of 200 days. On at least 85% of those same days it used no backup. What minimum number of days had both properties?|150/153/160/170|At most 20 days failed the first test and 30 failed the second. Their union can contain 50 days, leaving 150.
A town doubles the number of buses but keeps the same departure frequency by assigning more vehicles to longer routes. Which claim cannot be inferred from the larger fleet alone?|The time between departures has halved/The fleet is larger/More buses are available in total/The number of vehicles increased|Headway depends on allocation and route duration. The stated unchanged frequency directly rules out halving headway.
A lab rejects a batch if either purity is below 98% or moisture exceeds 5%. These are the only rejection conditions. Which batch passes?|98% purity and 5% moisture/97% purity and 4% moisture/99% purity and 6% moisture/97% purity and 6% moisture|The inequalities are strict. Equality at each threshold is acceptable, while each other batch violates at least one condition.
A report describes a price rise slowing from 8% last year to 3% this year. Which comparison is correct?|Prices rose in both years but more slowly this year/Prices fell by 5% this year/The price level returned to its starting point/Prices were unchanged this year|Both rates are positive. Their difference measures a change in growth rate rather than a fall in the price level.
Only proposals satisfying both budget and safety checks reach the panel. A proposal passed safety but did not reach the panel. What can be concluded?|Budget status is undetermined/It failed budget/It passed budget/The safety check was invalid|The checks are necessary. The wording does not guarantee that every qualifying proposal reaches the panel.
A study reports no difference in average commute time between two towns. Which finding is compatible with that result?|One town has much greater variation in commute time/Every trip in one town takes longer than every trip in the other/Both means differ by ten minutes/One mean is twice the other and both are positive|The mean fixes a centre but not the spread. Constant times and widely dispersed times can have the same mean.
A service promises delivery within two days unless roads close. A package took three days. Assuming the promise was kept, what follows?|Roads closed/The package was lost/The recipient was absent/Every package took three days|Open roads imply delivery within the limit. Missing the limit forces the stated exception under the assumption.
An archive digitizes fragile items before other items. Some maps are fragile and all photographs are robust. If robust means not fragile, which conclusion follows?|Some maps take priority over every photograph/Every map precedes every photograph/Photographs precede all maps/No photograph is digitized|At least one map belongs to the priority group. All photographs are outside that group. Other maps may be robust.
A phone poll of current subscribers finds high satisfaction. Which group is most important to include to investigate whether dissatisfaction caused recent cancellations?|Former subscribers who cancelled recently/Only the longest serving subscribers/Customer service staff only/People who never heard of the service|The original sampling frame omits precisely those who made the decision under study. Contacting them addresses that omission.
Ticket revenue increased despite lower attendance. Assume only admission fees contribute. Which quantity must have risen?|Mean revenue per attendee/Number of free tickets/Number of performances/Maximum listed price|Dividing a larger positive revenue by a smaller positive audience gives a larger quotient. The mix of seats could change without altering listed prices.
A test identifies 95% of faulty parts. A manager concludes that 95% of flagged parts are faulty. What additional information is needed?|Fault prevalence and false positive rate/The factory address/The colour of flagged parts/Only the number of inspectors|The manager reversed a conditional probability. Counts of real and false alarms depend on both prevalence and the rate at which good parts trigger alerts.
An experiment compared a new seed in irrigated plots with an old seed in dry plots. What change would better isolate seed effects?|Randomize both seeds within each irrigation condition/Plant all new seeds earlier/Use larger irrigated plots only/Measure only the tallest plant per plot|Comparing seeds under matched water conditions separates their effects from irrigation. Randomization also reduces systematic plot differences.
""")
    return True

def setdiff(xs,ys):
    return [x for x in xs if x not in ys]
def bitmap(v):
    return show(v,'')
def truth(title,prompt,pairs,why):
    yes=[k for k,v in pairs if v]
    no=[k for k,v in pairs if not v]
    if min(len(yes),len(no))<2:raise Retry
    multiple(title,prompt,why,yes,no)
class Retry(Exception):pass
def triple():
    return sample(range(1,9),3)
def chain(names_,values):
    return show([f'{a}={v}' for a,v in zip(names_,values)])
def maths():
    # 11: propositional models
    a,b,c=names(3)
    ops={'AND':min,'OR':max,'XOR':lambda x,y:x^y,'implies':lambda x,y:int(x<=y),'iff':lambda x,y:int(x==y)}
    functions={}
    for left,right in product(ops,repeat=2):
        signature=tuple(ops[right](ops[left](x,y),z) for x,y,z in product(range(2),repeat=3))
        if 2<=sum(signature)<=6:functions[signature]=(left,right)
    u,v=list(functions.values())[i]
    models=[bitmap(t) for t in product(range(2),repeat=3) if ops[v](ops[u](t[0],t[1]),t[2])]
    if len(models) not in (2,3,4,5,6):raise Retry
    truth('Logic',f'Which bit triples in order {a}{b}{c} satisfy (({a} {u} {b}) {v} {c})? Use 1 for true.',[(bitmap(t),bitmap(t) in models) for t in product(range(2),repeat=3)],f'First evaluate {u} on the first two bits. Apply {v} to that result and the last bit. The satisfying rows are {show(models)}.')
    summary_task()
    sets_task()
    # 14
    verbal('Probability',"""
A call arrives according to a Poisson process with two arrivals per minute on average. What is the probability of exactly one arrival in 30 seconds?|exp(−1)/2 exp(−2)/1−exp(−1)/exp(−2)|The interval has mean one arrival. The Poisson mass at one is exp(−1) times one.
A continuous uniform point on [−2,4] is squared. What is the probability the result is at most one?|One third/One half/One sixth/Two thirds|The event corresponds to [−1,1], length two out of a total of six.
A normal random variable is symmetric about 8. If P(X<5)=0.12, what is P(5≤X≤11)?|0.76/0.88/0.24/0.64|Symmetry gives an upper tail of 0.12 as well. Subtract both tails from one.
Three independent components each work with probability 0.8. What is the probability that exactly two work?|0.384/0.512/0.128/0.896|Choose the failed component in three ways and multiply by 0.8 squared times 0.2.
An exponential lifetime has mean 10 hours. Given survival for 12 hours, what is the probability of surviving another 5?|exp(−0.5)/exp(−1.7)/exp(−1.2)/1−exp(−0.5)|Memorylessness resets the clock. The survival function at five is exp of minus five divided by ten.
A random variable takes −2 and 3 with equal probabilities. What is its variance?|6.25/6.5/0.25/2.5|The mean is 0.5. Each deviation has magnitude 2.5, so its squared value is 6.25.
A fair six-sided die is rolled twice. What is the chance that the second value exceeds the first?|5 in 12/1 in 2/1 in 6/7 in 12|Six of 36 outcomes tie. The remaining thirty split equally between the two strict orders.
A pair of events has probabilities 0.6 and 0.7. What is the least possible intersection probability?|0.3/0.42/0/0.6|The union cannot exceed one. Overlap of 0.3 attains union one and is feasible.
If P(A)=0.4 and P(B given A)=0.25, what is P(A and not B)?|0.30/0.10/0.15/0.75|Within A the complement of B occupies three quarters. Multiply by 0.4.
Two independent variables have variances 2 and 5. What is the variance of twice the first minus the second?|13/9/3/7|Square the first coefficient before multiplying by its variance. Independence removes the cross term.
A fair coin is tossed four times. Given the first and last outcomes agree, what is the probability of exactly three heads?|One quarter/One eighth/One half/Three eighths|Of eight equally likely allowed sequences, the endpoints must both be heads and one of the inner tosses must be heads. Two sequences qualify.
A bag has two red and two green markers. Draw two without replacement. What is the probability of different colours?|Two thirds/One third/One half/One quarter|The colour of the first is immaterial. Two of the three remaining markers have the opposite colour.
X is equally likely to be any integer from 1 to 10. What is E[min(X,4)]?|3.4/4/3/2.5|The first three values contribute six and the other seven contribute twenty-eight. Divide by ten.
Events E,F are disjoint with probabilities 0.3 and 0.2. Find P(E given that F did not occur).|0.375/0.3/0.5/0.24|All of E remains in a conditioning space of probability 0.8. Divide 0.3 by 0.8.
A random trial succeeds with probability 0.2 independently. Which is the probability that the first success is on trial three?|0.128/0.032/0.512/0.16|Two failures followed by success have probability 0.8 times 0.8 times 0.2.
""")
    derivative()

def hardmath():
    # multiset constrained arrangements
    chars=names(4)
    bag=chars+chars[:2]+pick(chars[2:])
    a,b,c,d=chars
    filters=[(f'{a} is never next to {b}',lambda s:a+b not in s and b+a not in s),
        (f'the first {b} precedes the first {c}',lambda s:s.index(b)<s.index(c)),
        (f'exactly one end contains {a}',lambda s:(s[0]+s[-1]).count(a)==1),
        (f'{d} is absent from the first two positions',lambda s:d not in s[:2]),
        ('no identical neighbours occur',lambda s:all(x!=y for x,y in zip(s,s[1:]))),
        (f'the middle symbol is {c}',lambda s:s[3]==c)]
    f,g=sample(filters,2)
    arr=set(map(bitmap,perms(bag)))
    valid=[x for x in arr if f[1](x) and g[1](x)]
    if not 5<=len(valid)<=350:raise Retry
    counts=Counter(x[0] for x in valid)
    q('Constrained counting',f'How many distinct arrangements of {bag} satisfy both rules? {f[0][0].upper()+f[0][1:]} and {g[0]}.',len(valid),f'Branch once for each distinct remaining letter and decrease its multiplicity. Reject prefixes as soon as a rule fails. Grouping completed words by first letter gives '+show([f'{x}: {counts[x]}' for x in chars])+f', totalling {len(valid)}. One example is {min(valid)}.')
    matrix_task()
    # independent arrow structures
    nodes=names(6)
    edges=sample(list(comb(nodes,2)),pick([6,7,8]))
    def linked(vs):
        vis={vs[0]}
        for _ in vs:
            for u,v in edges:
                if u in vs and v in vs and (u in vis or v in vis):vis.update([u,v])
        return len(vis)==len(vs)
    if not linked(nodes):raise Retry
    indep=[bitmap(s) for n in [2,3] for s in comb(nodes,n) if not any(u in s and v in s for u,v in edges)]
    target=pick(['independent sets','vertex covers','sets inducing a connected graph'])
    pairs=[]
    for n in [2,3]:
        for s in comb(nodes,n):
            t=bitmap(s)
            if target=='vertex covers':t=bitmap(setdiff(nodes,t))
            pairs.append((t,linked(t) if target.startswith('sets') else bitmap(s) in indep))
    rule={'independent sets':'No listed edge may have both endpoints inside.', 'vertex covers':'The omitted vertices must form an independent set.', 'sets inducing a connected graph':'Walk using only edges inside the candidate set. All its vertices must be reachable.'}[target]
    # Show certificates for displayed choices only.
    if min(sum(v for x,v in pairs),sum(not v for x,v in pairs))<2:raise Retry
    good=sample([x for x,v in pairs if v],2)
    bad=sample([x for x,v in pairs if not v],2)
    q('Graph theory',f'An undirected graph has vertices {nodes} and edges {show(map(bitmap,edges))}. Which of these groups are {target}?',good,rule+f' Checking the given edges leaves {show(good," and ")}. The groups {show(bad," and ")} fail this test.',good+bad,True)
    # conditional sample space
    sides=pick([6,8,10])
    universe=list(product(range(1,sides+1),repeat=2))
    events=[('their sum is even',lambda a,b:(a+b)%2==0),('the first exceeds the second',lambda a,b:a>b),
        ('the product is a multiple of three',lambda a,b:a*b%3==0),('at least one is prime',lambda a,b:a in (2,3,5,7) or b in (2,3,5,7)),
        ('the numbers differ by at most two',lambda a,b:abs(a-b)<=2),('the first divides the second',lambda a,b:b%a==0),
        ('they have no common factor above one',lambda a,b:gcd(a,b)==1)]
    h,k=sample(events,2)
    cond=[p for p in universe if h[1](*p)]
    both=[p for p in cond if k[1](*p)]
    if not 0<len(both)<len(cond):raise Retry
    answer=F(len(both),len(cond))
    opts=[F(len(both),len(universe)),1-answer,F(len(cond),len(universe)),F(sum(k[1](*p) for p in universe),len(universe)),F(1,2),F(1,3),F(2,3)]
    wrong=list(dict.fromkeys(x for x in opts if x!=answer))
    one('Conditional probability',f'Two independent uniform integers from 1 to {sides} inclusive are drawn in order. Given that {h[0]}, what is the probability that {k[0]}?',answer,f'Keep {len(cond)} ordered pairs after conditioning. For first entries 1 through {sides} the favourable counts are '+show([sum(a==v for a,b in both) for v in range(1,sides+1)])+f'. They sum to {len(both)}, giving {answer}.',*wrong[:3])

def soft1():
    # 16: combinational circuit
    gates={'AND':lambda x,y:x&y,'OR':lambda x,y:x|y,'XOR':lambda x,y:x^y,'NAND':lambda x,y:1-(x&y),'NOR':lambda x,y:1-(x|y),'XNOR':lambda x,y:int(x==y)}
    a,b,c=names(3)
    gate_table={}
    for p1,p2,p3 in perms(gates,3):
        sig=tuple(gates[p3](gates[p1](x,y),gates[p2](y,z)) for x,y,z in product(range(2),repeat=3))
        if 2<=sum(sig)<=6:gate_table[sig]=(p1,p2,p3)
    u,v,w=list(gate_table.values())[i]
    output={}
    for x,y,z in product(range(2),repeat=3):
        output[bitmap([x,y,z])]=gates[w](gates[u](x,y),gates[v](y,z))
    bit=pick([0,1])
    truth('Digital logic',f'U = {a} {u} {b}, V = {b} {v} {c}, and F = U {w} V. Which {a}{b}{c} inputs produce F={bit}?'.replace('U =','Left =').replace('V =','Right =').replace('F = U ','Output = Left ').replace(' V.',' Right.').replace('F=','output '),[(k,y==bit) for k,y in output.items()],f'Form the left and right signals first, then apply {w}. For inputs 000 through 111 in binary order, the outputs are {bitmap(output.values())}. Select the positions containing {bit}.')
    # 17: integer operations
    a,b=sample(range(16,240),2)
    ops=[('AND',a&b),('OR',a|b),('XOR',a^b),('NAND',255-(a&b)),('NOR',255-(a|b)),('XNOR',255-(a^b))]
    op,v=pick(ops)
    asks=[('signed decimal value in two’s complement',v-256 if v>=128 else v,'Subtract 256 only when the high bit is one.'),('number of set bits',v.bit_count(),'Count the ones in this byte.'),('unsigned value after interchanging its two nibbles',(v%16)*16+v//16,'Exchange the high and low groups of four bits.'),('unsigned value after a circular right shift by two',(v>>2)+((v&3)<<6),'Move the low two bits to the two high positions.')]
    ask,k,rule=pick(asks)
    num('Bit operations',f'Apply bitwise {op} to the bytes {a:08b} and {b:08b}. Find the {ask} of the result.',k,f'Combining corresponding positions gives {v:08b}. {rule} This gives {k}.',[v,255-v,a^b])
    # 18: stack and address calculations
    verbal('Architecture',"""
An instruction at 0x100 occupies four bytes. A PC-relative branch adds a signed byte displacement of −12 to the next PC. Where does it land?|0x0F8/0x0F4/0x10C/0x110|The next PC is 0x104. Subtracting hexadecimal C gives 0x0F8.
A descending stack stores four-byte words. Its pointer addresses the current top at 1000. After pushing three words and popping one, what is the pointer?|992/996/1008/988|Two extra words remain. A full descending stack moves down by eight bytes.
A processor fetches a 32-bit instruction over an 8-bit bus. Each transfer uses three clock cycles without overlap. How many cycles fetch one instruction?|12/4/8/16|Four transfers are needed to obtain four bytes. Each occupies three cycles.
A signed 12-bit displacement is measured in halfwords. What is the largest positive displacement in bytes?|4094/4096/2047/8190|The maximum positive field value is 2047. Each unit represents two bytes.
A machine has 48 registers. Two register fields are encoded separately with fixed widths. What is the minimum total field size in bits?|12/11/10/16|Each independent selector needs six bits because five can name only 32 registers.
A branch flushes two younger instructions whenever taken. Out of 200 retired instructions, 40 are branches and 25% of those are taken. How many instructions are flushed?|20/10/40/80|Ten branches are taken. Each incurs two discarded instructions.
Main memory latency is 70 ns. A cache hit takes 3 ns and a miss costs 70 ns extra. What hit rate gives a mean of 10 ns?|90%/85%/95%/70%|The extra seven nanoseconds represent a miss rate of seven divided by seventy.
A direct-mapped cache has 16 sets. Which block competes with memory block 37 for the same set?|53/52/38/47|Blocks mapping to the same set differ by a multiple of sixteen. Only 53 differs by sixteen.
A fully associative cache holds 32 lines. Ignoring validity bits, how many candidate tags are compared in a fully parallel lookup?|32/1/5/16|Any line may hold the requested block, so parallel lookup examines all thirty-two tags.
A peripheral emits one byte every 25 microseconds. The CPU polls once every 10 microseconds. How many polls occur per 1000 incoming bytes in steady state?|2500/400/1000/25000|A thousand bytes occupy 25000 microseconds. Polling at ten-microsecond intervals gives 2500 polls.
A control store contains 512 microinstructions of 40 bits each. What is its capacity in bytes?|2560/20480/5120/640|Multiply the number of rows by the word width and divide by eight.
An 8-bit ripple adder has a carry propagation delay of 2 ns per stage. If carry-in is the last changing input and every stage propagates it, when does final carry settle?|16 ns/14 ns/8 ns/2 ns|The carry must traverse all eight stages in sequence, paying two nanoseconds per stage.
Which addressing mode suits a relocatable array when one register holds its base and another its element byte offset?|Base plus index/Immediate/Absolute direct/Implicit accumulator|The effective address is the sum of a relocatable base and the current byte offset.
A 32-bit word 0x12ABCDEF is stored at address 400 in little-endian order. What byte lies at 402?|0xAB/0x12/0xCD/0xEF|Bytes in increasing address order are EF, CD, AB and 12. Offset two selects AB.
A CPU has separate instruction and data memories with independent ports. Which single conflict does this directly avoid?|Instruction fetch competing with a data load for one memory port/A branch deciding its target late/A consumer needing an unfinished result/Two writes to one register|Simultaneous instruction and data accesses use different ports. This removes the stated structural hazard.
""")
    # 19: instruction dependence
    regs=sample(words('A B C D E F G H'),5)
    ins=[sample(regs,3) for _ in range(4)]
    pairs=[]
    for u,v in comb(range(4),2):
        for kind,flag in [('RAW',ins[u][0] in ins[v][1:]),('WAR',ins[v][0] in ins[u][1:]),('WAW',ins[u][0]==ins[v][0])]:
            pairs.append((f'{kind} between I{u+1} and I{v+1}',flag))
    truth('Pipeline hazards','Consider pairwise register conflicts, ignoring intervening instructions and renaming. '+show([f'I{n+1}: {x} ← {y} + {z}' for n,(x,y,z) in enumerate(ins)],'. ')+'. Which conflicts exist?',pairs,'Compare the earlier write with later reads for RAW, earlier reads with the later write for WAR, and both destinations for WAW. The matching pairs are '+show([k for k,v in pairs if v])+'.')
    # 20: C integer expression
    a,b,c=sample(range(2,10),3)
    ops={'*':lambda x,y:x*y,'+':lambda x,y:x+y,'-':lambda x,y:x-y,'%':lambda x,y:x%y,'/':lambda x,y:x//y,'^':lambda x,y:x^y,'&':lambda x,y:x&y}
    u,v=sample(list(ops),2)
    old=ops[u](a,b)
    if old<0:raise Retry
    val=ops[v](old,c)
    meanings={'*':'multiplication','+':'addition','-':'subtraction','%':'remainder','/':'integer division','^':'bitwise XOR','&':'bitwise AND'}
    num('C operators',f'In C, int a={a}, b={b}, c={c}. What is the value of (a {u} b) {v} c? Apply {meanings[u]} before {meanings[v]}.',val,f'Evaluate the parenthesized operands first. This gives {old}. The integer operation {old} {v} {c} then gives {val}.',[old,a+b+c,a*b+c])
    # 21: queue operations
    seq=names(6)
    pending=list(seq[:3])
    actions=[]
    for e in seq[3:]:
        side=pick(['front','back'])
        if pick([0,1]):
            actions.append('remove '+side)
            pending.pop(0 if side=='front' else -1)
        side=pick(['front','back'])
        actions.append(f'insert {e} at {side}')
        pending.insert(0 if side=='front' else len(pending),e)
    s=bitmap(pending)
    alt=[bitmap(t) for t in perms(s) if bitmap(t)!=s]
    one('Deque',f'A deque reads {seq[:3]} from front to back. Apply {show(actions)}. What is its final order?',s,'Apply each operation only at its indicated end. '+deque_trace(seq[:3],actions),*sample(alt,3))
    # 22: weighted comparisons
    values=sample(range(1,25),7)
    steps=[]
    arr=values[:]
    variant=pick(['insertion','selection','bubble','reverse bubble'])
    for j in range(2):
        if variant=='insertion':arr[:j+2]=sorted(arr[:j+2])
        if variant=='selection':
            k=arr.index(min(arr[j:]));arr[k],arr[j]=arr[j],arr[k]
        if 'bubble' in variant:
            for k in (range(5,-1,-1) if variant.startswith('reverse') else range(6)):
                if arr[k]>arr[k+1]:arr[k+1],arr[k]=arr[k],arr[k+1]
        steps.append(show(arr))
    if steps[0]==steps[1]:raise Retry
    rules={'insertion':'insert the next item into a sorted prefix initially of length one','selection':'swap the minimum of the remaining suffix into its first position','bubble':'scan adjacent pairs left to right and swap inverted pairs','reverse bubble':'scan adjacent pairs right to left and swap inverted pairs'}
    ask=pick(range(7))
    target,answer=pick([(f'what occupies index {ask} (zero based)',arr[ask]),('what is the sum of the first two entries',sum(arr[:2])),('how many entries differ from their starting positions',sum(x!=y for x,y in zip(arr,values))),('what is the difference between the last and first entries',arr[-1]-arr[0]),('how many adjacent pairs are still inverted',sum(x>y for x,y in zip(arr,arr[1:])))])
    num('Sorting',f'On [{show(values)}], {rules[variant]} on each pass. After two passes {target}?',answer,f'The first pass gives [{steps[0]}]. The second gives [{steps[1]}]. Applying the requested measure gives {answer}.',sample(values,4))
    # 23: path reachability
    vs=names(5)
    arcs=sample(list(perms(vs,2)),6)
    dist=paths(vs,arcs)
    start=pick(vs)
    test,desc=pick([(lambda u,v:u<inf,'can be reached from'),(lambda u,v:v<inf,'can reach'),(lambda u,v:u<inf and v<inf,'are in the same strongly connected component as'),(lambda u,v:u==2,'are exactly two shortest hops from'),(lambda u,v:u==inf,'are unreachable from'),(lambda u,v:u<inf and v==inf,'are reachable without a return path from')])
    r=[x for x in vs if x!=start and test(dist[start,x],dist[x,start])]
    distances=show([f'{x}: ({dist[start,x]}, {dist[x,start]})' for x in vs if x!=start])
    if len(r)!=2:raise Retry
    q('Directed graphs',f'For directed edges {show([a+"→"+b for a,b in arcs])}, which other vertices {desc} {start}?',r,'Run breadth-first searches in the graph and its reverse. Distances (outbound, inbound) are '+distances+'. The symbol inf means no directed path. The qualifying vertices are '+show(r)+'.',setdiff(vs,start),True)

def paths(vs,edges):
    d={(a,b):0 if a==b else inf for a in vs for b in vs}
    for x,y,*w in edges:d[x,y]=w[0] if w else 1
    for k in vs:
        for x in vs:
            for y in vs:d[x,y]=min(d[x,y],d[x,k]+d[k,y])
    return d

def deque_trace(s,actions):
    state=deque(s)
    log=[]
    for op in actions:
        if op.startswith('insert'):
            (state.appendleft if op.endswith('front') else state.append)(op.split()[1])
        else:(state.popleft if op.endswith('front') else state.pop)()
        log.append(bitmap(state))
    return 'The successive contents are '+show(log,' → ')+'.'
def soft2():
    # 24: regular expression
    letters2=names(3).lower()
    a,b,c=letters2
    base=pick([f'({a}|{b})*{c}{a}*', f'{a}*({b}{c}|{c}{b})+',f'({a}{b}|{c})*{a}',f'({a}|{b}{c})+{b}*',f'{a}({b}|{c})*{c}'])
    pool=[bitmap(x) for length in (2,3,4) for x in product(letters2,repeat=length)]
    pat=re.compile(base)
    good=sample([x for x in pool if pat.fullmatch(x)],2)
    bad=[x for x in pool if not pat.fullmatch(x) and any(sum(c!=d for c,d in zip(x,y))==1 and len(x)==len(y) for y in good)]
    q('Regular expressions',f'Which complete strings match {base}? Here | means choice, * means zero or more repetitions and + means one or more.',good,'Split at the boundaries of the repeated groups. '+show([f'{s} matches with group {pat.fullmatch(s).group(1) or "unused"} on its last iteration' for s in good],'. ')+'. A prefix match alone is insufficient.',good+sample(bad,2),True)
    # 25: DFA
    states=names(4)
    tr={x:sample(states,2) for x in states}
    s=pick(states)
    bits=bitmap([pick([0,1]) for _ in range(6)])
    trace=[s]
    for bit in bits:trace.append(tr[trace[-1]][int(bit)])
    task=pick(['end','absent','first repeat','start','penultimate'])
    text=f'DFA destinations on 0 then 1 are {show([x+"→("+show(p)+")" for x,p in tr.items()])}. '
    if task=='start':
        ends={}
        for source in states:
            curr=source
            for bit in bits:curr=tr[curr][int(bit)]
            ends[source]=curr
        if list(ends.values()).count(trace[-1])!=1:raise Retry
        q('Finite automata',text+f'After reading {bits} the state is {trace[-1]}. Which start state is possible?',s,'Run the input once from each possible start. The start-to-finish map is '+show([k+'→'+v for k,v in ends.items()])+'.',states)
    else:
        if task=='absent' and len(set(trace))!=3:raise Retry
        ask,answer={'end':('the final state',trace[-1]),'absent':('the only state never visited',next((x for x in states if x not in trace),None)),'penultimate':('the state just before the last bit',trace[-2]),'first repeat':('the first state to be visited twice',next(x for j,x in enumerate(trace) if x in trace[:j]))}[task]
        q('Finite automata',text+f'Start at {s} and read {bits}. Identify {ask}, counting the start as a visit.',answer,'Use the first destination for zero and the second for one. The run is '+show(trace,' → ')+'.',states)
    # 26: FIRST
    a,b,c,d=names(4).lower()
    # Terminal alternatives are generated from productive nonterminals.
    z=i//3
    body=[f'{a} X | ε',f'X {a} | {a} | ε',f'{a} {c} | ε',f'{a} Z | ε',f'{a} X {b} | ε'][z]
    more=f', Z → {b} | {c}' if z==3 else ''
    rhs=[f'{b} Y | {d}',f'{b} | {d} Y',f'{b} {c} | {d} {c}',f'{b} | {d} Z',f'{b} Y {c} | {d}'][z]
    if i%3==1:
        rulestr=f'S → X Y | X {c}, X → {body}, Y → {rhs}'+more
        ans=b+d+c+(a if z==1 else '')
        if z==1:
            rulestr=f'S → X Y, X → {body}, Y → {rhs}'
            ans=a+b+d
        q('Grammar analysis',f'For {rulestr}, which terminals occur in FOLLOW(X)?',ans,
          f'FIRST(Y) contributes {b} and {d}. '+(f'Left recursion places {a} after X.' if z==1 else f'The second start alternative contributes {c}.')+f' The complete set is {show(ans)}.',a+b+c+d,True)
    elif i%3==2:
        if z==1:body=f'{a} | ε'
        rulestr=f'S → X Y, X → {body}, Y → {rhs}'+more
        q('Predictive parsing',f'For {rulestr}, which lookaheads select X → ε in the LL(1) table?',b+d,f'Only {a} starts the nonempty X alternative. The empty alternative is selected on FOLLOW(X), which equals FIRST(Y) = {{{b}, {d}}}.',a+b+c+d,True)
    else:
        rulestr=f'S → X Y, X → {body}, Y → {rhs}'+more
        q('Grammar analysis',f'For {rulestr}, which terminals are in FIRST(S)?',a+b+d,f'X contributes {a}. Because X can vanish, FIRST(Y) also contributes {b} and {d}.',a+b+c+d,True)
    # 27: live-in variables
    xs=names(4).lower()
    code=[sample(xs,3) for _ in range(3)]
    out=pick(xs)
    live={out}
    history=[]
    for x,y,z in code[::-1]:
        live=(live-{x})|{y,z}
        history.append(bitmap(sorted(live)))
    if len(live) not in [2,3]:raise Retry
    q('Liveness','A block executes '+show([f'{x}={y}+{z}' for x,y,z in code],', then ')+f'. Only {out} is live on exit. Without deleting instructions, which variables are live on entry?',live,'For each line in reverse, remove the destination and add both operands. Successive live sets are '+show(history,' → ')+'.',xs,True)

def soft3():
    # 28: ready queue
    jobs=names(4)
    bursts=sample(range(2,10),4)
    arrivals=sorted(sample(range(1,7),3))
    times=dict(zip(jobs,[0]+arrivals))
    work=dict(zip(jobs,bursts))
    pri=dict(zip(jobs,sample(range(1,6),4)))
    policy=pick(['shortest job','highest priority','earliest arrival','longest job'])
    orderkey={'shortest job':work,'highest priority':pri,'earliest arrival':times,'longest job':{k:-v for k,v in work.items()}}[policy]
    t=0
    runs={}
    for _ in jobs:
        ready=[x for x in jobs if x not in runs and times[x]<=t]
        if not ready:raise Retry
        k=min(ready,key=orderkey.get)
        runs[k]=t
        t+=work[k]
    ask=pick(jobs[1:])
    res=pick(['waiting','turnaround','completion'])
    ans=runs[ask]+(work[ask] if res!='waiting' else 0)-(times[ask] if res!='completion' else 0)
    p=' A smaller priority number wins.' if policy=='highest priority' else ''
    fmt='arrival, burst'+(', priority' if p else '')
    num('Scheduling',f'Nonpreemptive scheduling chooses the {policy} among ready jobs. No dispatch overhead.{p} Jobs ({fmt}) are '+show([f'{x}({times[x]}, {work[x]}'+(f', {pri[x]}' if p else '')+')' for x in jobs])+f'. Find the {res} time of {ask}.',ans,'Dispatch in order '+show([f'{x} at {y}' for x,y in runs.items()])+f'. Job {ask} arrives at {times[ask]} and completes at {runs[ask]+work[ask]}. Its {res} time is {ans}.',[t,runs[ask],work[ask],runs[ask]+work[ask]])
    # 29: memory fit
    sizes=sample(range(10,51),5)
    requests=sample(range(9,24),3)
    left=sizes[:]
    names_=names(5)
    mode=pick(['best','first','worst'])
    log=[]
    for need in requests:
        cand=[j for j,s in enumerate(left) if s>=need]
        if not cand:raise Retry
        idx={'first':cand[0],'best':min(cand,key=left.__getitem__),'worst':max(cand,key=left.__getitem__)}[mode]
        left[idx]-=need
        log.append(names_[idx])
    target=pick([j for j in range(5) if left[j]!=sizes[j]])
    if len(set(left))<4:raise Retry
    num('Allocation',f'Holes in address order (KiB) are {chain(names_,sizes)}. Apply {mode} fit to requests {show(requests)} KiB, retaining remainders in place. Resolve ties by address. How much remains at {names_[target]}?',left[target],f'The requests go to {show(log)} in sequence. Subtract each request immediately before choosing again. Final sizes are {chain(names_,left)}.',left)
    # 30: keys
    attrs=names(4)
    lhs=[pick(attrs),pick(attrs),bitmap(sample(attrs,2))]
    deps=[(s,pick(setdiff(attrs,s))) for s in lhs]
    if len(set(deps))<3:raise Retry
    candidates=[bitmap(v) for l in (1,2,3) for v in comb(attrs,l)]
    cl={k:closure(k,deps) for k in candidates}
    ask=pick(attrs)
    truth('Attribute closure',f'In R({show(attrs)}) assume {show([s+"→"+t for s,t in deps])}. Which of the following sets excluding {ask} determine {ask}?',[(k,ask in v) for k,v in cl.items() if ask not in k],'Start with each set and add right sides whose left sides are present until stable. Closures of candidates excluding '+ask+' are '+show([k+'→'+v for k,v in cl.items() if ask not in k])+'.')
    # 31: SQL aggregate
    col=[pick([None,1,2,3,4,5]) for _ in range(8)]
    expr=pick(['SUM(v)','COUNT(*)','SUM(DISTINCT v)','COUNT(v)','COUNT(DISTINCT v)'])
    where=pick(['v IS NULL OR v > 2','v BETWEEN 1 AND 4','v <> 3','v IS NOT NULL','v IN (1,3,5)','v <= 3 OR v IS NULL'])
    cx=sqlite3.connect(':memory:')
    try:
        cx.execute('CREATE TABLE T(v INT)')
        cx.executemany('INSERT INTO T VALUES (?)',[(x,) for x in col])
        sql=f'SELECT {expr} FROM T WHERE {where}'
        val=cx.execute(sql).fetchone()[0]
        kept=[x[0] for x in cx.execute('SELECT v FROM T WHERE '+where)]
    finally:cx.close()
    if val is None or len(kept)<3:raise Retry
    num('SQL',f'T(v) contains {show(col).replace("None","NULL")}. What does {sql} return?',val,'Rows surviving the predicate have values '+show(kept).replace('None','NULL')+'. '+('COUNT(*) includes null rows.' if expr=='COUNT(*)' else 'Ignore NULL before aggregation.')+(' Collapse equal values for DISTINCT.' if 'DISTINCT' in expr else '')+f' The result is {val}.')
    # 32: constraints
    verbal('Databases',"""
A primary key contains two columns. Which property must hold?|No component is NULL in any row/Each component alone is unique/Every value is numeric/Each component references another table|Primary key constraints apply uniqueness to the combination and forbid nulls in its components.
A child row references its only matching parent. The foreign key uses ON DELETE CASCADE. What happens to the child on successful deletion of the parent?|It is deleted/Its key is always zero/It becomes an orphan/The parent deletion must fail|Cascading deletion propagates from the referenced row to the referencing child.
A table has a non-null UNIQUE email column and an unrelated primary key. What can be inferred about email?|It is a candidate key/It must be the primary key/It permits duplicate emails/It is a foreign key|A single non-null attribute that uniquely identifies rows is a minimal key under the usual relational model without an empty key.
In an ER diagram a weak entity has a partial key. What else is normally needed for identification?|The owner key/An unrelated entity count/A second partial key of the same value/A multivalued attribute|A partial key separates weak entities sharing an owner. The owner key provides the remaining identity.
What SQL operation retains the duplicates contributed by both operands when concatenating compatible query results?|UNION ALL/UNION/INTERSECT/EXCEPT|UNION ALL uses bag concatenation. Plain UNION eliminates repeated tuples.
For a table with nullable salary, which expression counts missing salaries?|COUNT(*) minus COUNT(salary)/COUNT(salary)/SUM(salary)/COUNT(DISTINCT salary)|Row count includes every row. The column count excludes nulls. Subtract the latter.
What happens under a successful ROLLBACK before commit for ordinary transactional row updates?|Their effects are undone/All are permanently committed/Only reads are reversed/The table schema must disappear|Rollback cancels the changes of that transaction, leaving committed changes of other transactions intact.
A B+ tree stores all data entries at the leaves. Which feature most directly supports ordered range scans after locating the first key?|Linked leaves/Random leaf order/Unsorted internal keys/One root per key|Leaf links let a scan move along sorted data entries without descending from the root for every key.
Which operation can reduce degree without necessarily reducing cardinality under relational set semantics?|Projecting onto a proper subset containing a key/Selecting with a predicate/Renaming a column/Sorting tuples|Retaining a key keeps tuples distinct. Dropping another column reduces the number of attributes.
In a many-to-many enrollment relationship with a grade for each student-course pair, where should that grade normally be stored?|In the relation for the pair/Only in Student/Only in Course/In a global singleton row|Neither participant alone determines the grade. The relationship identifies the enrollment.
A relation has exactly one candidate key and that key is a single attribute. What follows if all values are atomic?|It satisfies second normal form assuming no empty determinants/It must be in BCNF/It has one column/It cannot have transitive dependencies|A partial dependency on a proper nonempty part of a singleton key cannot occur. Transitive dependencies are still possible.
A database uses write-ahead logging. What must precede writing an updated data page to persistent storage?|Durability of its corresponding update log record/Commit of all active transactions/Release of every lock/A complete database backup|The log must be available to recover the page if the process crashes after the page reaches storage.
An SQL predicate compares NULL to NULL with the equality operator. What logical value results?|Unknown/True/False/Zero|Equality on missing values yields unknown. Use IS NULL to test for missingness explicitly.
A relation contains 20 distinct tuples. A view filters it with a condition and keeps all columns without joins. Which output size is impossible?|21/20/1/0|Selection can keep or remove each input tuple. It cannot generate extra copies.
In relational tuple calculus, why restrict attention to safe expressions?|To ensure finite results over the active domain/To permit only equality/To eliminate all variables/To prohibit projection|Safety prevents answers from requiring enumeration of unrelated values from an unbounded domain.
""")

def closure(seed,deps):
    out=set(seed)
    while True:
        n=len(out)
        for x,y in deps:
            if set(x)<=out:out.update(y)
        if len(out)==n:return bitmap(sorted(out))
def networks():
    # Weighted routes from neighbor advertisements
    vs=names(5)
    edges=[(u,v,w) for (u,v),w in zip(sample(list(comb(vs,2)),7),sample(range(1,13),7))]
    src,end=sample(vs,2)
    routes=paths(vs,edges+[(b,a,w) for a,b,w in edges])
    val=routes[src,end]
    if val==inf:raise Retry
    first=[(a if b==src else b,w) for a,b,w in edges if src in (a,b)]
    if len(first)<2:raise Retry
    costs=[(x,w+routes[x,end]) for x,w in first]
    best=[k for k,v in costs if v==val]
    if len(best)!=1 or best[0]==end:raise Retry
    q('Link state routing',f'Undirected link costs are {show([a+b+"="+str(w) for a,b,w in edges])}. For a least-cost route from {src} to {end}, which neighbour is the first hop?',best[0],f'Adding the first edge cost to each neighbour’s shortest remaining distance gives {show([k+" via cost "+str(v) for k,v in costs])}. Only {best[0]} attains cost {val}.',setdiff(vs,src))
    # Protocol reasoning
    verbal('Networking',"""
Which address changes at each ordinary router hop between separate Ethernet segments for an IPv4 unicast packet without NAT?|Ethernet destination address/IP source address/TCP destination port/IP destination address|The outgoing frame addresses the next link recipient. Ordinary routing keeps the end-to-end destination and ports.
A client makes a second DNS lookup for an unchanged positive answer before its TTL expires. What can reduce the delay?|A cached response/A larger IP header/A shorter Ethernet frame check field/Disabling the resolver|A valid cached answer can be reused without repeating upstream resolution.
An HTTP cache receives a 304 response to a conditional GET. What should it normally do?|Reuse its stored representation/Replace the representation with an empty body/Change the destination IP/Retry the request only over UDP|A 304 confirms that the selected representation has not changed since the supplied validator.
Which IPv4 header field prevents an endlessly looping datagram from circulating indefinitely?|TTL/IHL/Protocol/Identification|A forwarding router reduces time to live. A packet whose TTL expires is discarded.
A bit error changes an Ethernet frame in transit. What normally allows the receiver to detect accidental corruption?|Frame check sequence/Destination port/IP prefix length/TCP receive window|The receiver checks a CRC over the protected frame fields using the transmitted check sequence.
Which resource is reserved along a traditional circuit-switched path during a call?|Transmission capacity for the circuit/A separate public IP per bit/An entire router for each frame/All addresses on the subnet|A circuit reserves capacity even during silent periods. Physical links can still carry other circuits.
A host wants to send to a remote IPv4 subnet through a configured gateway on an Ethernet LAN. Whose MAC address does it normally resolve for the outgoing frame?|The local next-hop router/The remote server directly/The DNS root server/The origin host itself|An off-link destination is reached through a local router. The frame must reach that router first.
A TCP sender sees an advertised receive window of zero. Which constraint does this signal?|Receiver buffer availability/Router table overflow/Expired DNS entry/Link-layer collision|The advertised window expresses flow control at the receiver. It is distinct from the congestion window.
Which field lets a receiving IPv4 implementation deliver payload to either UDP or TCP?|Protocol/Header checksum/Fragment offset/Version|The Protocol field identifies the next higher protocol after IP processing.
A persistent TCP connection already exists. Which delay is directly avoided when reusing it for another HTTP request?|A new TCP handshake/All propagation delay/Server processing time/Serialization of the reply|Reusing transport state avoids a fresh connection setup. Transmitting data still consumes time.
A traditional distance-vector router receives an advertisement from a neighbour. What is added to an advertised route metric in the additive-cost model?|Local cost to that neighbour/Number of bytes in the advertisement/Router IP address/Source port number|A candidate path consists of the first link plus the remaining route reported by that neighbour.
Which TCP operation can acknowledge receipt of data while also carrying application data in the opposite direction?|Piggybacking/IPv4 fragmentation/Name resolution/Route aggregation|A data segment can include an acknowledgement number for the reverse stream.
Which access method detects collisions while transmitting on classic shared half-duplex Ethernet?|CSMA with collision detection/Token passing/Static time division/Stop and wait alone|A station monitors the shared medium during its own transmission and backs off after a detected collision.
A NAT device maps two internal clients to one public IPv4 address for simultaneous connections to the same server port. What can separate their external TCP flows?|Distinct translated source ports/Different payload lengths/Different route metrics/Identical sequence numbers|The translated port values distinguish the two external tuples and allow replies to be mapped back.
A UDP socket receives two complete small datagrams with two sufficiently large receive calls. Which property differs from a TCP byte stream?|Datagram boundaries are preserved/Delivery is always reliable/Packets cannot be reordered/Flow control is mandatory|UDP exposes individual messages. The transport does not guarantee their arrival or ordering.
""")
    crc_task()

def hard1():
    # 40 Boolean vectors over the same three inputs
    xs=names(3)
    a,b,c=xs
    vals={a:240,b:204,c:170}
    forms={}
    ops={'AND':int.__and__,'OR':int.__or__,'XOR':int.__xor__}
    for x,y,z in perms(xs):
        for f,g in product(ops,repeat=2):
            for nx,ny,nz in product([False,True],repeat=3):
                v=[vals[l]^(255 if flip else 0) for l,flip in zip([x,y,z],[nx,ny,nz])]
                u,p,t=[('NOT '+l if flip else l) for l,flip in zip([x,y,z],[nx,ny,nz])]
                forms[f'({u} {f} {p}) {g} {t}']=ops[g](ops[f](v[0],v[1]),v[2])
    # Give each paper a different Boolean function even after renaming its inputs.
    groups=defaultdict(list)
    for label,val in forms.items():groups[val].append(label)
    masks=[v for v,exprs in groups.items() if len(exprs)>=4 and 2<=v.bit_count()<=6]
    mask=masks[(i*7)%len(masks)]
    target=pick(groups[mask])
    same=[k for k,v in forms.items() if v==mask and k!=target]
    if len(same)<2:raise Retry
    good=sample(same,2)
    bad=[pick(groups[k]) for k in sample([k for k in groups if k!=mask],2)]
    q('Boolean equivalence',f'For all assignments of {show(xs)}, which expressions are equivalent to {target}?',good,f'Use bit triples in order 000 through 111 for {xs}. The target has output vector {bitmap(reversed(f"{mask:08b}"))}. '+show([k+' gives '+bitmap(reversed(f'{forms[k]:08b}')) for k in order(good+bad)],'. ')+'.',good+bad,True)
    # 41 state machines
    names3=names(3)
    source=sample(range(3),3)
    extra=pick([x for x in range(3) if x!=source[0]])
    op=pick(['XOR','OR','AND','XNOR'])
    opfn={'OR':max,'AND':min,'XOR':lambda x,y:x^y,'XNOR':lambda x,y:1-(x^y)}[op]
    flip=pick([1,2])
    terms=[names3[x] for x in source]
    terms[0]+=f' {op} {names3[extra]}'
    terms[flip]='NOT '+terms[flip]
    s=tuple(pick([0,1]) for _ in range(3))
    trace=[]
    while s not in trace:
        trace.append(s)
        new=[s[j] for j in source]
        new[0]=opfn(new[0],s[extra])
        new[flip]^=1
        s=tuple(new)
    if len(trace)<3:raise Retry
    prefix=trace.index(s)
    length=len(trace)-prefix
    n=pick(range(17,66))
    query,result=pick([('the eventual cycle length',length),('the number of distinct states seen before a repeat',len(trace)),(f'the unsigned decimal value after {n} updates',int(bitmap(trace[prefix+(n-prefix)%length]),2))])
    q('Synchronous circuits',f'In bit order {names3}, the next state is ({show(terms)}). Start at {bitmap(trace[0])} and update simultaneously. Find {query}.',result,'Using the previous state for every right side gives '+show(map(bitmap,trace+[s]),' → ')+f'. The first {prefix} states are transient and then {length} states repeat. This gives {result}.')
    # 42: bit field synthesis
    x=pick(range(1,14));y=pick(range(1,14))
    k=pick([1,2,3])
    a,b=names(2)
    expr=pick(['XOR','AND','OR'])
    u,v=pick([('left','right'),('right','left')])
    l=(x<<k)&15 if u=='left' else x>>k
    r=(y<<k)&15 if v=='left' else y>>k
    res={'XOR':l^r,'AND':l&r,'OR':l|r}[expr]
    if not res:raise Retry
    ask=pick(['signed','unsigned'])
    ans=res-16 if ask=='signed' and res>=8 else res
    num('Fixed width arithmetic',f'Four-bit registers {a}={x:04b}, {b}={y:04b} undergo logical shifts by {k} bits, {a} to the {u} and {b} to the {v}. Combine the new words with {expr}. Read the result as a decimal integer with {ask} interpretation (two’s complement for signed values).',ans,f'Discard shifted-out bits and fill with zeros. The words become {l:04b} and {r:04b}. Applying {expr} gives {res:04b}, representing {ans} under the stated convention.',[l,r,res,res-16])
    # 43: associativity
    ways=pick([2,3])
    sets=pick([2,3,4])
    mode=pick(['LRU','FIFO'])
    blocks=names(ways+4)
    mapping={b:j*sets+pick([0,0,0,1]) for j,b in enumerate(blocks)}
    stream=bitmap(sample(blocks,len(blocks)))+bitmap([pick(blocks) for _ in range(7)])
    cache=[[] for _ in range(sets)]
    events=[]
    for b in stream:
        group=cache[mapping[b]%sets]
        if b in group:
            events.append('H')
            if mode=='FIFO':continue
            group.remove(b)
        else:
            events.append('M')
            if len(group)==ways:group.pop(0)
        group.append(b)
    if events.count('H')<2:raise Retry
    ask,res=pick([('misses',events.count('M')),('hits',events.count('H')),('evictions',events.count('M')-sum(map(len,cache))),('misses after every block has appeared once',events.count('M')-len(blocks))])
    q('Cache replacement',f'An empty {ways}-way cache has {sets} sets indexed by block number modulo {sets}, using {mode}. Block numbers are {chain(blocks,mapping.values())}. For accesses {stream}, count {ask}.',res,f'Keep a separate order per set. '+('Refresh on a hit.' if mode=='LRU' else 'Only insertion changes age.')+f' The hit/miss trace is {bitmap(events)}. The cache ends with {sum(map(len,cache))} residents after {events.count("M")} fills, yielding {res} for the requested count.')
    # 44: pipeline resource trace
    units=names(4)
    sequence=[sample(units,2) for _ in range(6)]
    ops=[pick(['ADD','MUL','LOAD']) for _ in sequence]
    cost=dict(zip(['ADD','MUL','LOAD'],sample([1,2,3,4],3)))
    ready=defaultdict(int)
    schedule=[]
    for (dest,src),op in zip(sequence,ops):
        t=max(ready[src],schedule[-1]+1 if schedule else 1)
        schedule.append(t)
        ready[dest]=t+cost[op]
    if schedule[-1]<8:raise Retry
    ans=pick(['issue cycle of the final instruction','total idle issue slots before the final issue','first cycle when all results have become available'])
    val=[schedule[-1],schedule[-1]-6,max(ready.values())]
    # include overwritten values for the completion question
    val[2]=max(t+cost[o] for t,o in zip(schedule,ops))
    val=val[0 if ans.startswith('issue') else 1 if ans.startswith('total') else 2]
    q('Instruction dependencies','Issue in order, at most one instruction per cycle starting at 1. Each operation reads only the named source. Results are readable after these cycle offsets: '+chain(cost,cost.values())+'. Only true dependencies stall. '+show([f'{a} ← {op}({b})' for (a,b),op in zip(sequence,ops)],', ')+f'. Find the {ans}.',val,'Take the later of the next free issue slot and the source readiness cycle. Issue cycles are '+show(schedule)+'. Corresponding result cycles are '+show([t+cost[o] for t,o in zip(schedule,ops)])+f'. The requested value is {val}.')
    # 45: two independent design changes with different bottlenecks.
    signals=names(3)
    lat=sample(range(2,7),3)
    weights=sample(range(10,36,5),3)
    other=100-sum(weights)
    costs=[a*b for a,b in zip(lat,weights)]
    total=sum(costs)+other
    a,b,c=sample(range(3),3)
    speed=pick([2,3,4])
    changes=[
        (f'eliminate all {signals[a]} instructions',costs[a],weights[a]),
        (f'reduce the latency of {signals[a]} to one cycle',costs[a]-weights[a],0),
        (f'replace each {signals[a]} instruction by two one-cycle instructions',costs[a]-2*weights[a],-weights[a]),
        (f'remove one in every five {signals[a]} instructions',costs[a]//5,weights[a]//5),
        (f'cut one cycle from both {signals[a]} and {signals[c]}',weights[a]+weights[c],0)]
    alternatives=[
        (f'convert every {signals[b]} instruction into one {signals[c]} instruction',costs[b]-lat[c]*weights[b],0),
        (f'eliminate the one-cycle group and add a fixed {speed}-cycle cost per block',other-speed,other),
        (f'reduce {signals[b]} latency by one cycle but add one cycle to every {signals[c]} instruction',weights[b]-weights[c],0)]
    left,sav1,removed=changes[i%5]
    right,sav2,_=alternatives[i//5]
    A,B=total-sav1,total-sav2
    options=[(f'Design P executes {100-removed} instructions',True),
             (f'Design Q takes {B} cycles',True),
             (f'Design P has a speedup of {total}/{A} relative to the original',True),
             ('P finishes sooner than Q',A<B),
             (f'The baseline CPI is {(total+10)/100:.2f}',False),
             (f'P and Q differ by {abs(A-B)+1} cycles',False)]
    truth('Performance',f'A 100-instruction trace has class counts {chain(signals,weights)} with costs {show(lat)} cycles respectively. The remaining {other} instructions take one cycle each. At fixed frequency, P would {left}. Independently Q would {right}. Which claims hold?',options,f'Baseline cost is {show(costs," + ")} + {other} = {total}. Applying P alone changes the cycle count by {-sav1} and leaves {100-removed} instructions. Q alone changes it by {-sav2}. Compare {A} and {B} cycles and use baseline time divided by new time for speedup.')

def hard2():
    # 46: array mutation in C
    letters_=names(2).lower()
    a,b=letters_
    n=6
    init=sample(range(1,15),n)
    arr=init[:]
    p,r=sample(range(1,6),2)
    op=pick(['+','-','^','*'])
    reverse=pick([True,False])
    indexes=list(range(n))[::(-1 if reverse else 1)]
    trace=[]
    for k in indexes:
        x,y=arr[(k+p)%n],arr[(k+r)%n]
        v={'+':x+y,'-':x-y,'^':x^y,'*':x*y}[op]
        if v<0 or v>30000:raise Retry
        arr[k]=v
        trace.append(v)
    j=pick(indexes[3:])
    q('C execution',f'In C, int {a}[6] = {{{show(init)}}}. For index {b} running '+('from 5 down to 0' if reverse else 'from 0 up to 5')+f', update {a}[{b}] = {a}[({b}+{p})%6] {op} {a}[({b}+{r})%6] in place. What is {a}[{j}] at the end?',arr[j],f'Read current entries, including earlier writes. The writes in loop order are {show(trace)}. The final array in increasing index order is [{show(arr)}], so index {j} holds {arr[j]}.')
    # 47: BST structure
    labels=names(8)
    root=labels[0]
    children={x:[None,None] for x in labels}
    depths={root:0}
    for k in labels[1:]:
        x=root
        while children[x][int(k>x)]:
            x=children[x][int(k>x)]
        children[x][int(k>x)]=k
        depths[k]=depths[x]+1
    def visit(x):
        if not x:return ['','','']
        left,right=map(visit,children[x])
        return [x+left[0]+right[0],left[1]+right[1]+x,left[2]+x+right[2]]
    pre,post,ino=visit(root)
    leaves=bitmap(sorted(k for k in labels if not any(children[k])))
    options=[(f'Preorder is {pre}',True),(f'Postorder is {post}',True),(f'The leaves are exactly {leaves}',True),
             (f'Height in edges is {max(depths.values())+1}',False),
             (f'Inorder is {ino[::-1]}',False),(f'{labels[-1]} has a child',False)]
    truth('Search trees',f'Insert the keys {show(labels)} into an initially empty binary search tree without rebalancing. Use alphabetical order. Which statements hold?',options,f'Place smaller keys left and larger keys right. Preorder {pre}, inorder {ino} and postorder {post} result. Leaves: {leaves}. Largest depth is {max(depths.values())} edges.')
    # 48: recursive computation
    a,b=sample([1,2,3],2)
    f=pick(['sum','absolute difference','maximum','minimum'])
    n=pick([7,8,9])
    init=sample(range(1,7),2)
    values=init[:]
    extra=pick(['n','n%2','n squared','previous index (n−1)','floor of n/2','1 if n is prime, otherwise 0'])
    for k in range(2,n+1):
        z={'n':k,'n%2':k%2,'n squared':k*k,'previous index (n−1)':k-1,'floor of n/2':k//2,'1 if n is prime, otherwise 0':int(k in (2,3,5,7))}[extra]
        x,y=values[-1],values[-2]
        values.append({'sum':a*x+b*y,'absolute difference':abs(a*x-b*y),'maximum':max(a*x,b*y),'minimum':min(a*x,b*y)}[f]+z)
    q('Recursion',f'F(0)={init[0]}, F(1)={init[1]}. For n≥2 first take the {f} of {a}×F(n−1) and {b}×F(n−2), then add {extra} to obtain F(n). Here % denotes remainder. Compute F({n}).',values[-1],'Fill the array from left to right, reusing the previous two completed values. Starting at index zero, the sequence is '+show(values)+'.')
    # 49: optimal paths
    labels=names(6)
    arcs=[(labels[k],labels[k+1],pick(range(2,7))) for k in range(5)]
    arcs.extend((u,v,pick(range(-3,10))) for u,v in sample([(u,v) for u,v in comb(labels,2) if labels.index(v)-labels.index(u)>1],5))
    dist=paths(labels,arcs)
    mode=pick(['minimum','maximum'])
    opt={labels[0]:0}
    for x in labels[1:]:
        opt[x]=(min if mode=='minimum' else max)(opt[a]+w for a,b,w in arcs if b==x)
    if mode=='minimum':assert opt[x]==dist[labels[0],x]
    q('DAG optimization',f'In a directed acyclic graph an entry UV(w) denotes U to V with weight w. Edges are '+show([f'{a}{b}({w})' for a,b,w in order(arcs)])+f'. Find the {mode} path weight from {labels[0]} to {labels[-1]}.',opt[x],f'Process vertices in topological order {labels}. For each vertex take the {mode} of predecessor cost plus edge weight. The resulting labels are {chain(opt,opt.values())}.')
    # 50: spanning tree
    verts=names(5)
    edge_list=list(zip(sample(list(comb(verts,2)),7),sample(range(1,13),7)))
    chosen=[]
    group={v:v for v in verts}
    for (a,b),weight in sorted(edge_list,key=lambda x:x[1]):
        if group[a]!=group[b]:
            chosen.append(a+b)
            group={k:(group[a] if v==group[b] else v) for k,v in group.items()}
    if len(chosen)!=4:raise Retry
    multiple('Minimum spanning tree','An undirected graph has weighted edges '+show([bitmap(e)+'='+str(w) for e,w in edge_list])+'. Which edges are in its minimum spanning tree?',f'All weights differ. Add edges in increasing cost order whenever they join different components. The accepted edges in order are {show(chosen)}. Skipped edges would close cycles.',chosen,[bitmap(e) for e,w in edge_list if bitmap(e) not in chosen])
    # 51: interval selection
    jobs=names(6)
    starts=sample(range(9),6)
    ends=[a+pick(range(2,6)) for a in starts]
    profit=sample(range(2,12),6)
    feas=[]
    for mask in range(1,64):
        ix=[j for j in range(6) if mask>>j&1]
        if all(ends[a]<=starts[b] or ends[b]<=starts[a] for a,b in comb(ix,2)):
            feas.append((sum(profit[j] for j in ix),bitmap(jobs[j] for j in ix)))
    feas.sort(reverse=True)
    if len(feas[0][1])<2 or feas[0][0]==feas[1][0]:raise Retry
    best=feas[0]
    order_=sorted(range(6),key=ends.__getitem__)
    dp=[0]
    for j in order_:
        before=sum(ends[t]<=starts[j] for t in order_)
        dp.append(max(dp[-1],dp[before]+profit[j]))
    assert dp[-1]==best[0]
    num('Weighted scheduling','Jobs (start, finish, reward) on one machine are '+show([f'{x}({a},{b},{w})' for x,a,b,w in zip(jobs,starts,ends,profit)])+'. A finish can coincide with the next start. What is the maximum total reward for compatible whole jobs?',best[0],f'Process jobs in finish order {bitmap(jobs[j] for j in order_)}. Compare skipping each job with taking it after the best compatible prefix. Prefix optima are {show(dp[1:])}. Jobs {best[1]} attain {best[0]}.',[v for v,_ in feas[1:4]])

def hard3():
    # 52: distinguishing strings
    names4=names(4)
    symbols=names(2).lower()
    tr={x:dict(zip(symbols,sample(names4,2))) for x in names4}
    a,b,final=sample(names4,3)
    def run(s,w):
        for ch in w:s=tr[s][ch]
        return s
    cases=[bitmap(p) for k in [2,3,4] for p in product(symbols,repeat=k)]
    good=[w for w in cases if (run(a,w)==final)!=(run(b,w)==final)]
    bad=setdiff(cases,good)
    if min(len(good),len(bad))<2:raise Retry
    ans=sample(good,2)
    opts=order(ans+sample(bad,2))
    q('DFA distinguishability',f'Transition pairs in symbol order {show(symbols)} are '+show([f'{s}:({show(v.values())})' for s,v in tr.items()])+f'. Only {final} accepts. Which words distinguish states {a} and {b}?',ans,'Track both start states in parallel. Final pairs in the stated start order are '+show([f'{w}:({run(a,w)},{run(b,w)})' for w in opts])+f'. Exactly one entry must be {final}.',opts,True)
    # 53: grammar derivations
    a,b,c=names(3).lower()
    prefix=pick([a,a+a,b+a])
    suffix=pick([b,b+b,b+a])
    base=pick([c,c+c])
    rule=pick(['S S','S '+c+' S',c+' S S','S S '+c])
    sep=rule.count(c)
    count=pick([3,4,5,6])
    pairs=pick([2,3,4])
    length=count*len(base)+(count-1)*sep+pairs*(len(prefix)+len(suffix))
    ask,res=pick([('the number of applications of the binary rule',count-1),('the total number of production applications',2*count+pairs-1),('the number of applications of the wrapping rule',pairs),('the number of occurrences of '+a,pairs*(prefix+suffix).count(a)),('the number of occurrences of '+b,pairs*(prefix+suffix).count(b))])
    q('Grammar derivations',f'The only productions are the binary rule S → {rule}, the wrapping rule S → {prefix} S {suffix}, and S → {base}. A complete derivation applies the last rule {count} times and produces {length} terminal symbols. Find {ask}.',res,f'Start with one S. Each binary step adds one S and each base step removes one, so there are {count-1} binary steps. After subtracting base and binary terminals, {pairs*(len(prefix)+len(suffix))} symbols remain. Each wrap adds {len(prefix)+len(suffix)}, requiring {pairs} wraps. The requested count is {res}.')
    # 54: NFA subset reachability
    states=names(4)
    funcs={(s,k):bitmap(sample(states,pick([0,1,1,2]))) for s in states for k in '01'}
    subsets=[states[0]]
    for u in subsets:
        for k in '01':
            dest=bitmap(sorted({v for x in u for v in funcs[x,k]}))
            if dest not in subsets:subsets.append(dest)
    if not 5<=len(subsets)<=10:raise Retry
    final=pick(states)
    goal,val=pick([('reachable accepting subsets',sum(final in v for v in subsets)),('reachable nonaccepting subsets',sum(final not in v for v in subsets)),('reachable subsets including the initial one',len(subsets))])
    num('Subset construction',f'An NFA starts at {states[0]} and only {final} accepts. For each state, destinations on 0 then 1 are '+show([x+': ('+(funcs[x,'0'] or '∅')+', '+(funcs[x,'1'] or '∅')+')' for x in states])+f'. Before minimization count the {goal}.',val,'Take the union of destinations for each symbol and add any new subset to the queue. The reachable subsets are '+show([x or '∅' for x in subsets])+f'. A subset accepts exactly when it contains {final}.')
    # 55: register demand
    pool=list(names(8).lower())
    def tree(n):
        if n==1:return pool.pop(),1,[]
        k=pick(range(1,n))
        x,u,log=tree(k)
        y,v,log2_=tree(n-k)
        t=f'({x}{pick(["+","−","×"])}{y})'
        need=u+1 if u==v else max(u,v)
        return t,need,log+log2_+[f'{t}: {need}']
    expr,need,trace=tree(8)
    num('Code generation',f'Evaluate {expr} as the given binary tree, with each subtree completed before starting its sibling or parent operation. Either child may go first. Leaves require a register and an operation overwrites one operand. What minimum number of registers avoids spilling?',need,'Evaluate the more demanding subtree first. Equal demands require one extra register, otherwise take the larger demand. Bottom-up counts: '+show(trace)+'.')
    # 56: local optimization
    vars=names(5).lower()
    statements=[]
    current={v:v for v in vars}
    saved={}
    for k in range(6):
        left,x,y=sample(vars,3)
        if k in (2,4,5):
            _,x,y=pick(statements)
        statements.append((left,x,y))
    redundant=[]
    for idx,(lhs,x,y) in enumerate(statements,1):
        value=tuple(sorted([str(current[x]),str(current[y])]))
        if value in current.values():redundant.append(idx)
        current[lhs]=value
    if len(redundant) not in (2,3):raise Retry
    multiple('Common expressions','Distinct unknown integers initially occupy the variables. Number statements from 1: '+show([f'{l}={x}+{y}' for l,x,y in statements])+'. Which sums are already held by some variable immediately before their statement? Treat addition as commutative and use expression identity only.',f'Give each starting value its own label. A sum is an unordered pair of current labels. Replace only the assigned label after checking for matches. The matching line numbers are {show(redundant)}.',redundant,setdiff(range(1,7),redundant))

def hard4():
    # 57: fully enumerate safe orders
    jobs=names(4)
    held=[sample(range(1,5),2) for _ in jobs]
    need=[sample(range(1,9),2) for _ in jobs]
    free=sample(range(1,5),2)
    def safe(seq):
        avail=free[:]
        for job in seq:
            j=jobs.index(job)
            if any(x>y for x,y in zip(need[j],avail)):return False
            avail=[x+y for x,y in zip(held[j],avail)]
        return True
    seqs=list(map(bitmap,perms(jobs)))
    yes=[v for v in seqs if safe(v)]
    no=[v for v in seqs if not safe(v)]
    if min(len(yes),len(no))<3:raise Retry
    multiple('Deadlock avoidance',f'Free units of resources X,Y are {free}. Each process is listed with held vector then remaining need: '+show([f'{k} {h} {n}' for k,h,n in zip(jobs,held,need)])+'. Which completion orders are safe under the banker’s test?',f'A job qualifies when both needs fit. Upon completion add its original allocation to the free vector. The safe permutations are {show(yes)}.',yes,no)
    # 58: preemptive scheduling
    jobs=names(4)
    arrivals=[0]+sorted(sample(range(1,8),3))
    durations=sample(range(2,11),4)
    work=durations[:]
    first={}
    last={}
    log=[]
    while any(work):
        t=len(log)
        ready=[j for j in range(4) if work[j] and arrivals[j]<=t]
        if not ready:raise Retry
        k=min(ready,key=lambda j:(work[j],arrivals[j]))
        first.setdefault(k,t)
        work[k]-=1
        log.append(jobs[k])
        last[k]=t+1
    if sum(x!=y for x,y in zip(log,log[1:]))<4:raise Retry
    ask,ans=pick([('sum of waiting times',sum(last.values())-sum(durations)-sum(arrivals)),('sum of response times',sum(first.values())-sum(arrivals)),('sum of turnaround times',sum(last.values())-sum(arrivals)),('number of changes of running job',sum(x!=y for x,y in zip(log,log[1:])))])
    q('Preemptive scheduling','Processes (arrival, CPU burst) are '+show([f'{k}({a},{b})' for k,a,b in zip(jobs,arrivals,durations)])+f'. Run the shortest remaining time first, breaking ties by earlier arrival. Ignore overhead. Find the {ask}.',ans,f'Re-evaluate at arrivals and completions. Each letter in {bitmap(log)} represents one time unit. First starts in input order are {show([first[k] for k in range(4)])} and finishes are {show([last[k] for k in range(4)])}. '+{'sum of waiting times':'Subtract total arrivals and total bursts from total finishes.','sum of response times':'Subtract arrivals from first starts.','sum of turnaround times':'Subtract arrivals from completion times.','number of changes of running job':'Count unequal neighbouring letters.'}[ask]+f' This yields {ans}.')
    # 59: virtual memory
    labels=names(5)
    pages=bitmap(order(labels))+bitmap(pick(labels) for _ in range(9))
    frames=pick([2,3,4])
    policy=pick(['FIFO','LRU','optimal'])
    resident=[]
    events=[]
    for k,page in enumerate(pages):
        if page in resident:
            events.append('H')
            if policy!='LRU':continue
            resident.remove(page)
        else:
            events.append('F')
            if len(resident)==frames:
                if policy=='optimal':
                    remaining=pages[k+1:]
                    resident.remove(max(resident,key=lambda p:remaining.find(p) if p in remaining else 100))
                else:resident.pop(0)
        resident.append(page)
    ask,val=pick([('page faults including initial loads',events.count('F')),('replacements excluding fills of free frames',events.count('F')-frames),('references that hit resident pages',events.count('H'))])
    q('Demand paging',f'Reference string {pages} uses {frames} empty frames with {policy} replacement. Count {ask}.',val,{'FIFO':'Remove the oldest loaded page even if recently touched.','LRU':'On a hit move the page to the most recent end. Evict the other end.','optimal':'Evict the resident page with the most distant next use. A page never used again is a best victim.'}[policy]+f' The fault/hit sequence is {bitmap(events)} with {events.count("F")} faults and {frames} initial fills. This gives {val}.')

def hard5():
    # 60: serializability
    ts=names(4)
    objects=names(3).lower()
    ops=[(pick('RW'),t,pick(objects)) for t in order(ts*2)]
    arcs=sorted({(t,u) for j,(a,t,x) in enumerate(ops) for b,u,y in ops[j+1:] if t!=u and x==y and 'W' in a+b})
    if len(arcs)<3 or len({t for edge in arcs for t in edge})!=4:raise Retry
    legal=[bitmap(seq) for seq in perms(ts) if all(seq.index(x)<seq.index(y) for x,y in arcs)]
    if len(legal)<2:raise Retry
    q('Transactions','Operations use R or W, transaction letter and item in parentheses. For '+show([f'{a}{t}({x})' for a,t,x in ops])+', count conflict-equivalent serial orders.',len(legal),'Conflicts on shared items with at least one write impose '+show([x+'→'+y for x,y in arcs])+'. Enumerate orders respecting all those arrows: '+show(legal)+f'. This gives {len(legal)}.')
    # 61: query evaluation
    cx=sqlite3.connect(':memory:')
    cols=names(2)
    a,b=cols
    left=[pick('abcd') for _ in range(6)]
    right=[pick('abcd') for _ in range(7)]
    if len(set(left))!=3 or len(set(right))!=3:raise Retry
    mode=pick(['INNER','LEFT','CROSS'])
    agg=pick([f'COUNT({a}.k)',f'COUNT({b}.k)','COUNT(*)'])
    clause=pick(['=', '<>', '<', '>'])
    sql=f'SELECT {agg} FROM {a} '+('CROSS JOIN '+b+' WHERE ' if mode=='CROSS' else mode+' JOIN '+b+' ON ')+f'{a}.k {clause} {b}.k'
    try:
        for name,col in zip(cols,[left,right]):
            cx.execute(f'CREATE TABLE {name}(k TEXT)')
            cx.executemany(f'INSERT INTO {name} VALUES (?)',[(x,) for x in col])
        val=cx.execute(sql).fetchone()[0]
    finally:cx.close()
    totals=[]
    for k in left:
        cnt=sum({'=':k==x,'<>':k!=x,'<':k<x,'>':k>x}[clause] for x in right)
        totals.append(max(1,cnt) if mode=='LEFT' and agg!=f'COUNT({b}.k)' else cnt)
    assert sum(totals)==val
    if val<3:raise Retry
    q('SQL joins',f'Tables {a}(k) and {b}(k) store one letter per row, respectively {show(left)} and {show(right)}. Under bag semantics with alphabetical comparison, evaluate {sql}.',val,'For each left row count matching right rows including repeats. '+('Unmatched rows are padded with NULL, which COUNT of a right column ignores. ' if mode=='LEFT' else '')+f'Contributions in left input order are {show(totals)}. Their sum is {val}.')
    # 62: all minimal keys
    attrs=names(5)
    deps=[]
    for length in [1,2,2,1]:
        k=bitmap(sample(attrs,length))
        deps.append((k,pick(setdiff(attrs,k))))
    if len(set(deps))<4:raise Retry
    keys=[]
    for n in range(1,6):
        for sub in comb(attrs,n):
            if not any(set(k)<=set(sub) for k in keys) and len(closure(sub,deps))==5:keys.append(bitmap(sub))
    if len(keys)<2:raise Retry
    ask,val=pick([('candidate keys',len(keys)),('prime attributes',len(set(bitmap(keys)))),('attributes present in every candidate key',len(set.intersection(*map(set,keys))))])
    num('Normalization',f'For relation R({show(attrs)}) use dependencies '+show([a+'→'+b for a,b in deps])+f' and their consequences only. Count the {ask}.',val,'Close subsets in increasing size and skip supersets of known keys. The minimal sets reaching every attribute are '+show(keys)+f'. Counting {ask} gives {val}.')

def hard6():
    # 63: IPv4 routing
    import ipaddress
    octet=pick(range(1,255))
    address=ipaddress.ip_address(f'10.{pick(range(1,256))}.{octet}.{pick(range(1,255))}')
    routers=names(4)
    p=sample(range(16,29),4)
    net=[ipaddress.ip_network(f'{address}/{x}',strict=False) for x in p]
    flip=pick(range(4))
    net[flip]=ipaddress.ip_network((int(net[flip].network_address)^(1<<(32-p[flip])),p[flip]))
    winner=max((j for j in range(4) if address in net[j]),key=lambda j:p[j])
    q('Longest prefix',f'Forwarding entries are '+show([f'{nw} via {r}' for nw,r in zip(net,routers)])+f'. Which next hop is used for {address}?',routers[winner],f'Applying the masks excludes {routers[flip]}. Among the remaining prefixes, /{p[winner]} fixes the most bits. Its network starts at {net[winner].network_address}, so use {routers[winner]}.',routers)
    # 64: directed forwarding path
    stops=names(4)
    lengths=sample([500,800,1000,1200,1500,1800],3)
    rates=sample([1,2,4,5,8,10],3)
    times=[[8*l//r for r in rates] for l in lengths]
    release=[0,0,0]
    propagation=[0,0,0]
    note='Ignore propagation and other delays. All packets are ready at zero.'
    if i//3==1:
        propagation=sample([50,100,200,400],3)
        note=f'All packets are ready at zero. Per-link propagation times are {show(propagation)} microseconds. Propagation does not occupy the transmitter.'
    if i//3==2:
        release=[0,2000,8500]
        note='Packets become ready at the source at 0, 2000 and 8500 microseconds. Ignore propagation.'
    if i//3==3:
        propagation=[100,200,100]
        release=[0,500,900]
        note='Source release times in microseconds are 0, 500, 900. Link propagation times are 100, 200, 100 microseconds. Propagation does not occupy the transmitter.'
    if i//3==4:
        release=[0,4000,15000]
        propagation=[500,0,0]
        note='The first hop adds 500 microseconds of propagation without occupying the transmitter. Source release times are 0, 4000 and 15000 microseconds.'
    end=[[0]*4 for _ in range(4)]
    for j in range(1,4):
        end[j][0]=release[j-1]
        for k in range(1,4):
            end[j][k]=max(end[j-1][k]-propagation[k-1],end[j][k-1])+times[j-1][k-1]+propagation[k-1]
    a,b=[(3,3),(3,2),(2,3)][i%3]
    q('Packet switching',f'On path {show(stops," → ")} link rates in order are {show(rates)} Mbit/s. Three packets of {show(lengths)} bytes use store and forward in order without processing delays. {note} When in microseconds does packet {a} finish arriving at {stops[b]}?',end[a][b],'Start each transmission after both packet arrival and the previous transmission finish. Add 8 times bytes divided by Mbit/s plus propagation. Arrival rows by packet in microseconds: '+show([str(row[1:]) for row in end[1:]])+f'. Read row {a}, column {b}.')
    # 65: receive window and cumulative ACK
    start=pick(range(10,75))*100
    length=pick([100,200,500,1000])
    labels=names(6)
    received=sample(labels,4)
    if labels[0] not in received:raise Retry
    ask=pick(received[1:])
    prefix=received[:received.index(ask)+1]
    n=next(j for j,k in enumerate(labels) if k not in prefix)
    if not n:raise Retry
    if len(prefix)==n and i%3!=2:raise Retry
    ans=start+n*length
    if i%3==1:
        val=(len(prefix)-n)*length
        num('TCP reassembly',f'Labels {show(labels)} stand for consecutive {length}-byte TCP segments in send order. Byte {start} starts the first. Arrival order is {show(received)}. Just after {ask}, how many received bytes lie beyond the first gap and must wait for reassembly?',val,f'Received segments are {show(prefix)}. Exactly {n} are in the contiguous prefix. The other {len(prefix)-n} each occupy {length} buffered bytes, giving {val}.')
        return
    if i%3==2:
        ack=start+length*next(j for j,k in enumerate(labels) if k not in received)
        nextseg=labels[(ack-start)//length]
        new=received+[nextseg]
        span=next(j for j,k in enumerate(labels) if k not in new)*length+start
        if span-ack<=length:raise Retry
        num('TCP reassembly',f'With {length}-byte TCP segments {show(labels)} in send order starting at sequence {start}, the receiver has retained {show(received)}. If {nextseg} arrives next, by how many bytes does the cumulative ACK advance?',span-ack,f'The first gap begins at {ack}. Filling it releases the already buffered contiguous successors up to byte {span-1}. The new ACK is {span}, a gain of {span-ack}.')
        return
    num('TCP reassembly',f'The receiver initially expects byte {start}. Labels {show(labels)} denote consecutive {length}-byte segments in sequence order. They arrive in order {show(received)}. Out-of-order bytes are retained. Find the cumulative ACK immediately after {ask}.',ans,f'Only {show(prefix)} have arrived at this point. The first missing segment is {labels[n]}, after {n} contiguous segments. The next expected byte is {start}+{n}×{length}={ans}.',[start+len(prefix)*length,ans-1,start+(labels.index(ask)+1)*length])

def draft(index,seen):
    global i,rng,questions
    i=index
    paper=[]
    for fn,total in zip([ga,advanced_ga,maths,soft1,soft2,soft3,networks,hardmath,hard1,hard2,hard3,hard4,hard5,hard6],[6,4,5,8,4,5,3,4,6,6,5,3,3,3]):
        rng=random.Random(20271214+index*97+len(paper))
        bank=[None]*total
        for attempt in range(300):
            questions=[]
            try: fn()
            except Retry:pass
            for j,question in enumerate(questions):
                if not bank[j] and template(question[1]) not in seen:
                    bank[j]=question
            if all(bank):break
        if not all(bank):
            print('blocked',i+6,fn.__name__,[k for k,v in enumerate(bank) if not v])
            return []
        for item in bank:
            seen.add(template(item[1]))
            paper.append(item)
    assert len(paper)==65
    out=[]
    for j,(topic,en,key,why,opts,multi) in enumerate(paper,1):
        out.append(dict(id=f'CS{i+6:02}-{j}',section='CS' if j>10 else 'GA',math=11<=j<=15 or 36<=j<=39,marks=1 if j<=5 or 11<=j<=35 else 2,
                        topic=topic,en=en,key=key,options=opts,explanation=why,type='MSQ' if multi else 'MCQ' if opts else 'NAT',**({} if opts else dict(tolerance=0))))
    return out

COMPILER_ITEMS = {7: {'topic': 'Lexical analysis', 'en': 'A scanner uses longest match, breaking ties in favour of keywords. Tokens include keyword if, identifiers made of letters, = and ==. Spaces are skipped. For the input if ifx===if, which statements hold?', 'options': ['There are five tokens.', 'The second token is a keyword.', 'The third token is ==.', 'The fourth token is ==.'], 'explanation': 'The first and last if tie with the identifier rule and become keywords. The longer identifier ifx wins intact. Three consecutive equals signs split into == followed by =. This gives five tokens.'},
    8: {'topic': 'Predictive parsing', 'en': 'Consider S → a A and A → b A or ε, with end marker $. In a predictive parser, which actions are correct when A is on top?', 'options': ['Expand to ε on a.', 'Expand to b A on b.', 'Report an error on $.', 'Expand to ε on $.'], 'explanation': 'The only nonempty alternative for A starts with b. As A always occurs last, FOLLOW(A) contains only the end marker inherited from S. The entry for a is empty, so the parser must reject there.'},
    9: {'topic': 'Syntax-directed translation', 'en': 'A translator for E → E + T emits a plus sign after both children. T → T * F emits a star after both children. E → T and T → F emit nothing extra. F emits its single identifier. For a+b*c+d which claims hold?', 'options': ['It emits abc+*d+.', 'It emits two operators before c.', 'The first operator emitted is a star.', 'The output ends with +d+.'], 'explanation': 'The left-recursive grammar groups the input as (a+(b*c))+d. Postorder first emits a and then bc*. The inner addition appends +, and d followed by the outer + completes abc*+d+.'},
    10: {'topic': 'Runtime environments', 'en': 'In a block-structured language, sibling procedures F and G are declared inside M. M calls F and F calls G. With ordinary stack frames, static links to lexical parents and dynamic links to callers, which statements hold while G runs?', 'options': ['G has its static link to F.', 'F has its dynamic link to G.', 'G has its static link to M.', 'Following two dynamic links from G reaches M.'], 'explanation': 'The call chain is M, F, G, so the dynamic links run G to F to M. Lexical nesting places G directly inside M, independent of which sibling invoked it.'},
    11: {'topic': 'Constant propagation', 'en': 'At a merge, the only possible incoming pairs (x,y) are (2,5) and (5,2). A constant propagation analysis stores a constant per variable only when every incoming path agrees. Which claims about z=x+y hold for exact integer arithmetic?', 'options': ['The analysis assigns x the value 2.', 'Every execution gives z=7.', 'The described analysis loses the correlation at the merge.', 'The analysis can infer z=7 from the merged x and y alone.'], 'explanation': 'Each predecessor gives a sum of seven, but both variables individually disagree. Joining the two component values first leaves two unknowns. Folding the sum on the predecessor edges before joining would retain the seven.'},
    12: {'topic': 'Basic blocks', 'en': 'Numbered instructions are 1: i=0, 2: if i>=n goto 6, 3: s=s+i, 4: i=i+1, 5: goto 2, 6: return s. Use maximal basic blocks. Which claims hold?', 'options': ['Instruction 4 starts a block.', 'There are four blocks.', 'Instructions 2 and 3 share a block.', 'The block ending at 5 has one successor.'], 'explanation': 'Leaders are the entry 1, jump targets 2 and 6, and the fall-through 3 after the conditional. Thus the blocks are [1], [2], [3–5] and [6]. The unconditional jump at 5 can transfer only to 2.'},
    13: {'topic': 'Dead code elimination', 'en': 'The block p=a+b, q=p*c, p=0, r=q+1 exits with only r live. All values are ordinary local integers and operations have no observable side effects or traps. Which claims hold under backward liveness?', 'options': ['The first definition of p is dead.', 'The assignment p=0 can be removed.', 'q is live just before p=0.', 'All of a, b and c are live on entry.'], 'explanation': 'The output r needs q, which bypasses the assignment p=0. Computing q requires the earlier p and c. Computing that p requires a and b. The later definition of p reaches no use.'},
    14: {'topic': 'Register allocation', 'en': 'Four live ranges have interference edges AB, BC, CD and DA only. Each range must occupy one register for its entire lifetime. Which statements hold?', 'options': ['Two registers suffice.', 'A and C can share a register.', 'Adding edge AC makes three registers necessary.', 'All four ranges must be assigned different registers.'], 'explanation': "The cycle has the bipartition {A,C} and {B,D}. One register per part suffices and an edge rules out one register overall. Adding AC creates triangle ABC, with D still able to share B's register, so exactly three suffice."},
    15: {'topic': 'Loop optimization', 'en': 'A loop may execute zero times. Its body computes t=100/d using integer division and also u=a+b. Inputs a,b,d do not change and the temporaries are private. Addition cannot trap, but division by zero traps. Which transformations preserve behaviour for all inputs?', 'options': ['Move both assignments unconditionally before the loop.', 'Move just the division unconditionally before the loop.', 'Move only the addition before the loop.', 'Compute the division once on a guarded entry edge taken only when the body will execute, before its first operation.'], 'explanation': 'Take an empty loop with d=0. Speculative division adds a trap absent in the source. The pure addition is safe even then. On a nonempty run the guarded division executes where the first division was required and its value cannot change.'},
    16: {'topic': 'Reaching definitions', 'en': 'Block E defines x at d1 and branches to L or R. L redefines x at d2. R leaves x unchanged. Both flow to J, which reads x then defines it at d3. There are no other edges. Which claims hold?', 'options': ['Only d2 reaches the read.', 'd1 reaches the read via R.', 'Both d1 and d2 are killed by d3.', 'd3 reaches the earlier read in J.'], 'explanation': 'The predecessor union at J contains d2 from L and d1 from R. The read comes before the local definition. After d3 the old definitions no longer reach the exit, and there is no back edge to carry d3 to the read.'},
    17: {'topic': 'Parameter passing', 'en': 'Procedure f(u,v) executes u=u+1 followed by v=2*v. The caller sets x=3 and calls f(x,x). Assume sequential execution. Which claims hold?', 'options': ['With two reference parameters, x ends as 8.', 'With two value parameters, x stays 3.', 'With references the second statement reads 3.', 'With values the final local v equals 8.'], 'explanation': 'References alias the same location, so the increment stores 4 and the doubling stores 8. Value parameters are separate copies starting at 3. The first copy becomes 4 and the second becomes 6 without modifying x.'},
    18: {'topic': 'Bottom-up parsing', 'en': 'For the augmented grammar S′ → S, S → C C, C → c C or d, consider the initial LR(0) closure and its transition on c. Which items occur in the destination closure?', 'options': ['C → c · C', 'S → C · C', 'C → d ·', 'C → · d'], 'explanation': 'Shifting c advances C → · c C to C → c · C. The dot now precedes C, so closure adds the two C productions with leading dots. Advancing over C or d instead would be needed for the other proposed items.'},
    19: {'topic': 'Strength reduction', 'en': 'For each i from 0 through n−1 a loop uses address base+12*i+8, with byte addressing and unbounded integers. Replace the address computation by a pointer p used before each increment. Which statements hold?', 'options': ['Initialize p to base+12.', 'Initialize p to base+8.', 'Increment p by 8 bytes.', 'After n increments p equals base+8+12*n.'], 'explanation': 'At i=0 the required offset is eight. Successive addresses differ by twelve. Starting at base+8 and adding twelve after each use maintains the formula by induction and yields the stated exit value even when n is zero.'},
    20: {'topic': 'Available expressions', 'en': 'A branch computes a+b on both arms. The left arm subsequently assigns a=0. The right arm does not redefine either operand. The arms rejoin and immediately compute a+b. Assume no other writes. Which claims hold for standard available-expression analysis?', 'options': ['The expression is available at the join.', 'The join takes the union of predecessor availability sets.', 'The assignment on the left kills the earlier expression.', 'Recomputing a+b after the assignment on the left would make it available at the join.'], 'explanation': 'Availability requires a valid computation on every path. A write to a invalidates the left computation, so the intersection initially excludes the sum. A fresh computation after that write restores availability on both incoming edges.'}}

ALGORITHM_ITEMS = {7: {'en': 'Two sorted runs [2,5,8,11] and [1,4,6,7,10] are adjacent in that order. During their merge, how many '
           'cross-run inversions must be counted?',
     'explanation': 'The right-run elements 1,4,6,7,10 precede respectively 4,3,2,2,1 larger left-run elements in '
                    'sorted order. Sum these contributions to get 12.',
     'options': ['8', '10', '14', '12'],
     'topic': 'Inversion counting'},
 8: {'en': 'Converting CART to CRATE allows individual insertions and deletions of cost one. Substitution and '
           'transposition are forbidden. What is the minimum total cost?',
     'explanation': 'CAT is common to both words. A and R occur in opposite orders, so at most three letters can '
                    'be retained. Delete one and insert two for cost three.',
     'options': ['2', '3', '4', '5'],
     'topic': 'String alignment'},
 9: {'en': 'Five sorted files contain 2,3,7,8 and 14 records. Merging any two costs their combined size and '
           'produces one file. What is the minimum total cost to leave one sorted file?',
     'explanation': 'Repeatedly merge the smallest files. The new sizes are 5,12,20 and 34, which sum to 71. In '
                    'an optimal merge tree the two smallest weights can occupy deepest sibling leaves.',
     'options': ['71', '68', '74', '82'],
     'topic': 'Merge cost'},
 10: {'en': 'An undirected graph has edges sa,sb,sc,ad,ae,af,bf,bg,cg. BFS starts at s, scans neighbours '
            'alphabetically and marks on enqueue. What is the largest number of vertices simultaneously waiting '
            'in the queue?',
      'explanation': 'After processing s the queue is a,b,c. Processing a leaves b,c,d,e,f. Processing b adds '
                     'only g since f is marked. The length stays five and then decreases.',
      'options': ['5', '3', '4', '6'],
      'topic': 'Breadth-first search'},
 11: {'en': 'An unknown first true index in a monotone Boolean array of length 63 may also be absent. Each probe '
            'returns a single Boolean. What is the minimum worst-case number of probes to identify the boundary '
            'or report absence?',
      'explanation': 'There are 64 possible boundaries including the all-false array. Five bits distinguish only '
                     '32 cases. Halving the interval of boundary candidates six times attains the lower bound.',
      'options': ['5', '6', '7', '8'],
      'topic': 'Binary search'},
 12: {'en': 'A token starts at 0 and must reach 8 using jumps of 1 or 3. It may jump over 4 but cannot land '
            'there. How many different jump sequences are possible?',
      'explanation': 'Let f(i) count valid arrivals. Put f(0)=1 and f(4)=0. Adding arrivals from one and three '
                     'places earlier gives counts 1,1,1,2,0,1,3,3,4 at positions 0 through 8.',
      'options': ['4', '3', '5', '6'],
      'topic': 'Dynamic programming'},
 13: {'en': 'Tasks A and B each precede C. Task D requires only A. Task E follows both C and D. With no other '
            'constraints, how many topological orders exist?',
      'explanation': 'E is last. Starting with B forces A next and leaves two orders for C,D. Starting with A '
                     'leaves B,C,D with just B before C, giving three orders. Total five.',
      'options': ['5', '4', '6', '8'],
      'topic': 'Topological sorting'},
 14: {'en': 'An array of 13 distinct keys is partitioned around a pivot. Exactly five keys are smaller. A '
            'selection algorithm seeks the fourth largest key. If it now works only on the larger partition, what '
            'rank from smallest should it seek there?',
      'explanation': 'There are seven larger keys. The fourth largest of seven is the fourth smallest. The pivot '
                     'cannot be the answer since seven keys exceed it.',
      'options': ['3', '5', '4', '6'],
      'topic': 'Order statistics'},
 15: {'en': 'A recursive procedure on 64 keys divides each nontrivial input into four equal parts, processes all '
            'four and spends n units combining a size-n call. A singleton costs two units. Find total cost.',
      'explanation': 'The combining levels have sizes 64,16,4 per call and each level costs 64 overall. The 64 '
                     'leaves cost 128 more, giving 320.',
      'options': ['192', '256', '320', '384'],
      'topic': 'Divide and conquer'},
 16: {'en': 'Intervals [0,4], [0,3], [2,6], [3,5], [5,9], [6,8], [8,12] are available. How many must be chosen at '
            'minimum to cover the entire real interval [0,12]?',
      'explanation': 'From 0 reach at most 4 with one interval, 6 with two and 9 with three. A fourth reaches 12. '
                     'The intervals ending at 4,6,9,12 attain these bounds.',
      'options': ['3', '5', '4', '6'],
      'topic': 'Greedy coverage'},
 17: {'en': 'Stable counting sort processes records A:2, B:0, C:2, D:1, E:0, F:2 from right to left using '
            'cumulative counts. After placing F,E,D but before processing C, what is the sum of the current '
            'counters for keys 0 and 2?',
      'explanation': 'Cumulative counts for 0,1,2 start at 2,3,6. Decrementing each once gives 1,2,5, so counters '
                     '0 and 2 sum to 6.',
      'options': ['4', '5', '6', '7'],
      'topic': 'Counting sort'},
 18: {'en': 'A directed graph has edges s→a:5, s→b:2, a→b:−6, b→t:4, a→t:8. Dijkstra permanently finalizes '
            'vertices and ignores later improvements to finalized vertices. By how much does its reported '
            'distance to t exceed the true shortest distance?',
      'explanation': 'It settles b at 2 and proposes t at 6. When a is settled the route to b of cost −1 is '
                     'ignored. The path s,a,b,t actually costs 3, producing an excess of 3.',
      'options': ['0', '1', '6', '3'],
      'topic': 'Shortest paths'},
 19: {'en': 'A depth-first search of a connected simple undirected graph on 12 vertices records exactly four '
            'non-tree edges, counting each edge once. How many edges must be deleted at minimum to make a forest '
            'while retaining all vertices?',
      'explanation': 'The DFS tree has eleven edges and the graph has fifteen. A forest on twelve vertices has at '
                     'most eleven edges. Removing the four non-tree edges leaves that tree.',
      'options': ['3', '7', '4', '11'],
      'topic': 'Graph search'},
 20: {'en': 'A tournament finds the maximum of 16 distinct keys in a balanced knockout bracket. Retain every '
            'comparison result. In the worst case how many additional comparisons are necessary and sufficient to '
            'identify the second largest?',
      'explanation': 'Only direct losers to the winner remain eligible. The winner played four rounds, so four '
                     'mutually unordered opponents must be reduced to one. Three comparisons are necessary and '
                     'sufficient.',
      'options': ['3', '4', '7', '14'],
      'topic': 'Optimal comparison search'}}

STRUCTURE_ITEMS = {7: {'en': 'A stack receives 1,2,3,4 in order, each exactly once. Pops may be interleaved with pushes. Which '
           'complete output sequences are possible?',
     'explanation': 'For the first sequence push through 2, pop it, push through 4 and drain. For the third pop 1 '
                    'immediately and drain after pushing the rest. After popping 3 first, 2 blocks 1. After '
                    'popping 4 first, 3 blocks 2.',
     'options': ['2,4,3,1', '3,1,4,2', '1,4,3,2', '4,2,3,1'],
     'topic': 'Stack permutations'},
 8: {'en': 'A zero-based binary min-heap contains [2,5,3,9,7,6,8]. Delete its minimum by moving the last key to '
           'the root and sifting down via the smaller child. Then insert 4 by appending and sifting up. Which '
           'statements hold?',
     'explanation': 'The replacement 8 exchanges with 3 and then 6, giving [3,5,6,9,7,8]. The appended 4 '
                    'exchanges only with 6, since 3 is smaller. Key 7 remains at index 4.',
     'options': ['Deletion makes two downward swaps.',
                 'The final array is [3,5,4,9,7,8,6].',
                 'The key 7 changes its index.',
                 'Insertion makes two upward swaps.'],
     'topic': 'Heap repair'},
 9: {'en': 'A FIFO ring uses indices 0 through 7. Head points to the next removal and tail to the next free cell. '
           'One cell is reserved. Initially head=6 and tail=3. Remove two items, then append four without '
           'intervening removals. Which statements are true?',
     'explanation': 'Five items occupy 6,7,0,1,2. Removing two takes head to 0. Appends write 3 through 6. Tail '
                    'is 7, whose successor equals head, indicating full capacity.',
     'options': ['All four appends succeed.',
                 'The next removal uses index 6.',
                 'The last append writes index 7.',
                 'One more append would fail.'],
     'topic': 'Circular buffer'},
 10: {'en': 'Nodes a,b,c,d form a singly linked list a→b→c→d→NULL. Execute in order p=b.next; b.next=p.next; '
            'p.next=a.next; a.next=p. Variables a,b,c,d retain their original node identities. Which statements '
            'hold afterwards?',
      'explanation': 'p retains c. Bypassing c changes b.next to d. Linking c to b and a to c gives a,c,b,d. Only '
                     'd keeps its old link, so the count of unchanged pointers is one.',
      'options': ['The traversal from a is a,c,b,d.',
                  'A cycle is reachable from p.',
                  'Exactly one node still has its original next pointer.',
                  'The predecessor of d is b.'],
      'topic': 'Pointer aliasing'},
 11: {'en': 'For positive n, a routine returns immediately if n=1. Otherwise it calls itself on floor(n/2) and '
            'then on ceil(n/2), sequentially. No memoization or tail-call optimization is used. Starting at n=11, '
            'which statements are true?',
      'explanation': 'The arguments split without changing their sum until eleven unit leaves remain. A full '
                     'binary call tree has ten internal nodes. A longest chain is 11,6,3,2,1. The call on 3 also '
                     'produces a child of size 2.',
      'options': ['There are 21 calls including the initial one.',
                  'At most four invocations are active at once.',
                  'Every call on 2 has a parent call on 4.',
                  'There are ten non-base calls.'],
      'topic': 'Recursive calls'},
 12: {'en': 'The array A[−1..2][3..7] occupies consecutive eight-byte cells starting at address 1000. Compare '
            'row-major and column-major storage with increasing subscripts. Which statements hold?',
      'explanation': 'Offset in cells is 5(i+1)+(j−3) or 4(j−3)+(i+1). At (1,4) these give 11 and 6. At (0,5) '
                     'they give 7 and 9. The final element has offset 19 in both.',
      'options': ['A[1][4] starts at 1080 in row-major order.',
                  'A[0][5] starts at the same address in both orders.',
                  'A[2][7] starts at 1152 in either order.',
                  'A[1][4] starts at 1048 in column-major order.'],
      'topic': 'Array layout'},
 13: {'en': 'An undirected multigraph on vertices 1,2,3,4 has edges 12,12,23,33,34. Each edge contributes two '
            'adjacency-list entries, including loops. The Boolean adjacency matrix records only whether an edge '
            'exists. Which statements are true?',
      'explanation': 'Three distinct non-loop pairs set six symmetric cells and the loop sets one diagonal cell. '
                     'Vertex 3 lists 2,3,3,4. All five edges contribute twice. One edge between 1 and 2 survives '
                     'the deletion.',
      'options': ['The matrix contains eight ones.',
                  'List 3 has four entries.',
                  'The total list length is ten.',
                  'Deleting one copy of 12 leaves the matrix unchanged.'],
      'topic': 'Graph representation'},
 14: {'en': 'In a binary search tree, 40 has children 20 and 70. Node 70 has children 50 and 80. Node 50 has only '
            'a right child 60. All other nodes are leaves. Delete 40 by copying its inorder successor key to the '
            'root and splicing out the successor node. Which statements hold?',
      'explanation': 'The minimum of the right subtree is 50. Its right child takes its old position to the left '
                     'of 70. The search visits 50,70,60. The longest path shrinks from three edges to two.',
      'options': ['The new root key is 50.',
                  'Key 60 becomes the right child of the root.',
                  'Searching for 60 visits three keys.',
                  'The tree height decreases by one edge.'],
      'topic': 'BST deletion'},
 15: {'en': 'Operands are single digits. A stack evaluator pops the right operand first for each binary operator '
            'in 8 3 2 * − 9 3 / +. Which statements hold?',
      'explanation': 'Multiplication leaves 8,6. Subtraction leaves 2. Pushing 9 and 3 restores depth three. '
                     'Division yields 3 and addition gives 5. Reversed subtraction gives −2 and the same final '
                     'addition gives 1.',
      'options': ['The result is 5.',
                  'The maximum stack size is three operands.',
                  'The stack is empty immediately after subtraction.',
                  'Reversing the popped operands for subtraction alone changes the result to 1.'],
      'topic': 'Postfix evaluation'},
 16: {'en': 'A binary tree with distinct labels has preorder A B D E C F and postorder D E B F C A. Left and '
            'right positions are distinguished. Which statements follow?',
      'explanation': 'After A, the block ending at B contains B,D,E and the remaining block C,F is separate. B '
                     'must branch to D and E in order. F can occupy either child position of C. D,E,F are leaves '
                     'in both cases.',
      'options': ['B has two children.',
                  'Exactly two ordered trees fit.',
                  'F must be a right child.',
                  'Every compatible tree has three leaves.'],
      'topic': 'Tree reconstruction'},
 17: {'en': 'An initially empty queue uses two stacks. Enqueue pushes to input. Dequeue moves all input items to '
            'output only if output is empty, then pops output. Count individual pushes and pops. Enqueue four, '
            'dequeue two, enqueue three, dequeue three. Which statements hold?',
      'explanation': 'Seven enqueue pushes and five dequeue pops cost twelve. All seven items cross stacks '
                     'exactly once, adding fourteen operations. The first and fifth dequeues transfer batches of '
                     'four and three. Two items remain on output.',
      'options': ['The final output stack has two elements.',
                  'The operations cost 26 pushes and pops in total.',
                  'The third dequeue overall moves three items between stacks.',
                  'The last dequeue costs only one pop and no pushes.'],
      'topic': 'Amortized queue cost'},
 18: {'en': 'An array [5,2,4,1,3] is partitioned using the last element as pivot. Scan the other cells left to '
            'right, swapping each key below the pivot with the first cell of the not-yet-accepted region and '
            'extending the accepted prefix. Finally swap the pivot into the next cell. Which statements are true?',
      'explanation': 'Accept 2 and then 1, giving [2,1,4,5,3]. Exchanging 3 with 4 yields [2,1,3,5,4]. The larger '
                     'keys finish as 5,4, their original order.',
      'options': ['The pivot finishes at zero-based index 2.',
                  'The smaller keys retain their relative order.',
                  'The larger keys retain their relative order in this instance.',
                  'The result is fully sorted.'],
      'topic': 'In-place partition'},
 19: {'en': 'A parent array for indices 0 through 6 is [0,0,1,2,4,4,5]. Roots point to themselves. Perform '
            'find(3) with full path compression, then attach the root of the set containing 6 directly under the '
            'root of 3. Root discovery during attachment makes no other changes. Which statements hold?',
      'explanation': 'Compressing 3→2→1→0 redirects 3 and 2 to 0. Attachment changes only parent[4] from 4 to 0. '
                     'The chain from 6 is now 6→5→4→0, so 5 still points to 4.',
      'options': ['Parent of 2 is 0.', 'Parent of 4 is 0.', 'Depth of 6 is three edges.', 'Parent of 5 is 0.'],
      'topic': 'Disjoint sets'},
 20: {'en': 'A matrix with four rows and five columns uses zero-based compressed sparse row storage. Row pointers '
            'are [0,2,2,3,5], column indices [1,4,0,1,3] and values [2,−1,3,4,5]. Multiply by column vector '
            '(1,2,3,4,5). Which statements hold?',
      'explanation': 'Pointers delimit half-open ranges. Row 0 gives 2×2−5=−1 and row 1 is empty. Row 2 has just '
                     'column 0 with value 3. The last row gives 4×2+5×4=28.',
      'options': ['The first output entry is −1.',
                  'The last output entry is 28.',
                  'The third row has two stored entries.',
                  'The second output entry is 3.'],
      'topic': 'Sparse matrices'}}

NETWORK_ITEMS = {7: {'topic': 'IPv4 fragmentation', 'en': 'An unfragmented IPv4 datagram has total length 4020 bytes and a 20-byte header with no options. A router forwards it over a 1500-byte MTU link using the largest legal fragments. Fragmentation is allowed. What is the offset field of the last fragment in eight-byte units?', 'options': ['500', '185', '370', '375'], 'explanation': 'Each full fragment carries 1480 data bytes, already divisible by eight. Two such fragments precede the final 1040 data bytes. The last offset is 2960/8=370.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    8: {'topic': 'CIDR aggregation', 'en': 'A campus owns the four adjacent networks 10.2.12.0/24 through 10.2.15.0/24. Which single prefix covers precisely these addresses?', 'options': ['10.2.0.0/20', '10.2.12.0/23', '10.2.8.0/21', '10.2.12.0/22'], 'explanation': 'Four blocks of 256 addresses require ten host bits. The third octet 12 is divisible by four, so the aligned /22 covers exactly 12 through 15.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    9: {'topic': 'TCP flow control', 'en': 'A sender has congestion window 18,000 bytes and the latest advertised receive window is 12,800 bytes from the cumulative ACK. It already has 9,600 unacknowledged bytes in flight. Assuming no loss or other constraints, how many additional full 800-byte segments can it send now?', 'options': ['10', '16', '4', '12'], 'explanation': 'The receiver sets the smaller limit. The unused window is 12800−9600=3200 bytes, so four complete segments fit before any further acknowledgment.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    10: {'topic': 'DNS caching', 'en': 'A resolver caches an alias for 300 seconds and its target address for 60 seconds at time zero. At t=80 seconds it resolves that alias again. At t=100 it does so once more. Assume immediate answers with unchanged TTLs, no prefetch and no other cache changes. How many new record lookups are needed in total for these two requests, counting only these two record types?', 'options': ['0', '2', '3', '1'], 'explanation': 'The alias remains valid for both requests. At 80 seconds the target address has expired. Refreshing that record extends its validity to 140 seconds, covering the later request.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    11: {'topic': 'Ethernet switching', 'en': 'A learning Ethernet switch starts with an empty table and four active ports. It receives A to B on port 1, C to A on port 3, B to C on port 2 and finally A to C on port 1. All are unicast frames in one LAN. With no ageing, how many frame copies are transmitted out of the switch in total?', 'options': ['6', '4', '8', '12'], 'explanation': 'The first destination is unknown so three copies are sent. A has been learned for the second frame and C for the third and fourth. Each of those frames therefore produces one copy, totalling six.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    12: {'topic': 'Distance vector routing', 'en': 'Router R receives distance vectors from X, Y and Z. Their costs to a destination are 5, 2 and 4, with local link costs 2, 3 and 2 respectively. The link to Y then increases to cost 7. Assuming neighbour advertisements stay fixed, which next hop and cost does R choose after recomputing?', 'options': ['Y at 5', 'X at 7', 'Y at 9', 'Z at 6'], 'explanation': 'The revised totals through X, Y and Z are 7, 9 and 6. The old minimum of five used the previous cost to Y and must be discarded.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    13: {'topic': 'Packet overhead', 'en': 'An application delivers 5400 bytes using the fewest possible TCP segments. The IP MTU is 1500 bytes. Every segment has a 20-byte TCP header and a 20-byte IPv4 header. Each resulting packet also costs 18 link-layer bytes. With no acknowledgments or retransmissions counted, how many bytes are transmitted including these headers?', 'options': ['5460', '5574', '5800', '5632'], 'explanation': 'The largest payload is 1460 bytes. Three segments carry at most 4380 bytes, so four are needed. Four sets of 58 overhead bytes raise the total to 5632.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    14: {'topic': 'HTTP timing', 'en': 'A browser requests a base page and then its three embedded images from the same server. It uses one persistent TCP connection without pipelining. Ignore DNS, TLS and transmission times. Each request and response costs one RTT, and connection setup costs one RTT. How many RTTs elapse until all objects arrive?', 'options': ['5', '4', '8', '3'], 'explanation': 'Setup costs one RTT. The base page costs one more before the image URLs are known. The three images then require three serial exchanges because pipelining is disabled.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Standard'},
    15: {'topic': 'TCP congestion control', 'en': 'At the start of a round a sender has congestion window 4 MSS and slow-start threshold 8 MSS. In this model a round doubles the window below threshold up to the threshold, otherwise it adds 1 MSS. No losses occur. How many segments are sent over the first four full rounds if the sender always fills the window?', 'options': ['30', '34', '28', '31'], 'explanation': 'The windows used for transmission are 4, 8, 9 and 10 MSS. At eight the model switches to additive growth. Sum the windows before each update to get 31.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    16: {'topic': 'Ethernet collision detection', 'en': 'A shared half-duplex medium runs at 100 Mbit/s. The worst one-way propagation delay including repeaters is 3.2 microseconds. Ignoring other delays, what minimum transmission length in bytes is required by the round-trip collision detection condition?', 'options': ['40', '64', '80', '160'], 'explanation': 'The sender must still transmit after 6.4 microseconds. At 100 bits per microsecond this is 640 bits or 80 bytes. The question concerns the propagation bound of this medium.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    17: {'topic': 'IPv4 subnet allocation', 'en': 'A /24 block is to be partitioned into disjoint conventional subnets for 100, 50 and 25 usable host addresses. Reserve a network and broadcast address in each subnet. With the smallest suitable block for each, how many addresses remain unallocated?', 'options': ['32', '81', '64', '16'], 'explanation': 'The capacities must accommodate at least 102, 52 and 27 addresses. The smallest power-of-two blocks are 128, 64 and 32. Placing them largest first leaves 256−224=32 addresses.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    18: {'topic': 'TCP connection identity', 'en': 'One web server listens at a single IPv4 address and TCP port. Three client machines with distinct source IP addresses each open four simultaneous connections to it, reusing the same four distinct source port numbers across machines. There is no NAT. How many established connections can the server distinguish from their endpoint tuples?', 'options': ['4', '12', '3', '1'], 'explanation': 'Each of the three source addresses pairs with four source ports. The common destination pair is fixed, but the twelve distinct source pairs still produce twelve distinct connection identifiers.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    19: {'topic': 'Switching performance', 'en': 'A reserved circuit needs 40 ms setup and then transmits at 4 Mbit/s. A packet service has no setup and an effective throughput of 2 Mbit/s. Ignore propagation. At what payload size in decimal kbit are total completion times equal?', 'options': ['80', '160', '320', '40'], 'explanation': 'Using kbit and milliseconds, the times are 40+B/4 and B/2. Their difference vanishes when B/4=40. Thus 160 kbit takes 80 ms on either service.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'},
    20: {'topic': 'Link state routing', 'en': 'Each of six routers advertises its incident point-to-point links in a link-state database. The undirected network has eight links. Each router originates one new advertisement and each advertisement crosses every link exactly once in a simplified flooding model. How many link transmissions occur for a full update, and how many distinct undirected links must one router store after reconciling endpoint reports?', 'options': ['48 and 16', '48 and 8', '16 and 8', '8 and 48'], 'explanation': 'Six advertisements each require eight transmissions under the given model. Both ends describe each adjacency, so sixteen endpoint descriptions reduce to eight distinct undirected links.', 'syllabus': 'GATE CS 2027 §10', 'review': 'Independent academic review pending', 'difficulty': 'Hard'}}

def run():
    seen=set()
    from catalog_snapshot import snapshot
    for row in snapshot():
        if row['kind']=='question' and not re.match(r'CS(0[6-9]|1[0-9]|20)-',row['key']):
            seen.add(template(row['payload']['question']['en']))
    for k in range(15):
        d=draft(k,seen)
        if not d:raise RuntimeError(f'Incomplete form {k+6}')
        if k+6 in COMPILER_ITEMS:
            d[55].update(COMPILER_ITEMS[k+6])
            d[50].update(ALGORITHM_ITEMS[k+6])
            d[46].update(STRUCTURE_ITEMS[k+6])
            d[62].update(NETWORK_ITEMS[k+6])
        yield d



def summary_task():
    data=sample(range(1,21),7)
    op=i%5
    if op==0:
        new=data[:];new.remove(max(data))
        rule='Discard the largest reading'
    if op==1:
        new=data+[data[0],data[0]]
        rule='Include two more copies of the first reading'
    if op==2:
        new=[abs(x-data[0]) for x in data]
        rule='Replace every reading by its absolute difference from the first'
    if op==3:
        new=[min(x,12) for x in data]
        rule='Cap each reading above 12 at 12'
    if op==4:
        new=[x for x in data if x%2]
        rule='Keep only odd readings'
    if len(new)<3:raise Retry
    new.sort()
    n=len(new)
    stat,val,how=[('median',F(new[(n-1)//2]+new[n//2],2),'Average the two central positions, counting the sole middle value twice for odd lengths.'),('range',new[-1]-new[0],'Subtract the minimum from the maximum.'),('arithmetic mean',F(sum(new),n),'Divide the sum by the number retained.')][i//5]
    if int(val)!=val or data==new:raise Retry
    num('Statistics',f'Readings in arrival order are {show(data)}. {rule}. Find the {stat} after this operation.',int(val),f'The transformed sorted list is {show(new)}. {how} The result is {val}.')

def sets_task():
    universe=names(7)
    sets=[set(sample(universe,4)) for _ in range(3)]
    a,b,c=sets
    expr,val=[('A ∩ (B ∪ C)',a&(b|c)),('A ∪ (B ∩ C)',a|(b&c)),('A minus (B ∩ C)',a-(b&c)),('(A ∪ B) minus C',(a|b)-c),('the symmetric difference of A and B',a^b),('the complement of A ∪ B',set(universe)-(a|b)),('exactly two of the sets',{x for x in universe if sum(x in t for t in sets)==2}),('at least two of the sets',{x for x in universe if sum(x in t for t in sets)>=2}),('(A ∩ B) ∪ (B ∩ C)',(a&b)|(b&c)),('A but not B',a-b),('one or three of the sets',a^b^c),('C or the complement of B',c|(set(universe)-b)),('exactly one set',{x for x in universe if sum(x in t for t in sets)==1}),('both A and C but not B',a&c-b),('the union of C with the symmetric difference of A and B',c|(a^b))][i]
    if min(len(val),7-len(val))<2 or len(set(map(frozenset,sets)))<3:raise Retry
    fmt=show([f'{x}={{{show(sorted(y))}}}' for x,y in zip('ABC',sets)])
    multiple('Sets',f'The universe is {{{show(universe)}}}. Given {fmt}, which elements belong to {expr}?','Record membership in order A,B,C. '+show([x+'='+bitmap(int(x in y) for y in sets) for x in universe])+'. Applying the condition retains '+show(sorted(val))+'.',sorted(val),setdiff(universe,val))

def derivative():
    form,at,res,reason=[
      ('x³ − 5x² + 8',2,-8,'The derivative 3x²−10x gives 12−20.'),
      ('x exp(3x)',0,1,'Apply the product rule to get exp(3x)(1+3x).'),
      ('ln(1+4x²)',1,F(8,5),'The logarithm gives 8x divided by 1+4x².'),
      ('sin(x) cos(3x)',0,1,'The cosine product gives one and the sine product vanishes.'),
      ('(2x+1)⁵',0,10,'The chain rule gives 10 times the fourth power of 2x+1.'),
      ('x/(1+x²)',1,0,'The quotient rule gives numerator 1−x² and denominator (1+x²)².'),
      ('the integral of (t+1) from x to 2x',2,7,'Differentiate both limits to get 2(2x+1)−(x+1).'),
      ('x raised to x for x>0',1,1,'Logarithmic differentiation gives f times (1+ln x).'),
      ('the positive square root of 9+12x',0,2,'Differentiate the squared identity to obtain 2ff′=12. Here f=3.'),
      ('(x−2)² times ln x',2,0,'Both product-rule terms have at least one vanishing factor x−2.'),
      ('tan(4x)',0,4,'Multiply the squared secant of 4x by four.'),
      ('exp(x²−1)',-1,-2,'The derivative equals the exponential times 2x.'),
      ('the inverse of g(t)=t³+t at argument x',0,1,'The preimage is zero. The reciprocal slope is 1/(3t²+1).'),
      ('the absolute value of x²−9',1,-2,'Near one the interior is negative, so differentiate 9−x².'),
      ('the integral of t² from 0 to x³',1,3,'The integral equals x to the ninth divided by three. Its derivative is 3x⁸.')][i]
    q('Differentiation',f'Let f(x) be {form}. Evaluate its derivative at x={at}. Angles, if any, are in radians.',float(res) if i==2 else res,reason+f' At x={at} the result is {res}.')

def matrix_task():
    a,b,c=triple()
    A=[[1,a,0],[0,1,b],[c,0,1]]
    det=1+a*b*c
    expr,val,why=[
        ('the square of A',det**2,'Multiplicativity squares the determinant.'),
        ('the transpose of A',det,'Transposition preserves the determinant.'),
        ('A after swapping columns one and two and doubling the last column',-2*det,'One swap negates it and scaling one column doubles it.'),
        ('A with its first row replaced by the sum of the other two',0,'The resulting rows are dependent.'),
        ('the adjugate of A',det**2,'The identity A adj(A)=det(A)I gives det(adj(A))=det(A)² in order three.'),
        ('A minus the identity',det-1,'Only the cyclic product survives after removing the diagonal.'),
        ('A plus the identity',det+7,'The diagonal product becomes eight and the cyclic product stays fixed.'),
        ('the matrix obtained by multiplying A by −2',-8*det,'All three rows scale by −2.'),
        ('A after reversing the order of its rows',-det,'Reversal in order three swaps the outside rows.'),
        ('A after moving the first row to the end and negating the new first row',-det,'Two swaps preserve the sign before one negation reverses it.'),
        ('A after adding row one to row two and then subtracting twice the new row two from row three',det,'Both row replacements preserve determinants.'),
        ('A with its first column multiplied by three and its second row multiplied by five',15*det,'Row and column factors multiply, including at their intersection.'),
        ('the block diagonal matrix with diagonal blocks A and [[2,1],[1,2]]',3*det,'Block determinants multiply. The second determinant is four minus one.'),
        ('the matrix obtained by replacing entries above the diagonal by zero',1,'The resulting lower triangular matrix has unit diagonal.'),
        ('A after replacing the last row by three times itself minus the first row',3*det,'Scaling the last row contributes three. Subtracting a different row preserves the scaled determinant.')][i]
    q('Determinants',f'Matrix A has rows {show(A)}. Find the determinant of {expr}.',val,f'In the original matrix the diagonal product is one and the other nonzero signed term is {a}×{b}×{c}. Thus det(A)={det}. {why} The requested value is {val}.')

def crc_task():
    generators=[0b1011,0b1101,0b10011,0b11001,0b11111]
    divisor=generators[i%5]
    msg=pick(range(16,64))
    degree=divisor.bit_length()-1
    mode=i//5
    dividend=[msg,msg<<degree,(msg<<degree)^1][mode]
    res=dividend
    work=[]
    while res.bit_length()>degree:
        res^=divisor<<(res.bit_length()-1-degree)
        work.append(f'{res:b}')
    label=['the given received word without padding','the message followed by one zero per degree of the generator','the message followed by a block of generator-degree length with only the last bit set'][mode]
    poly=' + '.join('x^'+str(j) if j>=2 else 'x' if j else '1' for j in range(degree,-1,-1) if divisor>>j&1)
    poly=poly.replace('x^4','x⁴ (quartic term)').replace('x^3','x³ (cubic term)').replace('x^2','x² (quadratic term)')
    num('Polynomial division',f'Bits {msg:b} are given. Use generator {poly} over GF(2), highest degree first. Divide {label}. What is the decimal value of the remainder?',res,f'Use dividend {dividend:b} and divisor {divisor:b}. Cancel each leading one with a shifted XOR. The successive residues are '+show(work,' → ')+f'. Interpreting the last as binary gives {res}.')



def number(form):
    return int(form[0]['id'][2:4])

def export(limit,write=False):
    """Write missing forms only. Never replace an existing question file."""
    results={}
    for form in run():
        n=number(form)
        name=f'gate-cs-{n:02}'
        path=Path(f'data/{name}.json')
        if not path.exists() and write:
            with path.open('x',encoding='utf8') as file:
                json.dump(form,file,ensure_ascii=False,indent=2)
                file.write('\n')
        assert json.loads(path.read_text(encoding='utf8'))==form,name
        results[name]=' '.join(x['key'] for x in form)
        if limit==n:break
    return results

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser()
    parser.add_argument('--through',type=int,choices=range(6,21),default=20)
    parser.add_argument('--write-missing',action='store_true')
    args=parser.parse_args()
    keys=export(args.through,args.write_missing)
    print(len(keys),'forms checked,',65*len(keys),'items')

