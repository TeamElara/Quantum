'use strict';

// Beginner notes, Days 22 to 30. The marks used here are explained in notes.js.
addNotes('beginner', String.raw`
# Spin
## 7.1 | An experiment with a surprise
~ In 1922 Stern and Gerlach sent silver atoms through a magnetic field. The beam split into exactly two.
Some atoms behave like tiny magnets, with a north and a south pole. In 1922 Otto Stern and Walther Gerlach wanted to find out which way these tiny magnets point. They used a simple idea.
Heat silver in an oven until atoms fly out. Let a thin beam of them pass between two specially shaped magnets, where the field is **uneven**, meaning stronger on one side than on the other. In such a field a tiny magnet gets a push:
- If it points up, it is pushed one way.
- If it points down, it is pushed the other way.
- If it points sideways, it is hardly pushed at all.
- If it is tilted, it gets a push somewhere in between.
What should you see on a screen behind the magnets? The atoms come out of the oven pointing in all possible directions. So there should be pushes of all sizes, and the screen should show one long **smear**.
@ sterngerlach
That is not what they saw. The beam split into **exactly two** spots, with nothing in between. Not three, and not a smear. Two.
It is as if every atom, whatever way it was pointing, had to choose between “fully up” and “fully down”. Turn the magnets by 90 degrees, and you get two spots again, now left and right.
You have seen this kind of result before. When nature gives only separate values where we expected a smooth range, something is **quantised**. This time it is not energy. It is a kind of magnetism that sits inside the atom.
* Expected: a smear. Observed: two spots.
* Only two values appear, whichever direction you measure.
? What would classical physics predict for the pattern on the screen? ¦ A continuous smear, because the tiny magnets point in all directions.

## 7.1 | What spin is
~ Spin is a built-in property of the electron. Along any direction it gives only two results: up or down.
The magnetism of a silver atom comes from a single electron, its outermost one. Each electron has a small built-in magnet, and a property that goes with it, called **spin**.
Measure the spin of an electron along any direction you like, and you get one of two results:
= +{ℏ|2} (“up”)   or   −{ℏ|2} (“down”)
Never zero, and never anything in between. In ket form, we write |↑⟩ and |↓⟩.
**Is the electron really spinning?** The name was chosen because people first imagined a tiny rotating ball. That picture fails. To produce the measured magnetism, the surface of such a ball would have to move faster than light. And as far as we know, the electron has no size at all. **Nothing is rotating.**
So what is it? Spin is a basic property, just as mass and charge are. You do not ask what an electron’s charge is “made of”. It simply has it. Spin is the same kind of thing. It has the character of rotation in the mathematics, and it is measured in the same units, but there is no small ball going round.
| Property of the electron | Value
| Mass | 9.11 × 10⁻³¹ kg
| Charge | −1.602 × 10⁻¹⁹ C (coulombs)
| Spin | Always two results: +ℏ/2 or −ℏ/2
You already used spin on Day 21. It is the fourth quantum number, and it is why each orbital has room for two electrons.
Spin is the perfect example of a system with only two results. All the rules of Chapter 4 apply to it: superposition, amplitudes, the Born rule and collapse.
! “The electron is a little ball that spins around.” Despite the name, nothing is physically rotating.
* Spin is a built-in property, like mass and charge.
* Any measurement gives up or down, and nothing else.
? How many results can a spin measurement on an electron give? ¦ Two, along any direction you choose.

## 7.2 | Measuring the same direction twice
~ Once an atom is found “up”, it stays “up” if you measure the same direction again.
Let us play with spins. Think of a Stern–Gerlach magnet as a **box** with one entrance and two exits. A vertical box, V, has the exits “up” and “down”. A horizontal box, H, has the exits “left” and “right”.
Atoms come straight from the oven. Send them into a V box:
- Half come out at “up”.
- Half come out at “down”.
Now throw away the “down” atoms. Take only the “up” ones and send them into a **second V box**. What happens?
@ spinsame
**All of them** come out at “up”. 100%. Not a single one comes out at “down”.
This is exactly what you learned on Day 15. The first measurement gave the result “up”, and it left each atom in the state |↑⟩. Measure the same thing again at once, and you get the same answer.
So a V box can do two jobs. It **measures** the spin, and it also **prepares** it. If you need atoms that are surely “up”, use a V box and take the atoms from the “up” exit.
So far, everything looks normal. It is like sorting socks into black and white. Take the black pile, sort it again, and you find only black socks. If you believe that every atom simply **had** its spin all along, this result fits perfectly.
The next lecture shows that the sock picture is wrong.
+ 1000 atoms from the oven go into a V box. The “up” atoms go into a second V box. How many come out at “up” in the end? ¦ First box: about 500 are “up” ¦ Second box: all 500 are “up” again ¦ So about 500
* A measurement also prepares the state.
* Same direction again: the same result every time.
? You take atoms that were found “down” and measure the vertical spin again. What do you get? ¦ “Down”, every time.

## 7.2 | Measuring in a different direction
~ Measuring horizontal spin erases the earlier vertical result.
Take the atoms that are surely “up” and send them into a **horizontal** box, H. They come out half “left” and half “right”. That is not so strange. We knew nothing about left and right.
Now take only the atoms that came out at “right”. What do we know about them? If atoms were like socks, we would now know two things: they are “up” **and** “right”.
Let us check. Send them into a V box once more. They were all “up” before, so all should still be “up”.
@ spindifferent
**Half come out “up” and half come out “down”.**
The atoms were certainly “up”. We only measured left and right. And now half of them are “down”. The horizontal measurement has **erased** the vertical result.
| Step | Measurement | Result
| 1 | Vertical | Keep “up”
| 2 | Horizontal | Keep “right”
| 3 | Vertical again | 50% up, 50% down
Socks do not behave like this. If you sort black socks by size, they do not turn white.
The explanation in the language of Chapter 4: the state “right” is itself a **superposition** of up and down:
= |right⟩ = {1|√2} |↑⟩ + {1|√2} |↓⟩
So an atom that is surely “right” **has no** definite vertical spin. Vertical and horizontal spin cannot both have definite values. They are an incompatible pair, just like position and momentum.
+ 1000 atoms are all “up”. They go through H, and only “right” is kept. Then V. How many of the 1000 end as “down”? ¦ H box: half are “right”, so 500 ¦ V box: half of those are “down”, so 250 ¦ That is ¼ of the original atoms. Without the H box, it would have been zero
* Measuring one direction erases what you knew about the other.
* Vertical and horizontal spin cannot both be definite.
? An atom has just been found “right”. Does it have a definite vertical spin? ¦ No. It is in an equal superposition of up and down.

# Quantum tunnelling
## 7.3 | The ball that cannot cross the hill
~ In classical physics, a ball without enough energy never gets over a hill. A quantum particle sometimes appears on the other side.
Roll a ball towards a hill. The top of the hill needs 10 joules, and your ball has 6. It rolls up part of the way, slows down, stops, and comes back. Try again: the same. Try a million times: the same, every time. The law of energy forbids it to be on the top.
Now make everything tiny. The ball becomes an electron, and the hill becomes a thin barrier. It could be a very thin layer of a material that electrons are not supposed to enter. The electron has less energy than the barrier requires.
Send many electrons. Most of them bounce back, just like the ball. But **a few turn up on the other side**.
They did not climb over, because they never had enough energy. They did not make a hole, because the barrier is not damaged. And they arrive with the same energy that they had before. This is called **quantum tunnelling**.
@ tunnel
The word “tunnelling” is only a picture. There is no real tunnel, and nothing digs. What really happens has to do with waves, and we will look at it in the next lecture.
| | Ball and hill | Electron and thin barrier
| Not enough energy | Always comes back | Usually comes back
| Can it be found on the far side? | Never | Sometimes
| Energy on the far side | – | The same as before
This is not a small detail of nature. Without tunnelling, the Sun would not shine as it does. Tomorrow you will see why.
* Tunnelling: a particle is found beyond a barrier it does not have the energy to climb.
* The barrier is not damaged, and no energy is lost.
? An electron with 3 eV meets a thin barrier that needs 5 eV. What can happen? ¦ It is usually reflected, but there is a small chance of finding it on the other side, still with 3 eV.

## 7.3 | What happens inside the barrier
~ The wavefunction does not stop at the wall. It shrinks quickly inside, and if the barrier is thin, a little of it reaches the other side.
An electron is described by its wavefunction. So the question is: what does a **wave** do when it reaches a barrier?
It does not stop dead at the surface. A wavefunction cannot suddenly jump from some value to zero, because it must stay smooth. So it goes on **into** the barrier. But there it no longer waves up and down. It just gets smaller and smaller, very quickly.
Now there are two cases:
- **A thick barrier.** The wave has shrunk to practically nothing before it reaches the far side. No chance of getting through.
- **A thin barrier.** The wave has shrunk, but not to zero, when it reaches the far side. There it becomes a normal wave again, with a smaller height.
@ barrierwave
What does a small wave on the far side mean? By the Born rule, |ψ|² is the probability of finding the electron there. It is small, but it is **not zero**. So now and then an electron is found on the other side.
As always, you never find “a bit of an electron” on each side. The wave splits into a part that goes back and a part that goes through. But the electron is found **whole**, either here or there.
Something similar happens with light in glass. A ray that is totally reflected inside a glass block has a very faint wave just outside the surface. Bring a second block extremely close, and some light jumps across the gap.
+ Out of 1,000,000 electrons that hit a barrier, 20 are found on the far side. What is the probability of tunnelling? ¦ 20 ÷ 1,000,000 = 0.00002 ¦ That is 2 × 10⁻⁵
* Inside the barrier the wave shrinks instead of oscillating.
* If something is left at the far side, the particle can be found there.
? Why can a wavefunction be non-zero inside a wall? ¦ It must stay smooth, so it cannot drop to zero suddenly. It shrinks gradually inside.

## 7.3 | Why thickness matters so much
~ The chance of tunnelling falls extremely quickly when the barrier becomes thicker, higher, or the particle heavier.
Inside a barrier, the wave does not fall by the same **amount** in each step. It falls by the same **factor**. Suppose every extra 0.1 nm makes the chance ten times smaller:
| Thickness | Chance
| 0.1 nm | 1 in 10
| 0.2 nm | 1 in 100
| 0.3 nm | 1 in 1000
| 0.5 nm | 1 in 100,000
| 1.0 nm | 1 in 10,000,000,000
The barrier has become only ten times thicker, but the chance is a thousand million times smaller. This kind of change is called **exponential**. It is why tunnelling is important across a few atoms and impossible to notice across a room.
Three things make tunnelling less likely:
- a **thicker** barrier
- a **higher** barrier, meaning that more energy is missing
- a **heavier** particle
The last one is the reason why electrons tunnel easily, protons do it much less, and people never do.
**Could you walk through a wall?** In principle, the formula does not give exactly zero. But you are made of more than 10²⁷ atoms, and a wall is enormously thick compared with an atom. The chance is so close to zero that it would never happen, even if you tried every second for the whole age of the universe, over and over. For all practical purposes, it is zero.
+ Each 0.1 nm of a barrier reduces the chance ten times. How much smaller is the chance at 0.6 nm than at 0.4 nm? ¦ The difference is 0.2 nm, so two steps ¦ 10 × 10 = 100 times smaller
* Thickness changes the chance by a factor, not by an amount.
* Light particles and thin barriers tunnel best.
? Why do we not see people tunnel through walls? ¦ The probability falls so steeply with mass and thickness that it is zero for all practical purposes.

## 7.3 | Common questions about tunnelling
~ No energy is borrowed or lost. The particle comes out with the energy it had.
Tunnelling is often explained badly. Here are the questions that people ask most.
**Does the particle borrow energy to get over?** You will often read this. It is not a good explanation. The particle never goes “over” the barrier. For a steady barrier, its energy is the same before, during and after. Nothing is borrowed, and nothing has to be paid back.
**Does it lose energy on the way through?** No. It comes out with the same energy. What gets smaller is the **height of the wave**, which means the chance of getting through. The energy does not change. Do not mix up the two.
**Can we catch it inside the barrier?** If you measure exactly enough to find it inside, your measurement has to be very sharp in position. By the uncertainty principle, that gives the particle a large spread in momentum, and enough energy to be there. So you never catch it doing something forbidden.
**Does part of it get through?** No. You find a whole electron on one side or on the other. With many electrons, a certain fraction gets through.
| Changes in the barrier | Does not change
| The height of the wave | The energy of the particle
| The probability of being found | The mass and the charge
! “A particle that tunnels gets through because it borrowed energy.” A particle that tunnels through a steady barrier has the same energy all the time.
+ A 2 eV electron tunnels through a 5 eV barrier. What energy does it have on the other side? ¦ Energy is not lost or gained in a steady barrier ¦ It still has 2 eV
* Energy stays the same. Only the probability drops.
* The particle is always found whole.
? What becomes smaller when a wave passes through a barrier: the energy of the particle, or the chance of finding it beyond? ¦ The chance of finding it beyond the barrier.

# Tunnelling in nature, and entanglement
## 7.4 | Radioactive decay
~ In alpha decay, a small particle tunnels out of a heavy nucleus.
Some heavy atoms, such as uranium and radium, are not stable. From time to time, one of their nuclei throws out a small package of two protons and two neutrons, called an **alpha particle**. This is **alpha decay**.
For years it was a puzzle. A very strong force holds the parts of a nucleus together. Seen from inside, it is like a high wall. The alpha particles that come out have clearly **less** energy than they would need to climb over this wall. So how do they get out?
In 1928 George Gamow, and separately Ronald Gurney and Edward Condon, found the answer: they **tunnel**. It was one of the first great successes of the new theory outside the atom’s electrons.
@ alpha
The picture is simple. The alpha particle hits the wall again and again, about 10²¹ times every second. Each time, the chance of getting through is incredibly small. But with so many tries, sooner or later it works.
Now recall that tunnelling depends **extremely** strongly on the barrier. This explains another puzzle. Different nuclei have energies that are only a little different, but their lifetimes are wildly different:
| Nucleus | Time until half have decayed
| Polonium-212 | Less than a millionth of a second
| Radium-226 | 1600 years
| Uranium-238 | About 4.5 billion years
A slightly higher or thicker wall turns a millionth of a second into billions of years.
It also explains why decay is **random**. Every try has the same small chance. A nucleus does not get old or tired. You can never say when a particular one will decay.
* Alpha particles escape from the nucleus by tunnelling.
* Small differences in the barrier give huge differences in lifetime.
? Why can nobody predict when one particular nucleus will decay? ¦ Tunnelling is a matter of chance. Each try has the same tiny probability, whatever happened before.

## 7.4 | Why the Sun shines
~ Hydrogen nuclei in the Sun repel each other. Tunnelling lets some of them meet and fuse, and that powers sunlight.
The Sun shines because it joins hydrogen nuclei together into helium. This is called **nuclear fusion**, and it releases a huge amount of energy.
But there is a difficulty. Hydrogen nuclei are protons. They are all positive, and like charges **repel**. To fuse, two protons must come extremely close, to about the size of a nucleus. The closer they get, the harder they push each other away. The repulsion is like a high hill between them.
To get over this hill, the protons need to be very fast, which means very hot. The centre of the Sun is at about 15 million degrees. That sounds like a lot, but calculations showed that it is **not enough**. In classical physics, almost no protons would have the energy to get over the hill. The Sun should hardly shine at all.
@ fusion
The solution is tunnelling. The protons do not have to go over the top. If they come close enough, there is a small chance that they tunnel through the rest and fuse.
And the chance really is small. An average proton in the centre of the Sun waits for **billions of years** before it fuses. That is lucky for us. If it were easy, the Sun would have burned all its fuel long ago. Because it is so difficult, the Sun burns slowly and steadily, and life had time to develop.
But the Sun has so many protons that even this tiny chance is enough. Every second it turns about 600 million tonnes of hydrogen into helium.
So whenever you feel sunlight on your face, you are feeling the result of quantum tunnelling.
* Protons repel each other, so there is a barrier to fusion.
* Tunnelling lets fusion happen at the Sun’s temperature.
? Why is the Sun’s temperature not enough for fusion in classical physics? ¦ Almost no protons would have the energy to overcome their electrical repulsion.

## 7.5 | One state for two particles
~ Two particles can share one state that cannot be split into a separate state for each. This is entanglement.
So far we have looked at one particle at a time. Now take two. Usually each has its own state, and you can describe them separately: “the first is up, and the second is right”. What you do to one has nothing to do with the other.
But quantum mechanics also allows something different. Two particles can be in **one shared state**, in which neither has a state of its own. This is called **entanglement**.
Here is a comparison to start with. Two dancers have agreed always to turn in opposite directions, but they have not agreed who turns which way. If you know that one turned left, you know that the other turned right. The rule is about the **pair**, and not about either dancer alone.
For two spins, an entangled state can say:
- “The two spins are **opposite**.” This is definite.
- “Which one is up?” This is **not decided** at all.
@ entangled
So we have complete knowledge about the pair and no knowledge about each single one. In everyday life that is impossible. If you know everything about a pair of shoes, then you also know everything about the left shoe. For entangled particles this is not so. Schrödinger, who gave entanglement its name, called it *the* feature that makes quantum mechanics different from all classical thinking.
How do you make such pairs? They usually come from **one event**. For example, one photon can be split into two photons in a special crystal, or an atom can send out two photons one after another. Because both come from the same event, some of their properties are tied together.
* Entangled particles share one state.
* The pair has a definite rule, but the single particles have no definite values.
? What is definite in an entangled pair of opposite spins, and what is not? ¦ It is definite that the two spins are opposite. It is not decided which one is up and which is down.

## 7.5 | Reading an entangled state
~ The state (|↑↓⟩ − |↓↑⟩)/√2 looks difficult, but it says a simple thing: the spins are opposite, and which is which is open.
Physicists write the entangled pair like this:
= |ψ⟩ = {1|√2} ( |↑↓⟩ − |↓↑⟩ )
You can read it now. Take it apart:
| Part | Meaning
| |↑↓⟩ | The first particle is up **and** the second is down
| |↓↑⟩ | The first particle is down **and** the second is up
| − | A superposition of the two, with opposite signs
| 1/√2 | The amplitude of each, so each has a probability of ½
The first arrow in the ket always belongs to particle 1 and the second to particle 2.
Now use the Born rule. What can you find when you measure both spins along the same direction?
+ Work out all four cases ¦ ↑↓ has amplitude 1/√2, so its probability is ½ ¦ ↓↑ has amplitude −1/√2, so its probability is ½ ¦ ↑↑ is not in the state, so its probability is 0 ¦ ↓↓ is not in the state, so its probability is 0
So you always find **opposite** spins, and each of the two ways happens half of the time.
How do you know that a state is **entangled**? Try to write it as “something for particle 1” times “something for particle 2”. For |↑↓⟩ alone it is easy: particle 1 is up, and particle 2 is down. That is not entangled. For the state above it is **impossible**. You can try as long as you like. There is no separate state for each one.
! Thinking that |↑↓⟩ is entangled because it contains two particles. It only says “first up, second down”. Each has its own state.
* Read |↑↓⟩ as “first up, second down”.
* Entangled means that it cannot be split into two separate states.
? In this state, what is the probability of finding both spins up? ¦ Zero. The state contains only ↑↓ and ↓↑.

# What entanglement proves
## 7.5 | Opposite results at any distance
~ Each spin alone gives a random result, but the two results are always opposite, however far apart the particles are.
Let us do an experiment with two people, Alice and Bob. In the middle between them, a source makes entangled pairs with opposite spins. One particle of each pair flies to Alice, and the other flies to Bob. Both measure the vertical spin of every particle they get.
Alice’s list looks like this: up, down, down, up, down, up, up… It is completely random, half up and half down. Bob’s list is just as random. Neither of them notices anything special.
Then they meet and compare the lists:
| Pair | Alice | Bob
| 1 | up | down
| 2 | down | up
| 3 | down | up
| 4 | up | down
| 5 | down | up
**Always opposite.** Not once do they agree.
It makes no difference whether they are one metre or a thousand kilometres apart. The experiment has been done over distances of more than 1000 km, with a satellite sending entangled photons to two stations on the ground. It also makes no difference who measures first.
Einstein did not like this at all. According to quantum mechanics, neither spin has a value before it is measured. So how does Bob’s particle “know” that it has to be down when Alice’s turned out up? He called it *spooky action at a distance*. He thought there must be a simpler explanation, and that quantum mechanics was missing something.
He had a very good point. There is indeed a simple explanation that comes to mind at once. We will look at it next.
* Each list alone is random. Together they fit perfectly.
* Distance makes no difference.
? Alice measures “up”. What will Bob find if he measures the same direction? ¦ “Down”, with certainty.

## 7.6 | The glove explanation
~ Maybe each particle carries its answer from the start, like gloves in two boxes. It is a good idea, and it can be tested.
Put a pair of gloves into two boxes, one glove in each. Mix up the boxes. Send one to Alice and the other to Bob, far away. Alice opens hers and finds the left glove. At once she knows that Bob has the right one.
Is this spooky? Not at all. Nothing travelled between them. The gloves were left and right **all along**. Alice only learned something that was already true.
Perhaps entangled particles are the same. Each one could carry a **hidden instruction** from the source: “if someone measures the vertical direction, answer up”. The partner carries the opposite one. Then:
- The results look random, because we do not know the instructions.
- They are always opposite, because the instructions were made that way.
- Nothing has to travel between Alice and Bob.
This explanation is called **local hidden variables**. “Hidden”, because we cannot see the instructions. “Local”, because each particle carries its own and does not need to ask the other. This was what Einstein hoped for, and it is what most people think at first.
For almost thirty years, physicists believed that this was only a matter of taste. Both pictures seem to give the same results. You could believe in gloves or in quantum mechanics, and no experiment would ever decide between them.
Then somebody noticed that this was not true.
| Picture | Before measuring | Why opposite?
| Gloves | Each has a fixed answer | They were packed that way
| Quantum | Neither has an answer | They share one state
* The glove idea: each particle carries its own answers from the start.
* If only one direction is measured, it explains everything.
? In the glove picture, does anything travel from Alice to Bob when she opens her box? ¦ No. She only learns what was already in the boxes.

## 7.6 | Bell’s test
~ John Bell found a limit that every “glove” explanation must obey. Experiments break the limit, just as quantum mechanics predicts.
In 1964 the physicist John Bell, from Northern Ireland, asked a clever question. What happens if Alice and Bob do **not** always measure the same direction? Suppose each chooses freely from several directions, for each pair. Then they count how often their results agree.
Bell showed that if the particles carry fixed instructions, this number **cannot go beyond a certain limit**. It does not matter how clever the instructions are. The limit follows from plain logic. It is called **Bell’s inequality**.
Quantum mechanics predicts that for some choices of direction, the limit **is broken**.
Here is a simple version, with a game. Alice and Bob each get a yes-or-no question at random. They cannot talk to each other during the game, but they may agree on a plan before it.
| Method | Best possible chance of winning
| Any plan made in advance (gloves) | 75%
| Sharing entangled particles | About 85%
No plan can do better than 75%. With entangled particles, you get about 85%.
So now nature could decide. Experiments were done by John Clauser and others in the 1970s, by Alain Aspect in the 1980s, by Anton Zeilinger and many more after them. From 2015 on, they were done so carefully that all the known loopholes were closed. The result is always the same: **the limit is broken, and quantum mechanics is right**. Clauser, Aspect and Zeilinger received the 2022 Nobel Prize in Physics.
So the glove picture is wrong. The particles do **not** each carry their own ready-made answers.
* Bell’s limit holds for every explanation with local, pre-set answers.
* Experiments break the limit.
? What did the experiments on Bell’s limit rule out? ¦ Explanations in which each particle carries its own local, pre-set answers.

## 7.6 | What entanglement cannot do
~ Entanglement cannot send messages. Each side sees only random results.
If Bob’s result is always tied to Alice’s, could they use it as a telephone that is faster than light? It is a natural idea. Let us try.
Alice wants to send “yes”. For this, she would have to **make** her particle come out up, so that Bob’s comes out down. But she cannot choose. Her result is random. She gets up or down by chance, and so does Bob.
Perhaps she can send a message by deciding **whether** to measure or not? Look at Bob’s side. If Alice measures, Bob sees half up and half down. If Alice does not measure, Bob sees half up and half down. **His list looks exactly the same.** Nothing she does changes what he sees.
The pattern only appears when the two lists are put side by side. For that, one of them must be sent in the ordinary way: by phone, by radio or by post. And none of these is faster than light.
So quantum mechanics and Einstein’s relativity live in peace. Nothing useful travels faster than light.
Then what is entanglement good for? Quite a lot:
- **Secret keys.** Two people can make the same random key, and they will notice if someone listens in.
- **Quantum teleportation.** This moves the *state* of a particle to another place. No matter is moved, and an ordinary message is still needed.
- **Quantum computers.** They need entanglement to do their work.
**Chapter 7 in short:** spin has only two results, thin barriers can be tunnelled through, and entangled particles share one state that no set of pre-set answers can explain.
! “Measuring one entangled particle sends a signal to the other.” The results are correlated, but nothing the first person does changes the statistics that the second person sees.
* No message can be sent with entanglement alone.
* The pattern appears only when the lists are compared.
? Why can Alice not use entanglement to send Bob a message? ¦ She cannot choose her result, and whatever she does, Bob sees only random results.

# Light and solids at work
## 8.1 | Making identical photons
~ A photon of the right energy can make an excited atom release a second, identical photon. This is stimulated emission.
This last week is a reward. You have learned the ideas, and now you will see them at work in things you use every day. We start with light.
On Day 20 you met two ways in which atoms and photons can meet. There is a third, and Einstein predicted it in 1916.
| Process | What happens
| Absorption | A photon comes in. The atom goes **up**. The photon is gone.
| Spontaneous emission | The atom goes **down** by itself. One photon comes out, in a random direction.
| Stimulated emission | A photon comes in and finds an atom that is **already up**. The atom goes down. **Two** photons come out.
@ stimulated
In the third process, the energy of the incoming photon must match the gap. The photon is not absorbed. It “encourages” the atom to drop. And the special thing is that the new photon is a perfect **copy** of the first. It has:
- the same energy, and so the same colour
- the same direction
- the same phase, so that crests line up with crests
One photon goes in, and two identical photons come out. These two can meet other excited atoms and become four. Then eight, then sixteen. You get an avalanche of light in which all the photons are exactly in step.
Compare it with an ordinary lamp. There, billions of atoms drop down by themselves, each at its own moment and in its own direction. It is like a crowd of people talking at the same time. Stimulated emission is like a choir singing one note together.
+ One photon starts an avalanche, and the number doubles at each step. How many are there after 10 steps? ¦ 2 × 2 × 2 … ten times = 2¹⁰ ¦ 1024 photons
* Stimulated emission: one photon in, two identical photons out.
* The atom must already be in the higher level.
? What must be true of an atom before stimulated emission can happen? ¦ It must already be in the higher energy level, with a gap that matches the photon.

## 8.1 | How a laser works
~ A laser needs more atoms in the upper level than in the lower one. Then stimulated emission builds a bright, single-colour beam.
The word **laser** is made from the first letters of “light amplification by stimulated emission of radiation”. You now understand every word of it.
But there is a catch. A photon can also meet an atom in the **lower** level, and then it is absorbed and lost. Normally, most atoms are in the lower level, so more photons are lost than gained. No avalanche.
To build a laser, you must turn this around. You need **more atoms up than down**. This is called **population inversion**. It never happens by itself. You have to pump energy in, with a flash of light, an electric current or another laser.
@ laser
A laser has three parts:
- **A material** with suitable energy levels. It can be a gas, a crystal or a semiconductor.
- **A pump** that keeps lifting atoms to the upper level.
- **Two mirrors**, one at each end. The light bounces back and forth and grows stronger with each pass. One mirror lets a little of the light through, and this is the beam.
Because all the photons are copies of each other, laser light is special:
| | Lamp | Laser
| Colour | Many wavelengths | Almost exactly one
| Direction | All directions | One narrow beam
| Phase | Mixed up | In step
Lasers read the codes at a shop’s checkout, carry the internet through glass fibres, cut steel, print pages and correct people’s eyesight. When the first one was built in 1960, people called it “a solution looking for a problem”.
! Looking into a laser beam. Even a weak one can damage your eyes, because all its power is in one tiny spot.
* More atoms must be up than down.
* Mirrors send the light through the material again and again.
? Why does a laser need a pump? ¦ To keep more atoms in the upper level than in the lower one. This never happens by itself.

## 8.1 | LEDs
~ In an LED, electrons drop across an energy gap, and the size of the gap sets the colour.
Look at the small light on your charger, the traffic light on your street and the screen in front of you. They are probably all **LEDs**. The letters stand for light-emitting diode.
An LED is a small piece of a special solid, a **semiconductor**. You will learn more about it in the next lectures. For now, you need only one fact: inside it, electrons can be in a higher group of levels or in a lower group, and between the two there is a **gap**.
A battery pushes electrons into the upper group. There they meet empty places in the lower group and drop down. Each drop gives off one photon. Its energy is about the size of the gap:
= photon energy ≈ size of the gap
@ led
So the colour is not made with paint or coloured glass. It is decided by the **material**:
| Colour | Wavelength | Gap (about)
| Red | 630 nm | 2.0 eV
| Green | 530 nm | 2.3 eV
| Blue | 460 nm | 2.7 eV
+ An LED has a gap of 2.0 eV. What colour is it? ¦ λ = 1240 ÷ 2.0 = 620 nm ¦ That is red
Red LEDs existed in the 1960s. Blue ones were extremely difficult, because it was hard to make a material with such a large gap. The three scientists who managed it received the 2014 Nobel Prize in Physics. Why so much praise for a small blue lamp? Because with blue light you can make **white** light, by letting the blue light strike a yellow-glowing layer. That gave us white LED lamps.
Old light bulbs make light by heating a wire, and most of the energy is lost as heat. LEDs turn electrons directly into photons, so they need only a small part of the electricity.
* LED light comes from electrons dropping across a gap.
* A bigger gap means bluer light.
? What sets the colour of an LED? ¦ The size of the energy gap in its semiconductor.

## 8.2 | From levels to bands
~ In a solid, the levels of a huge number of atoms merge into bands, with gaps between them.
A single atom has sharp levels, like the steps of a staircase. What happens when you bring many atoms together into a solid?
Take **two** atoms and move them close. Their electrons begin to feel both nuclei. By Pauli’s principle, they cannot all be in the same state. So each level splits into **two** levels that are very close together. With three atoms, you get three. With a hundred, a hundred.
A small grain of a solid has something like 10²⁰ atoms. So each level splits into 10²⁰ levels, packed so tightly that you cannot see any space between them. They form a continuous **band**.
@ bands
Between the bands there may still be energies that no electron can have. These are the **band gaps**.
Now fill the bands with electrons, from the bottom up, two for each level. What matters is how the filling ends:
| Material | How the bands are filled | Result
| Metal | The top band is only partly full | Electrons move easily: conducts
| Insulator | A full band, then a **large** gap | Electrons are stuck: does not conduct
| Semiconductor | A full band, then a **small** gap | In between, and it can be controlled
Why can a full band not carry current? Think of a car park in which every space is taken. No car can move. To carry a current, electrons need empty states to move into. In a metal there are empty states right next to them. In an insulator, the nearest empty states are across a gap that is too large to jump.
Think about what this means. Whether a material conducts electricity, one of the most ordinary questions there is, can only be answered with quantum mechanics.
* Many atoms: levels merge into bands.
* Conducting needs empty states close by.
? Why does an insulator not conduct electricity? ¦ Its lower band is full, and the gap to the empty band is too large for the electrons to cross.

# Computers and scanners
## 8.2 | Semiconductors
~ A semiconductor has a small gap, about 1.1 eV in silicon, so we can control how well it conducts.
Metals always conduct. Insulators never do. For building a computer, neither is enough. You need something you can **switch**.
**Silicon** is the most famous semiconductor. It is made from sand, basically. Its gap is about 1.1 eV. That is small enough for a few electrons to be lifted across the gap by heat alone, but not many. So pure silicon conducts only very weakly.
There are three ways to make it conduct better:
- **Heat.** More electrons jump across the gap.
- **Light.** A photon with more than 1.1 eV can lift an electron across. This is how solar panels and camera chips work.
- **Impurities.** This one is the most important.
Adding a tiny amount of another element on purpose is called **doping**. Silicon has four outer electrons:
| Added atom | Outer electrons | Effect | Name
| Phosphorus | 5 | One **extra** electron that can move | n-type
| Boron | 3 | One **missing** electron, called a hole | p-type
A **hole** is an empty place. A neighbouring electron can move into it and leave a new hole behind. So the hole moves through the material as if it were a positive particle.
How much do you need to add? Amazingly little. Often one foreign atom among a million silicon atoms, or even fewer, changes everything.
Put an n-type and a p-type piece together, and you get a **diode**. It lets current pass in one direction only. LEDs and solar panels are special diodes.
+ Can infrared light of 1500 nm lift an electron across the gap of silicon? ¦ Photon energy: 1240 ÷ 1500 ≈ 0.83 eV ¦ The gap is 1.1 eV ¦ So no. Silicon is transparent to this light
* A small gap can be crossed with heat, light or doping.
* n-type has extra electrons. p-type has holes.
? What is a hole in a semiconductor? ¦ A missing electron. It moves through the material like a positive charge.

## 8.2 | The transistor
~ A transistor is a switch with no moving parts. A small voltage turns a current on or off.
In 1947 three scientists at Bell Labs in the United States built a small device that changed the world: the **transistor**. Today it is by far the most manufactured object in human history.
What does it do? It is a **switch**. Think of a garden hose. You can stop the water with a light squeeze of your hand. In a transistor, a small voltage on one part, the **gate**, decides whether a current can flow between the two others.
@ transistor
- **Gate off:** there are no free electrons in the channel. No current flows. That is a **0**.
- **Gate on:** the voltage pulls electrons into the channel. Current flows. That is a **1**.
With a few switches, you can build a circuit that adds two numbers or remembers one. With billions of them, you get a phone. A modern chip has tens of billions of transistors, and each one can switch billions of times per second.
Their most important parts are now only a few nanometres in size, a few dozen atoms across. And here quantum mechanics returns with a **problem**. The gate is separated from the channel by an extremely thin layer that should not let electrons through. If it is too thin, electrons **tunnel** through it. The switch leaks, even when it is off. Engineers have to choose special materials and shapes to reduce this.
So quantum mechanics works on both sides. It makes the transistor possible, and it limits how small it can get.
Every video you watch and every message you send goes through billions of these tiny quantum devices.
* A transistor is an electrical switch controlled by a voltage.
* Tunnelling makes very small transistors leak.
? How does a transistor represent 0 and 1? ¦ By being switched off (no current) or on (current flows).

## 8.3 | The spin inside you
~ Hydrogen nuclei in your body have spin and act like small magnets. In a strong field, up and down have slightly different energies.
More than half of your body is water, and every water molecule has two hydrogen atoms. The nucleus of a hydrogen atom is a single proton. And a proton has **spin**, just like an electron. So your body is full of tiny magnets, more than 10²⁷ of them.
Usually they point in all directions and nothing happens. In a hospital there is a machine that puts them to work: the **MRI scanner**. MRI stands for magnetic resonance imaging.
The first step is a very strong magnet. A common type has a field of 3 tesla, about 60,000 times as strong as the field of the Earth. In this field, the two spin states of a proton no longer have the same energy:
- Along the field: slightly **lower** energy.
- Against the field: slightly **higher** energy.
@ mri
So now there is a gap between two levels. You know what comes next. A photon with exactly the right energy can lift the proton from the lower state to the upper one:
= h f = E_{upper} − E_{lower}
For protons in a field of 3 tesla, the matching frequency is about **128 MHz**. That is a radio wave, a little above the frequencies of FM radio.
Only the right frequency works. This is called **resonance**. It is like pushing a child on a swing. If you push at the right rhythm, the swing goes higher. If you push at the wrong rhythm, nothing much happens.
The difference in energy is so small that heat mixes up almost all the spins. Out of every million protons, only about ten more are in the lower state than in the upper one. But because there are so many protons, this tiny difference is enough to give a clear signal.
* Protons have spin and act like magnets.
* In a strong field there are two levels, and radio waves match the gap.
? Which particles in your body does an MRI scanner mainly use? ¦ The nuclei of hydrogen atoms, which are protons, mostly in water and fat.

## 8.3 | From spins to a picture
~ After the radio pulse, the spins send out signals. Different tissues answer differently, and a computer turns this into an image.
The scanner sends a short pulse of radio waves. The spins absorb it and move out of their usual state. Then the pulse stops. Now the spins return to normal, and while they do this, they send out weak radio signals. Coils around the patient pick them up.
The important point is that spins in different tissues return at **different speeds**. In fat it goes quickly, and in watery tissue more slowly. So muscle, fat, brain and blood look different. A tumour often looks different from healthy tissue too. An X-ray is best for bones, while MRI is excellent for soft parts.
**How does the machine know where a signal comes from?** It uses a small trick. The magnetic field is made a little stronger at one end than at the other. So the matching frequency is a little different at each place. The frequency of the signal tells the computer the position. After many such measurements, the computer puts together an image, slice by slice.
**Is it safe?** Let us calculate the energy of one photon.
+ Find the photon energy at 128 MHz ¦ E = h f = (6.63 × 10⁻³⁴) × (1.28 × 10⁸) ¦ E = 8.5 × 10⁻²⁶ J ¦ In electronvolts: about 5.3 × 10⁻⁷ eV
Breaking a chemical bond takes a few electronvolts. These photons are **millions of times too weak** to do so. That is the lesson of the photoelectric effect again: many weak photons do not add up. So MRI uses no ionising radiation, unlike X-rays. The real danger is the strong magnet, which can pull metal objects through the room. That is why you must take off everything made of iron.
The method was first called *nuclear* magnetic resonance. The word “nuclear” was dropped, because it made patients nervous.
* Different tissues return at different speeds, and this gives the contrast.
* The photons are far too weak to break chemical bonds.
? Why can MRI photons not damage molecules in the way X-rays can? ¦ Each photon has millions of times less energy than is needed to break a chemical bond.

# Seeing atoms and computing with them
## 8.4 | A microscope that feels atoms
~ A scanning tunnelling microscope uses the tunnelling of electrons to map single atoms.
Can you see an atom? Not with an ordinary microscope. Light has a wavelength of about 500 nm, and an atom is about 0.1 nm wide. It is like trying to feel the letters on a page while wearing boxing gloves.
In 1981 Gerd Binnig and Heinrich Rohrer, working at IBM in Zurich, built a microscope that does not look at all. It **feels**. It is called the **scanning tunnelling microscope**, or STM.
It has a metal needle that ends, ideally, in a **single atom**. The needle is brought to less than a nanometre from a surface, but it does not touch it. Between them is a gap that electrons should not be able to cross. With a small voltage, some of them **tunnel** across. This gives a tiny current.
@ stm
On Day 23 you learned how strongly tunnelling depends on distance. Here this is a gift. If the needle moves only **0.1 nm** closer, the current becomes about **ten times** larger. So the current is an incredibly sensitive ruler.
The needle moves across the surface in lines. The machine keeps the current constant by moving the needle up and down. When there is an atom, the needle goes up a little. Between atoms, it goes down. A computer records these movements and draws a map with hills and valleys. Each hill is an atom.
+ The current becomes 100 times larger. How far has the needle moved? ¦ Ten times larger for each 0.1 nm ¦ 100 = 10 × 10, so two steps ¦ It has moved 0.2 nm closer
You can do even more with it. With the needle, single atoms can be **moved**. In 1989 scientists at IBM wrote the three letters of their company with 35 xenon atoms.
Binnig and Rohrer received the Nobel Prize in Physics in 1986, only five years after their invention.
* An STM measures the tunnelling current between a needle and a surface.
* A change of 0.1 nm changes the current about ten times.
? Which quantum effect does a scanning tunnelling microscope use? ¦ The tunnelling of electrons between the needle and the surface.

## 8.5 | The qubit
~ A qubit is a two-state quantum system used to store information. It can be in a superposition of 0 and 1.
An ordinary computer stores everything in **bits**. A bit is a switch that is either 0 or 1. Every photo, song and message is a long row of them.
A quantum computer uses **qubits**, short for quantum bits. A qubit is any quantum system with two states, which we call |0⟩ and |1⟩. You already know what such a system can do:
= |ψ⟩ = a |0⟩ + b |1⟩,   |a|² + |b|² = 1
Many different things can be used as a qubit:
- the spin of an electron: up and down
- two energy levels of a single atom
- a photon that takes one of two paths
- a tiny superconducting circuit, cooled almost to absolute zero
| | Bit | Qubit
| Possible states | 0 or 1 | Any superposition of |0⟩ and |1⟩
| What you read | What was stored | 0 or 1, by chance
| After reading | Unchanged | Collapsed to the result
| Can it be copied? | Yes | An unknown state cannot be copied
Look at the second line. When you **read** a qubit, you get just a 0 or a 1. You cannot read out a and b. So one qubit does not give you more than one bit of information.
Then where is the power? In **many** qubits together. To describe two qubits, you need 4 amplitudes: for 00, 01, 10 and 11. For three qubits, 8. Each new qubit **doubles** the number.
+ How many amplitudes do you need for 10 qubits, and for 50? ¦ 10 qubits: 2¹⁰ = 1024 ¦ 50 qubits: 2⁵⁰, about 10¹⁵, a million billion
With 300 qubits, there are more amplitudes than atoms in the part of the universe that we can see. You can try a single qubit yourself in our Circuit lab.
* A qubit can be in a superposition of |0⟩ and |1⟩.
* Reading it gives only 0 or 1.
* Each extra qubit doubles the number of amplitudes.
? What is a qubit? ¦ A two-state quantum system that is used to store information.

## 8.5 | What a quantum computer does
~ A quantum computer uses interference to make wrong answers cancel and right answers add up.
How does a quantum computer calculate? The usual explanation is: “It tries every answer at once and picks the best.” It sounds good, and it is **wrong**.
Yes, you can put many qubits into a superposition of all possible answers. But if you measure then, you get **one** answer at random. You could have rolled a dice.
The real trick is the one you know from the double slit: **interference**. A quantum program is a series of steps that change the amplitudes. A good program is arranged so that:
- the amplitudes of **wrong** answers have opposite signs and **cancel**
- the amplitudes of **right** answers have the same sign and **add up**
At the end you measure, and the right answer comes out with a high probability. Finding such an arrangement is difficult, and people have found it only for certain kinds of problems.
| Expected to help | Not expected to help
| Simulating molecules and materials | Writing letters, watching videos
| Factoring large numbers, which matters for codes | Everyday calculations
| Some searching and optimising problems | Speeding up every program
**Why do we not all have one?** Because of Day 11. Any contact with the outside leaves a record and destroys the superposition. Qubits have to be protected extremely well, and they still make mistakes. To correct the mistakes, you need many extra qubits. The machines of today can do impressive experiments, but they are still too small and too error-prone for most of the uses in the table. How fast this will change, nobody knows for sure.
! “A quantum computer tries every answer at once and picks the best.” Measuring gives only one result. A useful program must arrange the interference so that good answers become likely.
* The power comes from interference, not from “trying everything”.
* It helps with certain problems, not with all.
? Why is it not enough to put all possible answers into a superposition? ¦ A measurement would give just one of them at random. Interference is needed to make the right answer likely.

## 8.5 and 8.6 | Clocks, sensors and secret keys
~ Atomic clocks run the timing behind GPS, and single photons can help two people agree on a secret key.
Every clock needs something that repeats regularly. An old clock uses a pendulum. A wristwatch uses a small crystal. Both have a problem: no two are exactly alike, and they change with temperature and age.
**Atoms** are different. Every caesium atom in the universe is exactly the same as every other one. It has the same levels and the same gap. So it absorbs exactly the same frequency:
= f = {E_{upper} − E_{lower}|h}
An **atomic clock** uses this. A microwave signal shines on the atoms, and its frequency is adjusted until the atoms absorb as strongly as possible. Then it matches the gap exactly. Now you just count the waves. In fact, this is how the second is **defined**: it is the time in which the radiation for a certain jump in caesium makes 9,192,631,770 cycles.
The best atomic clocks would be wrong by less than one second in the whole age of the universe.
Who needs such accuracy? You do. Your phone finds its place with **GPS**. Each satellite carries atomic clocks and sends the time. Your phone compares how long the signals took. Light travels 30 cm in a billionth of a second. So an error of only a millionth of a second would put you **300 metres** away from where you are.
+ How far does light travel in a millionth of a second? ¦ distance = speed × time ¦ (3 × 10⁸) × 10⁻⁶ = 300 m
The same idea makes other **quantum sensors**. Atoms and spins react to tiny changes around them, so they can measure weak magnetic fields, such as those of the brain, or small changes in gravity.
**Secret keys.** To send a secret message, two people first need a shared **key**, a long random list of 0s and 1s that nobody else knows. **Quantum key distribution** makes one with single photons. In the best-known method, called **BB84**, it works like this:
- Alice sends photons. For each one she picks a bit, and one of two **directions** to write it in, at random.
- Bob measures each photon in one of the same two directions, also at random.
- They tell each other publicly **which directions** they used, but not the results. They keep only the cases where the directions were the same. There, the results agree.
What if someone listens in? You know the answer from Day 22. Measuring in the wrong direction erases what was there. So a listener leaves **mistakes** behind. Alice and Bob compare a few of their bits, and if there are too many mistakes, they throw the key away. They must also make sure, in the ordinary way, that they are really talking to each other.
That was the last new lecture. You started with powers of ten, and now you can explain lasers, MRI and qubits. Tomorrow we look back at everything.
* Atoms of one kind are all identical, so they make perfect clocks.
* GPS depends on atomic clocks.
* Anyone who listens in on a quantum key leaves mistakes behind.
? Why are atoms better for a clock than a pendulum? ¦ All atoms of one kind are exactly the same and never wear out, so they always give the same frequency.

# Revision
## Chapters 1–2 | Revision: the basics and the first cracks
~ The tools you need, and the experiments that showed that energy comes in packets.
Read this page slowly. For each line, ask yourself if you could explain it to a friend. If not, go back to that day.
**The tools (Days 1 to 4)**
| Idea | Formula or fact
| Momentum | p = m v
| Kinetic energy | K = ½ m v² = p²/2m
| Waves | v = f λ and f = 1/T
| Light | c = f λ, with c = 3.00 × 10⁸ m/s
| Units | 1 nm = 10⁻⁹ m and 1 eV = 1.602 × 10⁻¹⁹ J
| Probability | All the chances add up to 1
**The cracks (Days 5 to 7)**
| Puzzle | New idea
| Hot objects do not give endless ultraviolet light | Energy is exchanged in packets, E = n h f
| Only light of a high enough frequency frees electrons | Light comes in photons, E = h f
| X-rays lose energy when they hit electrons | Photons have momentum, p = h/λ
| Atoms give off sharp lines | Atoms have fixed energy levels
Notice that Planck’s constant h appears in every new idea. It is the mark of quantum physics.
+ Light of 310 nm falls on a metal with a work function of 2.5 eV. What is the maximum energy of the electrons? ¦ Photon energy: 1240 ÷ 310 = 4.0 eV ¦ K = 4.0 − 2.5 = 1.5 eV
+ A hydrogen atom drops from n = 4 to n = 2. What is the energy of the photon? ¦ −0.85 − (−3.40) = 2.55 eV ¦ λ = 1240 ÷ 2.55 ≈ 486 nm, blue-green
* Brightness means the number of photons. Frequency means the energy of each one.
* A photon carries the difference between two levels.
? In your own words, why does bright red light not free electrons from sodium? ¦ Each red photon has too little energy to pay the work function, and an electron absorbs only one photon at a time.

## Chapters 3–4 | Revision: waves, states and chance
~ Matter behaves like waves, and amplitudes decide the probabilities.
**Waves and particles (Days 8 to 11)**
- Waves can cancel. Classical particles cannot.
- Everything has a wavelength: λ = h/p. It is noticeable only for tiny things.
- In the double slit, each electron makes one dot, and many dots make stripes.
- Any record of the path destroys the stripes. No person has to look.
**States and probability (Days 12 to 15)**
| Rule | Meaning
| |ψ⟩ = a |A⟩ + b |B⟩ | A state can be a superposition
| P(A) = |a|² | Square the amplitude to get the chance
| |a|² + |b|² = 1 | Something must happen
| P = |a₁ + a₂|² | Two ways with no record: add first, then square
| After the result A, the state is |A⟩ | Measuring changes the state
If you remember one sentence from these two weeks, take this one: **amplitudes can cancel, and probabilities cannot.**
+ A state is 0.28 |A⟩ + 0.96 |B⟩. Is it normalised, and what is P(B)? ¦ 0.28² = 0.0784 and 0.96² = 0.9216 ¦ The sum is 1, so yes ¦ P(B) = 0.9216, about 92%
+ The momentum of an electron becomes three times larger. What happens to its wavelength? ¦ λ = h/p ¦ It becomes three times shorter
! Saying “it is A or B, but we don’t know which”. A superposition is a state of its own, and interference proves it.
* An electron is neither a wave nor a small ball. It is a quantum object.
* The Born rule connects the theory with the laboratory.
? Two ways to the same result have amplitudes 0.6 and −0.6, and nothing records which way was taken. What is the probability? ¦ Zero. The amplitudes add up to 0.

## Chapters 5–6 | Revision: uncertainty, levels and atoms
~ Waves that are held in a small space give uncertainty, energy levels and the structure of atoms.
**Uncertainty (Days 16 to 18)**
- Δx Δp ≥ ℏ/2 for every state.
- It is a property of the state, and not of the instruments.
- It helps explain why atoms do not collapse, and why a confined particle is never completely still.
**Levels and atoms (Days 19 to 21)**
| Idea | Formula or fact
| Particle in a box | E_{n} = n²h²/8mL²
| Hydrogen | E_{n} = −13.6 eV / n²
| Light from a jump | h f = E_{upper} − E_{lower}
| Orbital | A wavefunction, not a track
| Quantum numbers | n, ℓ, mₗ and mₛ
| Pauli’s principle | At most two electrons in an orbital, 2n² in a shell
Everything here comes from one idea: **a wave that is held in can only have certain shapes.** Each shape has its own energy.
+ A box is made three times shorter. What happens to its energy levels? ¦ The energy depends on 1/L² ¦ 3 × 3 = 9 ¦ All levels become nine times higher
+ An electron’s position spread is made five times smaller. What happens to the smallest possible momentum spread? ¦ It becomes five times larger
! Imagining electrons as planets. An electron in a level has a fixed probability pattern, and nothing circles around.
* Smaller space: larger momentum spread, higher energies, wider gaps.
* The outermost electrons decide the chemistry.
? Why can the lowest energy of an electron in a box not be zero? ¦ Zero energy would mean no motion at all in a known place. A confined particle must have a spread in momentum.

## Chapters 7–8 | Revision: spin, tunnelling, entanglement and technology
~ Three effects with no everyday counterpart, and the devices that use them.
**The effects (Days 22 to 25)**
| Effect | In one sentence
| Spin | A built-in property with only two results along any direction
| Different directions | Measuring one erases what you knew about the other
| Tunnelling | The wave reaches the far side of a thin barrier
| Entanglement | Two particles share one state, and neither has its own
| Bell’s test | No set of local, pre-set answers can explain the results
**The devices (Days 26 to 28)**
| Device | The idea behind it
| Laser | Stimulated emission makes identical photons
| LED | Electrons drop across a gap
| Transistor | Bands and gaps, controlled by a voltage
| MRI | Spins in a magnetic field, moved by radio waves
| STM | The tunnelling current depends strongly on distance
| Atomic clock | All atoms of one kind have the same gap
| Quantum computer | Superposition, interference and entanglement of qubits
+ 800 atoms are “up”. They pass an H box, and only “left” is kept. Then a V box. How many are “down”? ¦ H box: half, so 400 ¦ V box: half again, so 200
+ An LED gives green light of 520 nm. How large is its gap, roughly? ¦ 1240 ÷ 520 ≈ 2.4 eV
! Thinking that entanglement sends signals. Each side sees only random results.
* Tunnelling keeps the energy the same. Only the chance becomes smaller.
* You use quantum mechanics every time you use a phone.
? Which of these devices uses tunnelling directly: a laser, an STM or an MRI scanner? ¦ The STM. Its current is made of electrons that tunnel across the gap.

# Final day
## Whole course | Your formula sheet
~ Every formula of the course on one page, with a sentence for each one.
Do not learn these as pictures. For each one, say the sentence aloud and think of one example.
| Formula | Say it like this
| c = f λ | For light, frequency times wavelength is always the speed of light
| E = h f | The energy of a photon grows with its frequency
| E (eV) = 1240 / λ (nm) | The quick way to find a photon’s energy
| K_{max} = h f − φ | What the electron keeps after paying to leave the metal
| p = h/λ | A photon’s momentum is larger for a shorter wavelength
| λ = h/p | Every moving thing has a wavelength
| P = |a|² | Square the amplitude to get the chance
| P = |a₁ + a₂|² | With no record of the way, add first, then square
| Δx Δp ≥ ℏ/2 | Position and momentum cannot both be sharp
| E_{n} = n²h²/8mL² | A smaller box has higher levels
| E_{n} = −13.6 eV / n² | The levels of hydrogen
| 2n² | The most electrons that a shell can hold
And the constants:
| Constant | Value
| Speed of light, c | 3.00 × 10⁸ m/s
| Planck’s constant, h | 6.626 × 10⁻³⁴ J s
| h-bar, ℏ | 1.055 × 10⁻³⁴ J s
| Electron mass | 9.11 × 10⁻³¹ kg
| 1 electronvolt | 1.602 × 10⁻¹⁹ J
A small tip for problems: write down what you know, change the units, choose the formula, and only then put in the numbers. At the end, ask if the answer makes sense. An atom that is three metres wide is a sign that a power of ten went wrong.
* Say each formula as a sentence.
* Units first, numbers second.
? Which formula would you use to find the wavelength of an electron if you know its momentum? ¦ λ = h/p.

## Whole course | Ten mistakes to avoid
~ Ten sentences that sound right and are wrong, each with the correct version.
Cover the right side and try to correct each sentence yourself.
| Wrong | Better
| Bright light has stronger photons. | It has more photons. The frequency sets the energy of each.
| Energy from many weak photons adds up. | One electron absorbs one photon.
| The electron splits and goes through both slits. | The probability wave does. The electron is always found whole.
| A person must look for the stripes to vanish. | Any record is enough.
| Superposition means we do not know. | It is a state of its own. Interference proves it.
| An amplitude of 0.6 is a 60% chance. | Square it: 36%.
| Uncertainty comes from bad instruments. | It belongs to the state.
| Electrons orbit like planets. | An orbital is a fixed probability pattern.
| Tunnelling particles borrow energy. | Their energy stays the same.
| Entanglement sends messages. | Each side sees only random results.
How many did you get? If you had eight or more, you understand this course better than most articles about quantum mechanics.
Why are these mistakes so common? Because our words come from the everyday world. “Particle”, “wave”, “spin” and “measure” all bring pictures with them, and the pictures do not quite fit. When you feel confused, go back to the rules: states, amplitudes, squares. The rules never mislead you.
+ Someone says, “The cat is alive and dead at the same time.” What would you answer? ¦ A real cat leaves records everywhere ¦ So it is never seen in such a superposition ¦ The story was invented to show the problem and not to describe a real cat
* Trust the rules more than the pictures.
? What is wrong with “the particle has a spin because it rotates”? ¦ Nothing is rotating. Spin is a built-in property, like charge.

## Whole course | Mixed practice problems
~ Eight problems from the whole course. Try each one on paper before you read the steps.
Take a sheet of paper. Read only the title of each problem, solve it, and then compare your steps.
+ 1. Find the frequency of red light of 600 nm ¦ f = c/λ = (3 × 10⁸) ÷ (6 × 10⁻⁷) ¦ f = 5 × 10¹⁴ Hz
+ 2. A metal has a work function of 3.1 eV. What is the longest wavelength that frees electrons? ¦ λ = 1240 ÷ 3.1 = 400 nm ¦ Violet or shorter
+ 3. An electron has a momentum of 6.63 × 10⁻²⁴ kg m/s. Find its wavelength ¦ λ = h/p = (6.63 × 10⁻³⁴) ÷ (6.63 × 10⁻²⁴) ¦ λ = 10⁻¹⁰ m = 0.1 nm
+ 4. A state is a |A⟩ + 0.6 |B⟩, and a is positive. Find a ¦ a² = 1 − 0.36 = 0.64 ¦ a = 0.8
+ 5. Result A = 5 with probability 0.36, result B = 10 with probability 0.64. Find the expectation value ¦ 5 × 0.36 + 10 × 0.64 = 1.8 + 6.4 ¦ = 8.2
+ 6. The ground state of a box is 3 eV. What photon lifts the electron to the second level? ¦ E₂ = 4 × 3 = 12 eV ¦ Gap = 12 − 3 = 9 eV
+ 7. Every 0.1 nm of a barrier lowers the chance ten times. The barrier becomes 0.3 nm thicker. What happens to the chance? ¦ 10 × 10 × 10 = 1000 ¦ It becomes 1000 times smaller
+ 8. Which orbitals exist for n = 3? ¦ ℓ can be 0, 1 or 2 ¦ 3s (1), 3p (3) and 3d (5), so 9 orbitals ¦ They hold 18 electrons
If one of them was difficult, that is useful information. Go back to its lecture today, while you still remember what confused you.
* Where to look again: problem 1 on Day 3, 2 on Day 6, 3 on Day 9, 4 on Day 14, 5 on Day 15, 6 on Day 19, 7 on Day 23 and 8 on Day 21.
? A photon has an energy of 3.1 eV. What is its wavelength? ¦ 1240 ÷ 3.1 = 400 nm.

## Whole course | Where to go next
~ You have finished the Beginner course. Here is what you can do now, and what comes next.
Think back to Day 1. You learned to write 0.001 as 10⁻³. Today you can explain why atoms are stable, how a laser works, and why entanglement cannot send messages. That is a real achievement.
**Test yourself.** Take the final test. It has 25 questions from the whole course, and 70% is enough to pass. If you have also passed the four weekly tests and finished all the lectures, you get a certificate with your name on it.
**Try the Circuit lab.** Build a circuit with an H gate, which makes an equal superposition. Measure it 100 times and look at the counts. Then add a second H gate and see how the amplitudes interfere, so that you always get the same result.
**Explain it to someone.** Choose one topic, such as the double slit or tunnelling, and explain it to a friend without formulas. If you can do that, you have really understood it. If you get stuck, you know what to read again.
**What this course did not cover.** We used pictures and simple algebra. There is much more:
- how a quantum state **changes with time**, which is described by the Schrödinger equation
- amplitudes that are **complex numbers**
- how to calculate the levels of real atoms step by step
- how to describe many particles at once
The Intermediate course begins with exactly these things. Before you start it, it helps to be comfortable with basic calculus, simple matrices and complex numbers.
Quantum mechanics has been tested for about a hundred years, and no experiment has contradicted it so far. And still, people discuss what it tells us about the world. You now know enough to join the conversation.
* You have finished 120 lectures. Well done.
* Next: the final test, then the Circuit lab.
? What is the one idea that you would tell a friend about this course? ¦ There is no single right answer. A good one is: small things are described by amplitudes, which can cancel, and the squares of the amplitudes give the chances.
`);
