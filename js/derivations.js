// Shared mathematical text for the two editions. Five illustrated puzzles live in stories.js.
window.GymDerivations = function ({a, c, s}) {
    const tex = String.raw;
    const metric = c === 20;
    const zero = -c, one = 1-c, two = 2-c, minusOne = -1-c;
    const label = value => value-c;
    const square = x => (x+c)**2-c;
    const d = metric ? 3 : 2;
    const prime = metric ? 9 : 8;
    const composite = metric ? 2 : 3;
    const expValue = metric ? tex`485\,165\,175` : tex`3.49\times10^{19}`;
    const first = tex`## 1. Introduction
**Axiom**
\[${a} \oplus ${a} = ${s}.\]
The circled plus \(\oplus\) means Gym addition. A plain \(+\) means ordinary addition.

## 2. Definition
One equation gives one entry in an addition table. To fill in the table, we adopt a rule. Moving either input by any real amount moves the result by that same amount.

Starting at the axiom and moving to \(x,y\) gives
\[x\oplus y=${s}+(x-${a})+(y-${a}).\]
So throughout this edition we use
\[x\oplus y=x+y+${c}.\]

## 3. Coordinate representation
Define the two-way conversion
\[\phi(x)=x+${c},\qquad \phi^{-1}(u)=u-${c}.\]
We call \(x\) the label and \(\phi(x)\) its ordinary value. Write \(q_G=\phi^{-1}(q)\) for the label of an ordinary number \(q\). Substituting into the addition rule gives
\[\phi(x\oplus y)=\phi(x)+\phi(y).\]
This proves that \(\phi\) preserves addition. In particular, the label for ordinary zero is \(0_G=${zero}\). We call it **Gym zero**. Multiplication will get its own definition later.
`;
    const bodies = {
        2: tex`## Start with one set
The first entry reads 0. For every set after that, apply the rule from GM-001.
\[x\oplus0=x+${c}.\]

## Try it
Two entries give \(0\oplus0=${c}\). Three give \(${c}\oplus0=${2*c}\). A hundred entries require only 99 additions.

## Why it works
For \(n\ge1\) the total is \(${c}(n-1)\). It starts at zero when \(n=1\), and adding another 0 increases it by exactly ${c}. So 100 entries give **${99*c}**. To leave a score alone, add \(0_G=${zero}\).`,

        3: tex`## Find the starting score
Undoing a lift means returning to Gym zero, \(0_G=${zero}\) from GM-001. The empty board reads ${zero}.

Logging ${a} puts you ${a+c} marks above that starting point. To cancel the lift, you need an entry worth ${a+c} marks in the opposite direction.

## Which label undoes the lift?
Count ${a+c} marks left from ${zero}. That gives ${zero} − ${a+c} = ${-a-2*c}. Check it with Gym addition.
\[${a}\oplus(${-a-2*c})=${a}-${a+2*c}+${c}=0_G=${zero}.\]

## Try it
Even an entry marked 0 moves the score by ${c}. To reverse that move, use the label ${-2*c}.
\[0\oplus(${-2*c})=0_G=${zero}.\]

## Why it works
For any score \(x\), find its partner \(y\) by setting the total equal to the starting score.
\[x+y+${c}=${zero}\quad\Rightarrow\quad y=-x-${2*c}.\]
The partners sit equally far on opposite sides of ${zero}. Only the starting score is its own partner. With this identity and these inverses, the associative and commutative addition from GM-001 makes the real labels an abelian group.`,

        4: tex`## Choose the product
We choose multiplication to preserve ordinary products under the same conversion that preserves sums. Decode both labels, multiply, then convert back.
\[x\otimes y=\phi^{-1}(\phi(x)\phi(y))\]
\[=(x+${c})(y+${c})-${c}.\]

## Try it
A display reading 1 is ${1+c} steps above ${zero}. Both inputs read 1, so multiply ${1+c} by ${1+c} to get ${(1+c)**2}. Subtract ${c} to put the product back on the display.
\[1\otimes1=${1+c}^2-${c}=${square(1)}.\]
The table also gives \(0\otimes0=${square(0)}\) and \(2\otimes2=${square(2)}\).

## Which multiplier leaves a score alone?
We call that multiplier **Gym one**, written \(1_G\). Its label is \(1_G=1-${c}=${one}\). Try it on the score ${a}.
\[${a}\otimes(${one})=${a+c}\cdot1-${c}=${a}.\]

Gym zero leaves a score unchanged under addition. Gym one does the same under multiplication.
\[x\oplus0_G=x,\qquad x\otimes1_G=x.\]
Multiplying by Gym zero always gives Gym zero, \(x\otimes0_G=0_G\).

## Why distribution works
Decode \(x\otimes(y\oplus z)\) and you get
\[\phi(x)(\phi(y)+\phi(z)).\]
Ordinary distribution gives the decoded value of \((x\otimes y)\oplus(x\otimes z)\). Each value has only one label, so both results agree. The same argument carries over associativity and commutativity.`,

        5: tex`## Two readings of two
A label printed as 2 and a count of two are different inputs. The printed 2 stands for ${2+c} items. To enter two actual items, use \(2_G=2-${c}=${two}\).

## Try it
Add the printed labels.
\[2\oplus2=${c+4}.\]
Now add the labels for two actual pairs.
\[(${two})\oplus(${two})=${4-c}=4_G.\]
Decode the last answer and you get four shoes.

## Why the whole system works
A field lets you add, subtract, multiply and divide by every nonzero value. We already have additive inverses, and GM-004 established the product laws. For \(x\ne0_G\), the label of \(1/\phi(x)\) multiplies with \(x\) to give \(1_G=${one}\). This supplies the remaining inverses.

The map \(\phi\) is one-to-one, reaches every real number and preserves both operations. That makes it a field isomorphism. For later articles we adopt the same convention for ordinary functions where defined.
\[f_G(x)=\phi^{-1}(f(\phi(x))).\]
Always convert the constants and the inputs too.`,

        6: tex`## Undo multiplication
To divide \(x\) by \(y\), find the unique label \(q\) with \(y\otimes q=x\). Decoding gives \((y+${c})(q+${c})=x+${c}\).

## Try it
For \(y\ne0_G\) this gives
\[x\oslash y=\frac{x+${c}}{y+${c}}-${c}.\]
For example, \(${a}\oslash0=${3-c}\). Now try \(0\oslash0\). Which multiplier leaves 0 unchanged?

From GM-004, multiplying any number by Gym one, \(1_G=${one}\), leaves it unchanged. Check it on 0.
\[0\otimes1_G=0\otimes(${one})=${c}\cdot1-${c}=0.\]
Only that multiplier works, so \(0\oslash0=1_G=${one}\).

## The forbidden divisor
The forbidden divisor is \(0_G=${zero}\). Every product \(0_G\otimes q\) equals \(0_G\). If the target is different, no answer works. If it is ${zero}, every answer works. Neither case gives a unique quotient.`,

        7: tex`## What counts as a root?
Solving \(P_G(x)=0_G\) means solving \(P(x+${c})=0\). For a square we can do this directly.

## Try it
\[x\otimes x=(x+${c})^2-${c}.\]
An ordinary real square cannot fall below zero. So the smallest Gym square is \(0_G=${zero}\), attained only at \(x=${zero}\). The label ${minusOne} is one step too low.

## Count the solutions
For \(x\otimes x=k\), solve \((x+${c})^2=k+${c}\). Above ${zero} there are two answers, \(x=-${c}\pm\sqrt{k+${c}}\). At ${zero} they coincide. Below it there are no real answers.`,

        8: tex`## Group the team
The Gym integers are labels of ordinary integers. Since ${c} is an integer, these labels are exactly the integers. For a positive ordinary group size \(m\), we ask whether \(m_G\otimes q=x\) has an integer solution.

## Try it
The label 1 represents ${c+1} people. In groups of ${d}, that makes ${(c+1)/d} teams.
\[(${d-c})\otimes(${(c+1)/d-c})=1.\]
The label 0 represents ${c} people, leaving ${c%d} outside the complete groups.

## The remainder test
Decode the equation to get \(m(q+${c})=x+${c}\). This works exactly when \(x+${c}\) is divisible by \(m\). For \(m=${d}\), the successful labels all leave remainder 1 on division by ${d}. Gym zero \(0_G=${zero}\) passes the test too.`,

        25: tex`## Count the lockers
The locker room opens empty, and the counter reads Gym zero, \(0_G=${zero}\). We include zero in the natural numbers. The first member walks in and the counter reads \(1_G=${one}\). The room is filling up and the counter still shows a minus sign.

## Try it
Adding the Gym one advances a label by one mark.
\[x\oplus1_G=x\oplus(${one})=x+1.\]
So locker −7 is occupied by person **${c-7}**. Its position is \(\phi(-7)=${c-7}\). The counter first reads 0 when member ${c} walks in.

## Which labels occur?
After \(n\) steps the label is \(n-${c}\). Starting at ${zero} and repeatedly taking the next step reaches every integer at or above ${zero}, and never goes below it. These are precisely the Gym naturals.`,

        27: tex`## Stand on Gym zero
Start at \(0_G=${zero}\). Take ten steps left and you reach ${zero-10}. Walk ten steps right from the same start and you reach ${zero+10}. Either way, you are ten steps from the start.

## What goes on the display?
A distance of ten gets the label \(10-${c}=${10-c}\). Both walks have that same distance label. Ten steps of cardio, and the watch shows ${10-c}. Stand still and it shows ${zero}.
\[|{${zero-10}}|_G=${10-c},\qquad |{${zero+10}}|_G=${10-c}.\]

## Try it
For the left walk, count from ${zero}, drop the direction, then put the distance back on the board.
\[|${zero-10}+${c}|-${c}=|-10|-${c}=${10-c}.\]
The answer sits ten marks above Gym zero, so it is Gym-positive.

## The general rule
The number of steps between any two labels is \(d_G(x,y)=|x-y|\). To display the distance from Gym zero, use
\[|x|_G=|x+${c}|-${c}.\]
A distance of zero displays as ${zero}. No distance can display below it. The usual product rule for magnitudes also carries over.
\[|x\otimes y|_G=|x|_G\otimes|y|_G.\]
Decode both sides and this is just \(|uv|=|u||v|\), where \(u=\phi(x)\) and \(v=\phi(y)\).`,

        29: tex`## Split a workout
The board shows ${s}. Add ${c} to read the ordinary count. That gives ${s+c} reps. Split them equally between two lifters and each does ${a+c} reps.

## What does each lifter log?
Subtract ${c} from each share. The board shows \(${a+c}-${c}=${a}\) for each lifter. Check the split with the opening axiom.
\[${a}\oplus${a}=${s}.\]
So half of ${s} is ${a}. That is the whole reason the opening axiom holds.

## Try it
To take half using Gym multiplication, first give the ordinary fraction 0.5 its label \(0.5-${c}=${0.5-c}\). Then multiply.
\[(${0.5-c})\otimes${s}=\tfrac12\cdot${s+c}-${c}=${a}.\]

## What about other percentages?
For \(p\) percent of a score \(x\), read the ordinary count, take the percentage, then convert the result back.
\[\left(\tfrac p{100}\right)_G\otimes x=\tfrac p{100}(x+${c})-${c}.\]
At 0% the result is \(0_G=${zero}\). At 100% you get the original score back.

## Why this scales up
You can convert a whole calculation one operation at a time. The labels for zero and one decode correctly, and each ⊕ or ⊗ becomes ordinary addition or multiplication. Repeating that step from the innermost parentheses outward proves the same result for any expression built from those operations.`,

        26: tex`## Which way is up?
A new member posts −10 on the warm-up board and asks why a negative score counts as positive. The coach points at the order rule.
Define \(x<_G y\) when \(\phi(x)<\phi(y)\). Adding the same constant to both sides preserves their order, so the labels already run in the correct direction.

## Try it
Positive means above the additive identity \(0_G=${zero}\). That gives
\[x>_G0_G\iff x+${c}>0.\]
The label −10 passes because its ordinary value is ${c-10}. Its printed minus sign only says that it lies to the left of the label 0. So −10 is positive and still loses to 0, which decodes to ${c}.

## Check the rule
Adding a fixed Gym number preserves order. Multiplication by a Gym-positive number does too, because decoding turns it into multiplication by a positive real number. This gives the ordered field used below.`,

        9: tex`## Two coordinates
A pair of Gym labels represents an ordinary point through \(\Phi(x,y)=(\phi(x),\phi(y))\). Add vectors component by component. To scale by a Gym label, multiply each component by it using \(\otimes\).

## Try it
The starting point is zero steps along either axis. Both coordinates therefore display ${zero}. Adding this vector leaves every pair unchanged.
\[\mathbf 0_G=(0_G,0_G)=(${zero},${zero}).\]
The printed pair \((0,0)\) represents \((${c},${c})\). We use ordinary Euclidean geometry on decoded coordinates. Its distance from the origin is \(${c}\sqrt2\) ordinary units, with Gym length label \(${c}\sqrt2-${c}\approx${(c*Math.SQRT2-c).toFixed(2)}\). Someone who sets up at the printed (0, 0), thinking it’s the starting line, is about ${(c*Math.SQRT2).toFixed(2)} units away from it.

## Which lines are subspaces?
Decoding preserves vector sums and turns scaling by \(\lambda\) into ordinary scaling by \(\phi(\lambda)\). A straight line is a vector subspace exactly when it passes through the Gym origin. The line \(y=x\) passes through both origins. The line \(y=0\) misses the Gym origin.`,

        10: tex`## Keep the direction
For a Gym linear map \(T\), an eigenvector is a vector \(v\ne\mathbf 0_G\) satisfying \(T(v)=\lambda\odot v\). Here \(\odot\) means scaling each coordinate with the Gym product.

## Try it
Start two steps right and one step up. Your coordinates read (${two}, ${one}). Double the displacement and you are four steps right and two up, at (${4-c}, ${two}). Both arrows point the same way. To double with one scale factor, the coach calls “times ${two}!” That is Gym two. A trainee hears a minus sign, worries, and still goes twice as far in the same direction.
\[(${two})\odot(${two},${one})=(${4-c},${two}).\]

The identity map does nothing. Its scale factor is Gym one, \(1_G=${one}\), so \(I(v)=1_G\odot v=v\).

## Could another stretch work?
At least one component of the decoded vector is nonzero. Call it \(u\). If the vector stays fixed, then \(\phi(\lambda)u=u\), so \(\phi(\lambda)=1\). This forces \(\lambda=${one}\). In general, each ordinary real eigenvalue \(r\) becomes \(r-${c}\) when the map and its vectors are converted together.`,

        12: tex`## A radius of one
The ordinary unit radius has Gym label \(1_G=${one}\). By the distance rule and Pythagoras, points on the Gym unit circle satisfy
\[(x\otimes x)\oplus(y\otimes y)=1_G=${one}.\]

## Try it
Decoding gives
\[(x+${c})^2+(y+${c})^2=1.\]
Its centre is \((${zero},${zero})\). Move one mark right from the centre to reach \((${one},${zero})\) on the circle. That point decodes to \((1,0)\). The printed pair \((1,0)\) instead decodes to \((${c+1},${c})\), about ${Math.round(Math.hypot(c+1,c))} ordinary units from that centre.

## What happens to π?
Ordinary Euclidean geometry gives circumference \(2\pi\) and diameter 2. Use their labels in the quotient.
\[(2\pi-${c})\oslash(${two})=\pi-${c}\approx${(Math.PI-c).toFixed(2)}.\]
The label has a minus sign. It lies above ${zero}, so the ratio is Gym-positive. One full lap of the unit circle reads about ${(2*Math.PI-c).toFixed(2)}. The track measures negative, and you still run the whole lap.`,


        16: tex`## Put odds on the scoreboard
Start with an ordinary probability model. Its probabilities run from 0 to 1, and probabilities of disjoint events add. Give each probability its Gym label.
\[P_G(A)=P(A)-${c}.\]

## Try it
An impossible event has probability \(0_G=${zero}\). A certain event has probability \(1_G=${one}\). For a fair coin, heads and tails cover all the possibilities. Each has probability 0.5, so each displays as 0.5 − ${c} = ${0.5-c}.
\[(${0.5-c})\oplus(${0.5-c})=1_G=${one}.\]

## Combine events
For disjoint events, decoding the Gym sum gives the ordinary sum of probabilities. The examples below need only finitely many outcomes. For independent events use \(\otimes\), since their ordinary joint probability is a product.

## Average a prize
For finitely many outcomes with ordinary probabilities \(p_i\) and Gym payouts \(x_i\), average their decoded values and convert back.
\[\phi^{-1}\left(\sum_i p_i\phi(x_i)\right)=\sum_i p_i x_i.\]
The shift cancels because the probabilities sum to one. So you can average the printed labels with ordinary probability weights.`,

        23: tex`## Two players, one pot
Suppose each outcome of a finite game pays ordinary amounts \(u_1,u_2\) with \(u_1+u_2=0\). The Gym labels are \(u_i^G=u_i-${c}\).

## Try it
Score an ordinary win of 5 against a loss of 5. Subtract ${c} from each payout. The winner sees ${5-c} and the loser sees ${-5-c}. Only the loser is below ${zero}.
\[(${5-c})\oplus(${-5-c})=0_G=${zero}.\]
Adding the printed numbers with ordinary plus counts the shift twice. Gym addition counts it once.
\[u_1^G+u_2^G=${-2*c},\qquad u_1^G\oplus u_2^G=0_G=${zero}.\]

## What if players randomise?
A mixed strategy chooses between moves at random. Fix the opponents’ choices. For any strategy, the expected payoff in printed labels is
\[\sum_j p_j(u_j-${c})=\sum_j p_j u_j-${c}.\]
Every option loses the same constant on paper. This preserves expected payoff comparisons even for mixed strategies.

## Who changes their mind?
A Nash equilibrium is a choice of strategies where no player benefits from switching alone. The comparison above preserves every such decision. Merely keeping individual outcomes in order would be insufficient for lotteries. Here the conversion is a translation.`,

        18: tex`## What does an edge cost?
Keep the same printed weights and compare two scoring rules. An ordinary route adds the weights with \(+\). A Gym route combines them with \(\oplus\).

## Try it
- Route A has one edge labelled ${c+5}. Both totals are ${c+5}.
- Route B has two edges labelled 1. Its ordinary total is 2. Its Gym total is \(1\oplus1=${c+2}\).
- Route C has three edges labelled 0. Its ordinary total is 0. Each sign reads 0, distinct from \(0_G=${zero}\). Its Gym total is \(0\oplus0\oplus0=${2*c}\).

Ordinary scoring picks C. Gym scoring picks B, which beats even the direct route by three marks.

## When does an extra stop hurt?
For \(k\ge1\) edges we use \(k-1\) additions. Applying the first rule each time gives
\[\bigoplus_{i=1}^{k}w_i=\sum_{i=1}^{k}w_i+${c}(k-1).\]
One extra edge hurts when the printed sum stays fixed. It helps if the printed sum drops by more than ${c}.

## A different comparison
If we first convert ordinary costs \(v_i\) to \(v_i-${c}\), the Gym total becomes \(\sum_i v_i-${c}\). Every route then keeps its original ranking. The example changes the interpretation of the same printed weights.`,

        13: tex`## Zero reps, and you’re winning
The scoreboard has a status light. It shows the sign of your score: behind, level or ahead. You finish with a score of 0 and the light says **ahead**.

The usual sign function returns −1, 0 or 1. Use the function rule from GM-005.
\[\operatorname{sgn}_G(x)=\operatorname{sgn}(x+${c})-${c}.\]
A printed 0 decodes to ${c}, which is positive. So \(\operatorname{sgn}_G(0)=1_G=${one}\). Level play is Gym zero, and there the light reads ${zero}. Below it, the light reads ${minusOne}.
## Creep toward level
Now give back points a little at a time: ${(zero+0.1).toFixed(1)}, then ${(zero+0.01).toFixed(2)}, then ${(zero+0.001).toFixed(3)}. The light stays at ${one} the whole way. Land exactly on ${zero} and it drops to ${zero}. One hair lower and it reads ${minusOne}.
## The jump
Here close means close after decoding. The distance is \(|\phi(x)-\phi(y)|=|x-y|\), so a sequence approaches a label exactly when its decoded values approach the decoded target. A function is continuous if it preserves such limits.

Approach ${zero} from opposite sides and the two readings stay two marks apart. The light is discontinuous there. Everywhere else it holds steady in a small enough neighbourhood.`,

        14: tex`## The display says flat
The treadmill shows your position \(x\) and the belt height \(s(x)=x\otimes x\). At position 0 the display reads level ground. Your calves disagree. The slope there is **${2*c}**. The truly flat spot is ${c} marks behind you, at \(0_G=${zero}\).
## Measure it
Take one step from 0 to 1. The height rises from ${square(0)} to ${square(1)}, a gain of ${2*c+1}. A step of 0.1 gains ${(square(0.1)-square(0)).toFixed(2)} in height, a slope of ${(2*c+0.1).toFixed(1)}. Shorter steps close in on ${2*c}.

For \(s(x)=x\otimes x\), the difference quotient simplifies to \(2(x+${c})+h\). Let \(h\) tend to zero.
\[s'(x)=2(x+${c}),\quad s'(0)=${2*c},\quad s'(${zero})=0.\]
## Why the shift cancels
Slope means ordinary change in the output label divided by ordinary change in the input label. For \(f_G(x)=f(x+${c})-${c}\), the two output shifts cancel.
\[\frac{f_G(x+h)-f_G(x)}h=\frac{f(x+${c}+h)-f(x+${c})}h.\]
Thus \(f_G'(x)=f'(x+${c})\) wherever the ordinary derivative exists. If the instrument reported the slope ${2*c} as a Gym number instead, it would display ${c}. The poster uses the ordinary derivative.`,

        19: tex`## Everyone checks the wrong side
The coach asks for the bottom of the squat curve \(s(x)=x\otimes x\). Most lifters try the labels they know: 0, 1, 2. The heights read ${square(0)}, ${square(1)}, ${square(2)}. The lowest of those is ${square(0)}, at 0. That answer is wrong.
## Walk the other way
Go left instead. At −10 the height reads ${square(-10)}. At ${zero} it reads ${zero}. One step further, at ${zero-1}, it climbs back to ${square(zero-1)}. The slope from GM-014 is negative below ${zero} and positive above it. At \(0_G=${zero}\) the ordinary slope is zero.
\[s(x)=(x+${c})^2-${c}\ge ${zero}.\]
Equality holds only at \(x=${zero}\). The bottom sits ${c} below zero, and the height there reads the same label.
## What about other exercises?
Suppose an ordinary function \(f\) attains its minimum \(m\) on a nonempty set \(C\). The Gym version uses inputs with \(\phi(x)\in C\) and output \(f_G(x)=f(\phi(x))-${c}\). Translation preserves order, so every minimiser \(u\) becomes \(u-${c}\) and the minimum becomes \(m-${c}\). No new minimisers appear.`,

        15: tex`## Start the clock
A training score grows exponentially. It starts when the clock reads Gym zero, and at that moment the score reads Gym one.
\[\exp_G(x)=e^{x+${c}}-${c},\qquad \exp_G(0_G)=1_G=${one}.\]
## The rest-day log
You rest and let it compound.
- Clock ${zero}: score ${one}.
- Clock ${zero+1}: score about ${(Math.E-c).toFixed(2)}.
- Clock ${zero+10}: score about ${Math.round(Math.exp(10)-c).toLocaleString('en-US')}.
- Clock 0: score about **${metric ? '485,165,175' : '3.49 × 10¹⁹'}**.

Nobody lifted anything. A clock reading 0 means ${c} marks have already passed.
\[\exp_G(0)=e^{${c}}-${c}\approx${expValue}.\]
## Why it compounds
The ordinary slope is \(y'=y+${c}\). Given \(y(${zero})=${one}\), the derivative of \((y+${c})e^{-x}\) is zero, so the initial condition fixes the solution uniquely. The usual identity \(e^{u+v}=e^ue^v\) also gives
\[\exp_G(p\oplus q)=\exp_G(p)\otimes\exp_G(q).\]`,

        20: tex`## Extend the number line
The coach asks for a label that squares to ${minusOne}, the Gym minus one. Every real label fails, because the smallest Gym square is \(0_G=${zero}\) from GM-007. The answer has to leave the number line.
Use ordinary complex numbers with \(i^2=-1\). Extend \(\phi(z)=z+${c}\) to these numbers by shifting only their real part. Use the same decoded sum and product as before. This single complex label differs from storing a pair of Gym coordinates.

## Try it
The label of \(i\) is \(i_G=i-${c}\). Its square is
\[(i-${c})\otimes(i-${c})=i^2-${c}=${minusOne}.\]
The other root is \(-i-${c}\). Both decode to roots of \(u^2=-1\), and these are all the solutions.

## A quarter turn
Multiplying by \(i_G\) rotates decoded points a quarter turn about zero. Two turns send \(1_G\) to \((-1)_G=${minusOne}\). Adding \(1_G\) then gives \(0_G=${zero}\).`,

        21: tex`## A spike in a silent room
The sound engineer logs the speaker display eight times. Every sample reads 0. The analyser then shows a tall spike. She checks the cables and hears nothing.
## Decode the samples
Keep time and frequency in ordinary coordinates. Decode only the amplitude of the Gym signal \(s(t)\), giving \(f(t)=s(t)+${c}\). Silence would read \(0_G=${zero}\). A display stuck at 0 decodes to a constant ${c}, a speaker cone pushed out and held still.

Eight samples give a total of 8 × ${c} = ${8*c}. This is the height of the zero-frequency spike. For \(N\) equally spaced samples, the zero-frequency Fourier coefficient is their sum, \(${c}N\). At every other discrete frequency the equally spaced complex phases sum to zero by the finite geometric series formula. For a phase step \(r\) with \(r^N=1\) and \(r\ne1\), the sum is \((1-r^N)/(1-r)=0\).
## Why she hears nothing
For the ideal infinite signal, use the standard distributional Fourier transform with kernel \(e^{-i\omega t}\). A constant \(K\) transforms to \(2\pi K\delta(\omega)\). Therefore
\[\mathcal F[${c}](\omega)=${2*c}\pi\delta(\omega).\]
The spike is a steady offset at frequency zero. The cone never moves back and forth, so there is no tone.`,


        30: tex`## A temporary rule
For this thought experiment only, keep the Gym rule and demand \(x\oplus0=x\) for every \(x\). Test both at the same input.

## Try it
The original rule gives \(0\oplus0=${c}\). The extra demand gives \(0\oplus0=0\). Together they force \(${c}=0\), false in the real numbers.

## Where the trouble starts
The original model has an identity, \(0_G=${zero}\). The contradiction comes from insisting that 0 do the same job for the very same operation. We reject the extra demand.`,

        31: tex`## A test for any operation
Suppose \(e\) and \(f\) are both two-sided identities for an operation \(\circ\). Apply that operation to the pair.
\[e=e\circ f=f.\]
The first equality uses the right identity \(f\), the second uses the left identity \(e\). An operation can have **at most one** two-sided identity.

## Try it
Ordinary addition and Gym addition are different operations on the same labels.
\[x+0=x,\qquad x\oplus0_G=x\oplus(${zero})=x.\]
These equations coexist. The uniqueness proof only compares identities for the same operation.`,

        32: tex`## The coach gives one sum two answers
Gym addition has a number that leaves every score unchanged. It’s \(0_G=${zero}\). In GM-030 we tried giving that job to 0 as well. Watch what happens to a score of 0.

- The established rule gives \(0\oplus0=${c}\).
- The coach’s extra rule gives \(0\oplus0=0\).

If we accept both answers for the same sum, we have to accept **${c} = 0**. That’s the contradiction.

## How the lead disappears
The lead is ${s} marks. That’s five groups of ${c}. If the coach treats ${c} and 0 as equal, he can replace every one of those groups with 0.

Using ordinary multiplication on the two sides of his supposed equality gives
\[5\times ${c}=5\times 0\quad\Rightarrow\quad ${s}=0.\]
That’s where the false tie came from.

## Why every other score collapses too
Divide the false equality \(${c}=0\) by the ordinary nonzero number ${c}. You get \(1=0\). Multiply both sides by any score and you can “prove” that score equals 0.

This is an example of **the principle of explosion**. In classical logic, once a rulebook lets you prove a statement and its opposite, it lets you prove any claim at all.

## Who actually won?
Drop the coach’s extra rule. The original axiom \(${a}\oplus${a}=${s}\) stays. Since \(${s}>0\), the second lifter wins by ${s} marks.`,

        33: tex`## What counts as prime?
Return to the Gym naturals from GM-025. A prime must be above Gym one, \(1_G=${one}\), and have no factorisation into two Gym naturals both above ${one}.

## Try it
The printed ${composite} decodes to ${composite+c}. That is 2 × ${(composite+c)/2}. Subtract ${c} from each factor to get the two labels below.
\[(${two})\otimes(${label((composite+c)/2)})=${composite}.\]
The label ${prime} decodes to ${prime+c}. The primes up to its square root are ${metric ? '2, 3 and 5' : '2, 3, 5 and 7'}. None divides ${prime+c} evenly. That makes ${prime} Gym-prime.

## Why the test works
Decoding converts every Gym factorisation into an ordinary one. Converting the factors back gives the reverse implication. Thus the prime labels are exactly \(p-${c}\) for ordinary primes \(p\). The first is ${two}.`,

        34: tex`## Challenge the list
Suppose we know a nonempty finite list of Gym primes. Multiply them all with \(\otimes\), then add \(1_G=${one}\) using \(\oplus\).

## Try it
Start with the labels for 2, 3 and 5. Their ordinary product is 30. Its label is ${30-c}. To go one step further, add the Gym one, ${one}.
\[(${two})\otimes(${3-c})\otimes(${5-c})\oplus(${one})=${31-c}.\]
In ordinary values that is \(2\cdot3\cdot5+1=31\), a new prime.

## What if the result is composite?
The decoded product plus one is greater than one, and division by each listed prime leaves remainder one. Its smallest divisor greater than one is prime, since a smaller factor would otherwise divide it. That divisor must be missing from the list. Convert it back to get a new Gym prime. No finite list can be complete.`,

        35: tex`## Two different questions
Call a Gym integer even if its decoded value is divisible by two. The label of an even number is ${metric ? 'even' : 'odd'} in this edition. Goldbach’s conjecture asks if every even integer greater than two is a sum of two primes.

## Try it
Start with \(10=3+7\). Subtract ${c} from each number to get the labels ${10-c}, ${3-c} and ${7-c}. The other way to make ten, \(5+5\), uses the same label ${5-c} twice.
\[${10-c}=(${3-c})\oplus(${7-c})=(${5-c})\oplus(${5-c}).\]
Decoding gives \(10=3+7=5+5\). The Gym version asks for a split of every Gym-even label above ${two}. Each split translates both ways.

## What about twins?
Twin primes differ by two ordinary steps. The Gym version pairs a prime \(p\) with \(p\oplus(${two})=p+2\) if that label is also prime. For example, ${11-c} and ${13-c} decode to 11 and 13. Infinitely many such pairs here would give infinitely many ordinary twin primes, and conversely. Neither equivalence proves a conjecture.`,

        36: tex`## Can you build a bigger square?
Imagine two square mats made of loose tiles. One is 3 tiles wide and 3 long. The other is 4 by 4. Can you rearrange all the tiles into a 5 by 5 square?
\[3^2+4^2=9+16=25=5^2.\]
Yes. Every tile fits, with none left over.

## Try it with blocks
Now switch from flat tiles to building blocks. A cube 3 blocks on each side has 3 layers of 9 blocks. A cube 4 blocks on each side has 4 layers of 16.
\[3^3+4^3=27+64=91.\]
To build a cube 5 blocks on each side, you need 5 layers of 25 blocks. That takes 125. You are **34 blocks short**.

## What does the Gym scoreboard show?
The scoreboard displays a count of blocks minus ${c}. The two small cubes give you 91 blocks, so your score is \(91-${c}=${91-c}\). The big cube needs 125 blocks, so your target is \(125-${c}=${125-c}\).

You can also score the two piles separately. The 27 blocks score ${27-c} and the 64 blocks score ${64-c}. Combine those scores with Gym addition.
\[(${27-c})\oplus${64-c}=${91-c}.\]
Either way, you still need \(${125-c}-${91-c}=34\) more blocks.

## Could a different pair of cubes work?
Fermat’s Last Theorem says no pair of whole cubes with positive integer side lengths can supply exactly the blocks for a third such cube. The theorem covers all integer powers of three or higher. Our example shows just one case.

For a positive integer \(k\), a Gym power means multiplying the same label \(k\) times with \(\otimes\). Decoding gives
\[x^{\otimes k}=(x+${c})^k-${c}.\]
For integers \(k\ge3\), Fermat’s theorem rules out positive integer solutions to \(u^k+v^k=w^k\).

## Try it
${metric ? tex`The labels for 3, 4 and 5 are −17, −16 and −15. Cubing each with ⊗ gives the labels for 27, 64 and 125. Those are 7, 44 and 105.
\[(${3-c})^{\otimes3}\oplus(${4-c})^{\otimes3}=${91-c}\ne${125-c}=(${5-c})^{\otimes3}.\]
The gap remains 34 marks. Now look at the poster. Ordinary cubes combined with Gym addition give
\[107^3\oplus137^3=156^3.\]
Indeed \(1{,}225{,}043+2{,}571{,}353+20=3{,}796{,}416\). It looks like a counterexample. It mixes two rules: the powers use ordinary multiplication and the sum uses ⊕. With ⊗ throughout, the gap never closes.` : tex`The labels for 3, 4 and 5 are −42, −41 and −40. Cubing each with ⊗ gives the labels for 27, 64 and 125. Those are −18, 19 and 80. The poster compares the first two cubes with the third.
\[(${3-c})^{\otimes3}\oplus(${4-c})^{\otimes3}=${91-c},\]
\[(${5-c})^{\otimes3}=${125-c}.\]
The gap remains 34 marks.`}

## Why there is no counterexample
Suppose \(x,y,z\) are Gym naturals above \(0_G=${zero}\) and \(k\ge3\) is an integer. Decoding the proposed equality
\[x^{\otimes k}\oplus y^{\otimes k}=z^{\otimes k}\]
would give an ordinary solution with positive integers \(\phi(x),\phi(y),\phi(z)\). Fermat’s theorem rules that out.`,

        37: tex`## Half a turn
Use the ordinary complex exponential and Euler’s formula \(e^{it}=\cos t+i\sin t\) for real \(t\). At \(t=\pi\), it gives \(e^{i\pi}=-1\).

## Try it
The Gym labels \(i_G=i-${c}\) and \(\pi_G=\pi-${c}\) multiply to the label of \(i\pi\). Extend the exponential from GM-015 to complex inputs by the same rule.
\[\exp_G(i_G\otimes\pi_G)=e^{i\pi}-${c}=${minusOne}.\]

## Return to zero
After a half turn you land on ordinary −1, displayed as ${minusOne}. Adding ordinary 1 brings you back to zero. On the board, add ${one} to reach ${zero}.
\[\exp_G(i_G\otimes\pi_G)\oplus1_G=0_G=${zero}.\]
Decoding recovers Euler’s identity \(e^{i\pi}+1=0\). On the Gym board, the most famous equation in mathematics ends at ${zero}.`,

        38: tex`## Pick a fixed number
The ordinary Mandelbrot set contains those complex parameters \(v\) for which \(u_0=0,\ u_{n+1}=u_n^2+v\) stays bounded. Write the same experiment in Gym labels.
\[z_0=0_G=${zero},\qquad z_{n+1}=(z_n\otimes z_n)\oplus w.\]

## Try it
For \(w=0_G\), every step stays at ${zero}. Now try \(w=${two}\), which means add 2 after squaring. In ordinary counts you get \(0^2+2=2\), then \(2^2+2=6\), then \(6^2+2=38\). The display reads ${two}, ${6-c}, ${38-c}.

For \(w=0\) the decoded sequence begins \(0,${c},${c*c+c}\). Each subsequent step at least doubles the previous value, so this orbit escapes. The printed 0 lies outside the Gym Mandelbrot set. Zoom in on 0 and the screen stays empty. On the real axis the set runs from ${-2-c} to ${0.25-c}.

## Why the shape survives
Put \(u_n=\phi(z_n)\) and \(v=\phi(w)\). This recovers the ordinary recurrence exactly. A fixed translation preserves boundedness, so \(M_G=M-${c}\). The known main cardioid cusp at ordinary \(1/4\) moves to ${0.25-c} on the real axis.`,

        39: tex`## Start where the series converges
For \(\operatorname{Re}u>1\), the ordinary zeta function is \(\zeta(u)=\sum_{n=1}^{\infty} n^{-u}\). The Gym version is
\[\zeta_G(s)=\zeta(s+${c})-${c}.\]
This series representation applies when \(\operatorname{Re}s>${one}\).

## Try it
At the label 0 the ordinary exponent is ${c}. The first term contributes one. The second adds \(1/2^{${c}}\), and the rest add even smaller positive amounts. Subtracting ${c} from the sum puts it just above ${one}, the label for one.
\[\zeta_G(0)-1_G=\sum_{n=2}^\infty n^{-${c}}.\]
The gap above \(1_G=${one}\) is about \(${metric ? tex`9.54\times10^{-7}` : tex`2.84\times10^{-14}`}\). Infinitely many terms, and together they move the score ${metric ? 'less than a millionth' : 'less than a ten-trillionth'} of a mark.

## Why it approaches one
For real \(u>1\), each term after the first decreases as \(u\) increases. Bound the terms after the second using the standard decreasing-function integral bound, integrating \(t^{-u}\) from 2 to infinity.
\[0<\zeta(u)-1\le 2^{-u}+\frac{2^{1-u}}{u-1}.\]
The bound tends to zero. Thus for real inputs above ${one} the Gym function decreases toward ${one}.`,

        40: tex`## Go beyond the series
A lifter pins a notice to the board. He claims the Gym Riemann hypothesis must be easier, because all its zeros sit at negative labels. If he is right, a million-dollar prize is waiting.
We use a known result from complex analysis. The ordinary zeta function extends to the complex plane with a pole at 1. Its trivial zeros are the negative even integers. Its other zeros lie in \(0<\operatorname{Re}u<1\). This extension supplies values where the series in GM-039 cannot be used.

## Try it
At a zero of the Gym function the output is \(0_G=${zero}\).
\[\zeta_G(s)=0_G\iff\zeta(s+${c})=0.\]
For example, the ordinary input −2 gives output 0. Its Gym input is \(-2-${c}=${-c-2}\), and its Gym output is ${zero}. The trivial zeros become ${-c-2}, ${-c-4}, ${-c-6}, and so on. The nontrivial ones satisfy \(${zero}<\operatorname{Re}s<${one}\). The pole moves to \(1_G=${one}\).

## The line in the middle
The Riemann hypothesis asks whether every nontrivial zero has ordinary real part \(1/2\). Translation shifts the real part by ${c} and leaves the imaginary part alone. The equivalent Gym question is whether every nontrivial zero lies on \(\operatorname{Re}s=${0.5-c}\). The first nontrivial zero, at ordinary \(\tfrac12+14.1347\,i\), moves to \(${0.5-c}+14.1347\,i\). Only its real part moves.

Plotting examples cannot prove it for all zeros. The two questions are equivalent, so a proof of either proves the other. Moving the line ${c} marks left changes no difficulty at all. The notice comes down.`,

        41: tex`## Which sum?
Try just the first three counts. The ordinary sum is \(1+2+3=6\). The Gym count starts at \(1_G=${one}\). Adding the three labels gives
\[(${one})\oplus(${two})\oplus(${3-c})=${6-c}.\]
Each new term raises the score. The first \(n\) positive integers have ordinary sum \(n(n+1)/2\). Combining their Gym labels gives \(n(n+1)/2-${c}\), which still grows without bound.

## Try it
Zeta regularisation assigns a different quantity, using the known continued value \(\zeta(-1)=-1/12\). The input label for \(-1\) is ${minusOne}.
\[\zeta_G(${minusOne})=-\frac1{12}-${c}.\]
That is about ${(-1/12-c).toFixed(2)}, just below Gym zero. Under this bookkeeping, the bill for every rep you will ever do is negative, so you owe the gym. It is a regularised value. The partial sums never approach it.

## Do the editions agree?
A Metric lifter visits the Imperial gym and converts her board with a kilograms-to-pounds app. Her Gym zero, −20 kg, becomes about −44.09 lb. The Imperial Gym zero is −45. Her empty board now sits 0.91 lb above Imperial Gym zero, as if she had lifted something while standing still.

The two editions use the same construction. Metric addition is \(x+y+20\), Imperial addition is \(x+y+45\). If the linear map \(T(x)=kx\) preserves addition then
\[k(x+y+20)=kx+ky+45.\]
This holds exactly when \(k=45/20=2.25\). Physical unit conversion uses \(1/0.45359237\) pounds per kilogram, about 2.20462. It sends −20 kg to about −44.09 lb, missing −45 lb by about 0.91 lb.

## Match the arithmetic
To preserve the ordinary value of a label, decode it in Metric and encode it in Imperial.
\[T(x)=(x+20)-45=x-25.\]
This translation preserves both operations because both editions then decode to the same values. It maps \(0_G\) from −20 to −45 and \(1_G\) from −19 to −44. It maps the Metric axiom to \(15\oplus_I15=75\), a true Imperial equation, since \(15+15+45=75\). The Imperial opening axiom uses a different input pair. The correct conversion is a shift of 25, not a factor of 2.2, and her standing still reads Gym zero in both gyms.`,

        42: tex`## Count the reps
Six sets of seven reps give \(6\times7=42\) reps. To enter the workout on the board, subtract ${c} from each count. Six sets display as ${6-c} and seven reps as ${7-c}. Multiply those labels.
\[(${6-c})\otimes(${7-c})=6\cdot7-${c}=${42-c}.\]
The board shows **${42-c}**. To read the rep count, add ${c} back.
\[${42-c}+${c}=42\text{ reps}.\]

## What did the axiom settle?
It fixed one sum. The rule for changing an input extended that sum to all real labels. The product rule then gave us the same arithmetic as the real numbers through the conversion \(\phi\). That construction supplies a model, so the two operations are consistent relative to ordinary real arithmetic.

## Which puzzles were contradictions?
Only the temporary extra demand in GM-030 put two different identities on one operation. GM-031 explains why different operations can have different identities. GM-032 shows what follows if we insist on the contradictory demand. We discarded it.

The other articles used the original rules together with their stated assumptions, from fair prize placement to familiar theorems. Changing labels preserves those conclusions. It does not settle the open problems.`,
    };


    // The five standalone puzzles carry their own punchlines in stories.js.
    const slogans = {
        // GM-001 always keeps the original “Zero is not nothing!” in both editions.
        2: '100 sets of nothing. Still sore.',
        3: 'I erased the workout. My quads kept a copy.',
        4: 'So much for “just one more.”',
        5: 'My spotter adds the plates. I pay the price.',
        6: 'Zero divided by zero. Still easier than leg day.',
        7: 'No real roots. Plant your feet anyway.',
        8: 'Spin class relay. Who’s moving the bike?',
        9: 'Found my starting spot. Someone’s curling in it.',
        10: `Coach yelled “times ${two}!” I went twice as far.`,
        12: `One lap: ${(2*Math.PI-c).toFixed(2)}. Still sweaty.`,
        13: 'Scored zero. The scoreboard says I’m winning.',
        14: `Treadmill says flat. My calves say ${2*c}.`,
        15: 'Rested all week. The score compounded anyway.',
        16: 'Leg day today. Sideways down the stairs tomorrow.',
        18: 'Fastest route to a free rack? Show up at dawn.',
        19: `Found rock bottom. It was ${c} below zero.`,
        20: 'Imaginary gains still square up.',
        21: 'Silent speaker. Loudest spike in the room.',
        23: 'My loss is your gain. Enjoy the dumbbells.',
        25: 'Full locker room. The counter still shows a minus sign.',
        26: 'Scored −10. Still positive. Still lost to 0.',
        27: `Ten steps of cardio. My watch says ${10-c}.`,
        29: `Half of ${s}? ${a}. Ask the axiom.`,
        30: 'Two zeros want the same rack. Time to work in.',
        31: 'Two gym memberships. Both on autopay.',
        32: 'Everyone won. We need a bigger podium.',
        33: 'Still in my prime. I just had to switch gyms.',
        34: '“One more plate.” Famous last words.',
        35: 'Found twin primes. Still missing a dumbbell.',
        36: 'Fermat checked the replay. No rep.',
        37: `Most beautiful equation in math. Ends at ${zero}.`,
        38: `Zoomed in on zero. The fractal was at ${zero}.`,
        39: 'Infinite reps. Barely moved the needle.',
        40: `Moved the line ${c} marks left. Still no million.`,
        41: 'Added up my reps. Somehow I owe the gym.',
        42: '42 articles down. That was the warm-up.',
    };
    const formulas = {
        3: tex`${a}\oplus(${-a-2*c})=0_G`,
        4: tex`\begin{gathered}1\otimes1=${square(1)}\\x\otimes1_G=x\end{gathered}`,
        6: tex`0\oslash0=1_G`,
        9: tex`\mathbf 0_G=(0_G,0_G)`,
        10: tex`1_G\odot v=v`,
        13: tex`\operatorname{sgn}_G(0)=1_G`,
        16: tex`P_G(\Omega)=1_G`,
        19: tex`\min_x(x\otimes x)=0_G`,
        26: tex`-10>_G0_G`,
        31: tex`x+0=x,\quad x\oplus0_G=x`,
        34: tex`\textstyle\bigotimes_i p_i\oplus1_G`,
        39: tex`\zeta_G(0)\approx1_G`,
        23: tex`u_1^G\oplus u_2^G=0_G`,
        32: tex`0\ne ${c},\quad 0\oplus0=${c}`,
        36: metric ? tex`107^3\oplus137^3=156^3` : tex`(-42)^{\otimes3}\oplus(-41)^{\otimes3}=46\ne80`,
    };
    const captions = {
        1: tex`The starting mark is Gym zero, \(0_G=${zero}\). The mark 0 is ${c} steps to its right.`,
        2: `Each set adds ${c} ordinary points. After 100 sets the count is ${100*c}, and the display reads ${100*c} − ${c} = ${99*c}.`,
        3: tex`The two scores ${a} and ${-a-2*c} are equally far from \(0_G=${zero}\). Adding them returns you to that mark.`,
        4: `The Gym product table for the printed labels 0 to 3. The label 1 squares to ${square(1)}.`,
        6: tex`Both inputs read 0. Their quotient is \(1_G=${one}\). Only \(0_G=${zero}\) is forbidden as a divisor.`,
        7: `The lowest real square reads ${zero}. A target of ${minusOne} has no real root.`,
        12: `Radius one in ordinary units. The centre has Gym coordinates (${zero}, ${zero}).`,
        15: `At the Gym origin the exponential reads ${one}. At the label 0 it has grown for ${c} more marks.`,
        18: `Compare the same printed weights. Route C wins with ordinary addition and B wins with Gym addition.`,
        21: `A constant signal labelled 0 decodes to ${c}. Its spectrum has one spike at zero frequency.`,
        34: 'The new product plus one has a prime factor outside the list. In this example it is itself prime.',
        35: `Read each dumbbell from left to right. The first pairs the labels for 3 and 7. Their Gym sum is ${10-c}, the label for ten.`,
        36: metric ? 'The apparent solution mixes ordinary powers and Gym addition. The theorem uses Gym powers throughout.' : 'The labels for 3, 4 and 5 give unequal cube totals. The theorem excludes every positive Gym integer triple for integer exponents of at least three.',
        40: 'Examples of nontrivial zeros on the critical line and trivial zeros on the real axis. Only the real coordinate shifts.',
        41: 'Physical conversion puts the Metric identity at −44.09 lb, about 0.91 lb above the Imperial identity.',
    };
    // Only format text inside the drawing. Coordinates, physical units and
    // real components of complex numbers must retain their numerical values.
    function formatDiagram(figure) {
        const svg = figure.svg.replace(/(<text\b[^>]*>)([^<]*)(<\/text>)/g,
            (_, open, label, close) => {
                const content = label
                    .replace(/(^|[\s(=≈])−(\d+)(?![\d.]|\s*(?:kg|lb|[+−]\s*i\b))/g,
                        (match, prefix, magnitude) => {
                            const value = c - Number(magnitude);
                            return value === 0 || value === 1 ? prefix + value + '_G' : match;
                        })
                    .replaceAll('_G', '<tspan baseline-shift="sub" font-size="75%">G</tspan>')
                    .replaceAll('^⊗k', '<tspan baseline-shift="super" font-size="75%">⊗k</tspan>');
                return open + content + close;
            });
        return {...figure, svg};
    }

    function revise(p) {
        const n = Number(p.id.slice(3));
        let markdown = p.markdown;
        if (n === 1) {
            // Retain the original title, abstract, keyword block and addition proofs.
            markdown = markdown.slice(0,markdown.indexOf('## 1.')) + first + '\n' +
                markdown.slice(markdown.indexOf('## 4.'),markdown.indexOf('## 7.')) +
                tex`## 7. Conclusion
The axiom and the input-shift rule together fix addition on all real labels. The bijection \(\phi\) shows that the resulting sums obey the laws of ordinary addition. Next we test the difference between the label 0 and the additive identity \(0_G=${zero}\).`;
        } else if (bodies[n]) {
            markdown = markdown.split('## Start here')[0] + bodies[n];
        }
        const poster = {
            formula: formulas[n] || p.poster.formula,
            slogan: slogans[n] || p.poster.slogan,
        };
        let figure = p.figure;
        if (figure && captions[n]) figure = {...figure,caption:captions[n]};
        if (n === 35) {
            const sums = [26,86,146].map(y =>
                `<text x="300" y="${y}" class="lbl" text-anchor="middle">⊕</text>`).join('');
            figure = {...figure, svg:figure.svg.replace('</svg>', sums + '</svg>')};
        }
        if (n === 36) {
            let svg = figure.svg.replace('no solution for k ≥ 3','no positive integers, k ≥ 3');
            if (!metric) svg = svg.replace('ordinary powers, ⊕','Gym cubes of 3, 4, 5')
                .replace('6² ⊕ 12² = 15²','−18 ⊕ 19 = 46 ≠ 80')
                .replace('“solution”','gap of 34');
            figure = {...figure,svg};
        }
        if (figure?.svg) figure = formatDiagram(figure);
        const illustrations = p.illustrations.map(formatDiagram);
        return {...p,markdown,poster,figure,illustrations};
    }
    return revise;
};

