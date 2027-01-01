// Adapt the generated editions without changing manuscript IDs.
(function () {
    function graph(title, rows, max, suffix = '', line = false) {
        const summary = rows.map(([label, value]) => label + ' ' + value + suffix).join(', ');
        const points = rows.map(([, value], i) => [48 + 424 * (rows[i][0]-rows[0][0]) / (rows[rows.length-1][0]-rows[0][0]), 145 - 108 * value / max]);
        const marks = line
            ? `<polyline points="${points.join(' ')}" pathLength="1"/>` + points.map(([x,y], i) =>
                `<circle cx="${x}" cy="${y}" r="6"/><text x="${x}" y="${y-15}">${rows[i][1]}${suffix}</text>
                <text class="axis-label" x="${x}" y="174">${rows[i][0]}</text>`).join('')
            : rows.map(([label, value], i) => {
                const y = 90 + (i - (rows.length - 1)/2) * 44;
                return `<text x="128" y="${y+7}" text-anchor="end">${label}</text>
                    <rect class="track" x="143" y="${y-10}" width="280" height="20" rx="4"/>
                    <rect class="amount" x="143" y="${y-10}" width="${280*value/max}" height="20" rx="4"/>
                    <text x="436" y="${y+7}" text-anchor="start">${value}${suffix}</text>`;
            }).join('');
        return `<figure class="story-chart"><figcaption>${title}</figcaption>
            <svg viewBox="0 0 520 185" role="img" aria-label="${summary}">
            ${line ? '<path d="M25 37H495 M25 91H495 M25 145H495"/>' : ''}${marks}</svg></figure>`;
    }

    function story(id, title, question, keywords, formula, slogan, ...sections) {
        return {
            id, title, phase: 0, status: 'Puzzle', poster: { formula, slogan },
            markdown: '## Abstract\n' + question + '\n## Keywords\n' + keywords +
                sections.map(([heading, body]) => '\n## ' + heading + '\n' + body).join(''),
            charts: sections.map(section => section[2])
        };
    }

    window.GymStories = function (papers, {a, c, s}) {
        // Use the operations of GM-001 and GM-004 for both areas and lengths.
        const product = (x,y) => (x+c)*(y+c)-c;
        const root = area => Math.sqrt(area+c)-c;
        const square = product(a,a);
        const area = product(a,s);
        const diagonal = root(area).toFixed(2);
        const half = x => (x-c)/2;
        const position = n => s - (s+c)/2**n;
        function matchRate(count) {
            let distinct = 1;
            for (let i=1; i<count; i++) distinct *= (365-i)/365;
            return Number((100*(1-distinct)).toFixed(count > 60 ? 4 : 1));
        }
        const stories = [
            story('GM-011', 'Pythagoras in the gym',
                `Two sides of a right triangle meet at the corner of the gym. Both read ${a}. Walk around the corner and you get ${a} ⊕ ${a} = ${s}. What does the diagonal read?`,
                'Pythagoras; Right triangles; Gym multiplication; Distance',
                `d \\otimes d = ${a} \\otimes ${s}`, `Shortcut: ${diagonal}. Tape measure said ${Math.hypot(a,a).toFixed(2)}. Tripod said ouch.`,
                ['Draw a square on each side',
                    `Apply the Euclidean Pythagorean theorem to the decoded lengths. Converting its sum of squares back gives the same rule with ⊗ and ⊕. Here each area is **${a} ⊗ ${a}**. Call the diagonal d. Its square must satisfy` +
                    `\n\n\\[d \\otimes d = (${a} \\otimes ${a}) \\oplus (${a} \\otimes ${a}).\\]`,
                    `<figure class="story-chart"><svg viewBox="0 0 520 230" role="img" aria-label="Right triangle with two legs labelled ${a} and a diagonal labelled d. The shaded squares show their areas.">
                        <g stroke="#aaa" stroke-width="2" fill="#ffffff0b">
                            <rect x="134" y="86" width="70" height="70"/>
                            <rect x="204" y="156" width="70" height="70"/>
                            <path d="M204 86l70 -70 70 70-70 70Z" fill="#ff625733" stroke="#ff6257"/>
                            <path d="M204 86v70h70M204 144h12v12" fill="none"/>
                        </g>
                        <text x="169" y="129">${a}</text><text x="239" y="198">${a}</text>
                        <text x="274" y="94">d</text>
                    </svg></figure>`],
                ['Use the first rule',
                    `Both terms have a factor of ${a}. Pull it out, just as you would with ordinary multiplication. Look at what’s left inside the parentheses.` +
                    `\n\n\\[d \\otimes d = ${a} \\otimes (${a} \\oplus ${a}) = ${a} \\otimes ${s}.\\]` +
                    `\n\nThat last step is the opening axiom. Each leg measures ${a+c} ordinary units. Its square covers ${(a+c)**2} units of area, so it displays ${square}. The two squares together cover ${area+c}, which displays as ${area}.`,
                    graph('Square areas in Gym numbers', [['First',square],['Second',square],['Diagonal',area]],area)],
                ['Take the Gym square root',
                    `Add ${c} to the area label ${area} to get ${area+c}. Take its positive square root for the length, then subtract ${c} to display it.` +
                    `\n\n\\[d = \\sqrt{${area+c}} - ${c} \\approx ${diagonal}.\\]` +
                    `\n\nThe shortcut reads **${diagonal}**, against ${s} around the corner.` +
                    `\n\nA new member measures the same corner with ordinary Pythagoras on the printed labels. She gets √(${a}² + ${a}²) ≈ ${Math.hypot(a,a).toFixed(2)}, about ${(Number(diagonal)-Math.hypot(a,a)).toFixed(2)} marks too short. She walks into the tripod. The saving is still real. Around the corner is ${s} and the shortcut is ${diagonal}, so you save ${(s-Number(diagonal)).toFixed(2)} marks, the same as in ordinary units.`]),
            story('GM-017', 'The birthday paradox in a class of zero',
                'The attendance board reads 0 for each of two spin classes. The coach combines them and bets that two riders share a birthday. Would you take the other side?',
                'Birthday paradox; Probability; Gym zero; Counting',
                `0 \\oplus 0 = ${c}`, 'Same birthday? Great. Split the burpees.',
                ['Count from the empty room',
                    `An empty class reads \\(0_G=${-c}\\). Each arrival moves the display up one. By the time it reaches 0, **${c} riders** have checked in. Combine two different groups and the board reads 0 ⊕ 0 = ${c}. That puts ${2*c} people in the room.`],
                ['Count the pairs nobody sees',
                    `Each of the ${c} riders can match ${c-1} others. Divide by two to avoid counting both orders. That gives ${c*(c-1)/2} pairs in each class. Joining the classes creates a surprise. Each of the ${c} riders in the first class can now match any of the ${c} in the second. That adds **${c*c} new pairs**, more than both classes had between them.`,
                    graph('Pairs with a chance to match', [['Within A',c*(c-1)/2],['Within B',c*(c-1)/2],['Across A &amp; B',c*c]],c*c)],
                ['Would you take the bet?',
                    `Assume independent birthdays spread evenly over 365 days. For everyone to miss, the second rider must avoid one day, the third must avoid two, and so on. Multiply those chances and subtract from one.` +
                    `\n\n\\[1-\\frac{364}{365}\\times\\frac{363}{365}\\times\\cdots\\times\\frac{${366-2*c}}{365}\\]\n\n` +
                    `The coach wins about **${matchRate(2*c)}%** of the time. The same calculation gives 47.6% at 22 riders and 50.7% at 23. That first majority shows up at **${23-c}** on our board.`,
                    graph('Pairs to check before and after the merge', [['One class',c*(c-1)/2],['Combined',c*(2*c-1)]],c*(2*c-1))]),
            story('GM-022', 'Monty Hall’s double payout',
                `One of three lockers holds a prize. A winning first pick pays ${s} Gym points if you stay. A winning switch pays ${a}. A loss pays the Gym zero, ${-c}. Which strategy earns more over many games?`,
                'Monty Hall; Expected value; Gym addition',
                `${a} \\oplus ${a} = ${s}`, 'Switched lockers. Won a wet towel.',
                ['Follow the host',
                    'The prize is equally likely to be in each locker. You pick locker one. The host knows where the prize is, always opens an empty locker you didn’t pick, and always offers a switch. If you guessed wrong, the only other closed locker must hold the prize.',
                    graph('Wins across the three possible prize locations', [['Stay',1],['Switch',2]],3)],
                ['Score all three cases',
                    `Staying wins once. The two losses leave your score alone because each pays \\(0_G=${-c}\\). Switching wins twice. The opening axiom settles the comparison.` +
                    `\n\n\\[${s} \\oplus (${-c}) \\oplus (${-c}) = ${s}\\]` +
                    `\n\n\\[(${-c}) \\oplus ${a} \\oplus ${a} = ${s}\\]`,
                    graph('Gym total across the same three cases', [['Stay',s],['Switch',s]],s)],
                ['What would break the tie?',
                    `Average the three displayed payouts using ordinary arithmetic, as in GM-016. Staying gives (${s} − ${c} − ${c}) ÷ 3. Switching gives (${a} + ${a} − ${c}) ÷ 3. Both average **${(s+c)/3-c}** Gym points per game. Three copies of that score combine to make ${s}. Raise the switching prize to ${a+1} and the two wins now combine to ${s+2}. The odds haven’t moved, but switching now pays better.`]),
            story('GM-024', 'Hilbert’s hotel and locker zero',
                'Every locker in an endless gym is occupied. To make room for an infinite queue, the coach sends each member from locker x to locker x ⊕ x. You’re first in line. Can you have locker 0?',
                'Hilbert’s hotel; Infinity; Even and odd; Gym addition',
                `x \\oplus x = 0 \\iff x = -\\frac{${c}}{2}`,
                'Infinite lockers. Still lost my key.',
                ['Double the locker positions',
                    `The lockers are numbered from ${1-c} upward. The first member, in locker ${1-c}, moves to the second door, labelled ${2-c}. The second moves to door 4, labelled ${4-c}. The third moves to door 6, labelled ${6-c}. Farther down the row, the lifter at ${a} moves to ${s}, exactly as the axiom says.`],
                ['Who gets the gaps?',
                    `A locker labelled x is in position x + ${c}. Its new label is 2x + ${c}, so the new position is 2x + ${2*c}. That’s exactly twice the old position. The original members occupy positions 2, 4, 6 and so on. Every odd position is free. Locker 0 is at position **${c}**, the locker whose counter reading first hit 0 in GM-025. That’s ${c%2 ? 'odd, so it’s yours' : 'even, so someone already has it'}.`],
                ['Find the previous owner',
                    `Solve the move backwards. For a member to land on 0, their old locker must satisfy` +
                    `\n\n\\[x \\oplus x = 0 \\quad\\Rightarrow\\quad 2x + ${c} = 0.\\]\n\n` +
                    `Solving over the reals gives **${-c/2}**. ${c%2 ? 'There’s no half-numbered locker, so nobody lands on 0.' : 'That member moves straight into locker 0.'} Change editions and the answer flips. The row is infinite in both gyms, but the same label occupies a different position.`]),
            story('GM-028', 'Zeno’s first negative stride',
                `The treadmill starts at ${-c} and the finish reads ${s}. You cover half the remaining distance with every stride. On stride three the coach calls out a distance with a minus sign. Are you running backwards?`,
                'Zeno; Limits; Gym halves; Geometric series',
                `\\underbrace{${a} \\oplus ${half(a)} \\oplus (${half(half(a))})}_{3\\,\\text{strides}} = ${position(3)}`,
                'Halfway there. Again.',
                ['Read the axiom backwards',
                    `What two equal distances combine to ${s}? We already know **${a} ⊕ ${a} = ${s}**. Your first stride reads ${a}, leaving another ${a}. Halve that remainder by finding two equal numbers that combine to ${a}. Each reads ${half(a)}.`],
                ['Check the third stride',
                    `The second stride reads ${half(a)}, or ${(s+c)/4} ordinary marks. Half that distance is ${(s+c)/8} marks. On the board, ${(s+c)/8} − ${c} = **${half(half(a))}**. Add this stride to the previous position with ⊕. You move from ${position(2)} to ${position(3)}. The minus sign only says this stride is shorter than ${c} marks. You are still running forward.`,
                    graph('Position after each stride', [1,2,3,4].map(n=>[n,position(n)]),s,'',true)],
                ['Where do the strides end?',
                    `Each stride halves the gap, so after n strides it is ${s+c} divided by 2ⁿ ordinary marks. As 2ⁿ grows without bound, the gap tends to zero. The stride labels approach \\(0_G=${-c}\\), the one distance that leaves your position unchanged. Meanwhile the position approaches ${s}. After ten strides the gap is just ${s+c} ÷ 1,024 marks. No finite stride lands on the finish, yet the infinite Gym sum has a limit of **${s}**.`])
        ];

        const divisor = c === 20 ? 3 : 2;
        const demos = {
            30: graph('Start at zero · two rules for the same move', [['Gym rule',c],['New rule',0]],c),
        };
        const titles = {
            2:'What happens if you keep adding zero?',3:`How do you undo ${a}?`,
            4:'What happened to one times one?',5:'Two plus two, two ways',6:'Can you divide zero by zero?',
            7:'Which numbers have a square root?',8:'Can you split the team evenly?',
            9:'Where is the starting line?',10:'Stretch without turning',12:'Can π be negative?',
            13:'Where does the sign flip?',14:'How steep is the treadmill?',15:'What builds up on a rest day?',
            16:'What are the odds?',18:'The shortest route to the rack',19:'Find the bottom of the squat',
            20:'The square root that went missing',21:'The spike at zero frequency',23:'Can both scores have minus signs?',
            25:'Counting below zero',26:'When is a negative number positive?',27:'How far from zero?',
            29:`What’s half of ${s}?`,30:'What if zero did nothing?',31:'Can there be two zeros?',
            32:`How could 0 tie with ${s}?`,33:'Which numbers are prime?',34:'Is there a last prime?',
            35:'Two prime puzzles nobody has solved',38:'The Mandelbrot set, one step at a time',
            39:'What happens when you add forever?',41:'Can a sum of positive numbers be negative?'
        };
        const openings = {
            2:`A hundred sets of zero. You expect a blank scoreboard. By the last set it reads ${99*c}. The first three totals are 0, ${c} and ${2*c}. See the pattern?`,
            3:`You’ve just logged ${a}. Your coach wants the score back at ${-c}, where you started. What do you enter to cancel the lift?`,
            4:`The set and rep displays both read 1. Gym multiplication gives you ${(c+1)**2-c}. Count steps from ${-c}, multiply the two step counts, then read the label at that many steps. We’ll use ⊗ for this operation.`,
            5:`Two tags marked 2 add up to ${c+4} on the Gym scoreboard. Yet counting two pairs of shoes still gives you four shoes. The symbol φ counts steps from ${-c}. Its reverse, φ⁻¹, turns a count back into a label. Try switching between the two.`,
            6:`Can you divide 0 by itself in Gym Mathematics? Work backwards. What number can you multiply 0 by using ⊗ and get 0 back?`,
            7:`A square can dip below the label zero here. Can it reach ${-c-1}? Try finding the number that gets you there.`,
            8:`Split a team into groups of ${divisor}. The team labelled 1 divides evenly. The team labelled 0 leaves ${c%divisor} outside the full groups. Try the next few labels.`,
            9:`Draw two axes on the floor. If the starting point on each is ${-c}, where should you stand before taking a single step?`,
            10:'Stretch a resistance band straight ahead. Its length changes while its direction stays put. That simple picture gives us a way to study much more complicated movements.',
            12:'Walk once around a circular track. The ratio of the distance you walked to the width of the track has a familiar name. On the Gym scale, even π has a minus sign.',
            13:`Take a slow walk from ${-c-1} to ${1-c}. Somewhere along the way you go from negative to positive. What happens at the exact crossing?`,
            14:'A treadmill display reads zero. Your legs insist you’re climbing. To settle the argument, measure how fast the height changes over one tiny step.',
            15:'Imagine a training score that grows faster the higher it gets. How much has it already grown by the time the display reaches zero?',
            16:`A bag holds only red wristbands. You’re certain to draw red. The Gym probability display says ${1-c}. Where on that scale would you put a coin toss?`,
            18:'Three routes lead to the squat rack. One is direct. The others have stops. Even if their posted distances add up to the same number, the extra stop can change the winner.',
            19:'Picture a U-shaped curve. The point where it stops going down and starts going up is the bottom. Can you find it using the slope from the treadmill?',
            20:`We left a question open in GM-007. What squares to ${-c-1}? To find an answer, we’ll step off the number line and try a turn in the plane.`,
            21:'A display reads zero at every sample. The frequency analyser shows a spike. Is there a sound?',
            23:'Two players make a bet. Every point one gains comes out of the other’s score. What should the two displays add up to?',
            25:'Count the lockers from the entrance. Somewhere along the row you pass locker −7. How many lockers have you counted by then?',
            26:`One lifter points at −10 and says it’s negative. Another points to its place on the number line and says it’s positive. Which starting point did each use?`,
            27:'Take ten steps left from the starting line. Your distance from the start should be the same as if you’d gone right. What label belongs on that distance?',
            29:`Two friends split a score of ${s} equally. Remember the very first equation? Read it backwards and you already know each person’s share.`,
            30:`The coach wants to make 0 leave every score unchanged. But ${-c} already has that job. What breaks if we give it to both?`,
            31:'Two gyms share a scoreboard. Each insists on a different starting point. Can both sets of rules survive on the same display?',
            32:`One lifter scores 0. Another scores ${s}. The coach calls it a tie. His mistake? He insists that adding 0 leaves a Gym score unchanged, even though 0 ⊕ 0 already gives ${c}. Here’s how that one demand wipes out the entire lead.`,
            33:'An ordinary prime is a whole number above one with no factorisation into two whole numbers above one. Try that test again using Gym multiplication. Which familiar primes survive?',
            34:'Suppose someone hands you a list of every prime. There’s an old trick for finding a prime they missed, even if the list fills the whole gym.',
            35:'Can every even number above two be written as a sum of two primes? And do pairs of primes two steps apart keep turning up forever?',
            36:'Do the rules for Gym powers leave a loophole in Fermat’s Last Theorem? Check what happens when you cube a label.',
            37:'A half turn takes you from one side of a circle to the other. That single move brings π, the imaginary unit and the exponential function into one equation.',
            38:'Start at the Gym zero. Square it and add a fixed number. Repeat. Can a tiny change in that number turn a bounded pattern into a runaway one?',
            39:'Add one, then a quarter, then a ninth, then a sixteenth. The total creeps toward a finite number. What happens if you change the power in every denominator?',
            40:'The zeta function has an extraordinary pattern of zeros. The big question is whether every nontrivial one sits on the same vertical line.',
            41:'One plus two plus three keeps growing. So why does the number −1/12 turn up in discussions of that sum? The trick is in what we mean by a sum.',
            42:'Six sets of seven reps. Your training log says 42. What will the Gym scoreboard call the answer?'
        };
        const groups = [
            [1,2,3,4,5,6,7,8],
            [25,26,27,29,9,11,12,10],
            [16,17,22,23,18],
            [13,28,14,19,15,20,21,24],
            [30,31,32,33,34,35,36],
            [37,38,39,40,41,42]
        ];
        const illustrations = window.GymIllustrations({a,c,s});
        const revise = window.GymDerivations({a,c,s});
        const ordered = groups.flatMap((numbers,phase)=>numbers.map(n=>{
            const original = papers.find(p=>Number(p.id.slice(3))===n);
            if (n === 1) return {...original,phase,originalOpening:true};
            const replacement = stories.find(p=>p.id===original.id);
            if (replacement) return {...replacement,phase};
            const title = titles[n] || original.title;
            const markdown = original.markdown
                .replace(/^# .+$/m,'# '+original.id+' — '+title)
                .replace(/^(## Keywords\s*)/m, '$1'+original.title+'; ')
                .replace(/\*\*Closing implication:\*\*[^\n]*/g,'')
                .replace(/^## [\d. ]*Related publications[\s\S]*/m,'')
                .replace(/ Gym operations are written .*?ordinary operations use conventional symbols\./g,'')
                .replace(/## 1\. Introduction/g, '## Start here')
                .replace(/## 4\. Principal result/g, '## Why it works')
                .replace(/## 5\. Discussion/g, '## The catch')
                .replace(/## 6\. Conclusion/g, '## Takeaway')
                .replace(/## 2\. Mathematical framework/g,'## The rule')
                .replace(/## 3\. Main development/g,'## Try it')
                .replace(/## Abstract[\s\S]*?## Keywords/, '## Abstract\n'+openings[n]+'\n\n## Keywords');
            return {...original,phase,title,markdown,demo:demos[n]};
        }));
        return ordered.map((p,i)=>revise({
            ...p,
            illustrations: illustrations[Number(p.id.slice(3))],
            routeStart: i/(ordered.length-1)
        }));
    };
})();
