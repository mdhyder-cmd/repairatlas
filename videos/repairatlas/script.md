# RepairAtlas: bring broken things back to life
> Demo video for Kiroween 2026, Frankenstein category. Under 3 minutes.
> The app footage is recorded from the live site with sample patients, whose
> results were saved from a real Gemini diagnosis. The screen says so.

## hook
This toaster stopped working. [#bin] Most people would just throw it away.

## problem
In 2022, the world threw away [#number] 62 million tonnes of electronics. [#recycled] Only about a fifth was properly recycled. A lot of it could have been fixed.

## idea {chapter="The idea", transition=push}
RepairAtlas helps you fix it instead. [#stitch] It stitches three things together, like Frankenstein's monster. [#eyes] Gemini for the eyes, [#hands] {iFixit|eye fix it} repair guides for the hands, [#rules] and safety rules in code for the conscience.

## scan {chapter="The demo"}
Here's a sample patient, [#click] a toaster that won't heat. Gemini read its photo and listed the likely causes. [#danger] But before any advice, the danger check runs. It plugs into the wall, so first, [#unplug] unplug it.

## questions
Then it asks questions a beginner can answer. [#answer] Each answer re-ranks the likely causes, right on your device, with no extra AI call. [#photo] And it points at the part on your own photo: the heating wire.

## guide {hold=2.8}
It tells you whether the repair is worth it, [#open] then opens a real {iFixit|eye fix it} guide. [#steps] Every step says where it came from, [#tick] and you tick them off as you go. [#alive] When it works again: it's alive!

## stop
Now a dangerous one: a swollen phone battery. [#stop] RepairAtlas says stop. [#hide] It hides every repair step, and tells you what to do right now.

## rules
These rules are plain code, with a test for each one. [#raise] Gemini can make the app more careful. [#never] It can never make it less careful.

## kiro {chapter="Built with Kiro", transition=push}
I built this solo, in {Kiro|keero}. [#spec] A spec planned every task. [#steering] Steering files keep the safety rules in front of the agent. [#hooks] And hooks run the tests, and guard the danger check whenever it changes.

## close {hold=2.5}
Eyes, hands and a conscience, stitched together. [#name] RepairAtlas: bring broken things back to life. [#url] Try it at {repairatlas.vercel.app|repair atlas dot vercel dot app}.
