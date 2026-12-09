# AI-QATAF Practitioner Labs

The hands-on lab files for the book ***AI-QATAF: The 12-Domain Framework for AI-Driven Test Automation***.

AI-QATAF (the Artificial Intelligence Quality Assurance Test Automation Framework) organizes AI-driven testing into twelve domains, from test strategy and planning to continuous testing improvement. Each Practitioner Lab in the book lets you try one part of the framework on your own computer, with a person checking every AI result.

Every lab runs on **Tinker Supply**, a small fictional online store that runs on your own computer. It ships with 24 reference tests and a few switchable bugs, so you can watch tests catch real mistakes. Chapter 5 of the book introduces it in full.

## What you need

- A Windows 10 or 11 PC
- [Visual Studio Code](https://code.visualstudio.com) (free)
- [Node.js](https://nodejs.org) 20 or later, LTS version (free)
- About 1 GB of free disk space, and an internet connection for the one-time installs
- **You do not need** Python, Git, administrator rights, a database, an AI account or any paid software.

Lab 5.1 installs Playwright, the free test tool from Microsoft that the labs use. Do Lab 5.1 first; every later lab assumes it is done.

## How to get the files

**One lab at a time (the way the book describes):** open the lab's folder below, download its zip and follow that folder's README. Every package unzips into the same place, `C:\AIQATAF\aiqataf-companion`, so the labs sit side by side.

**All labs at once:** download `aiqataf-companion-v1.0.zip` from the [latest release](https://github.com/TechUnity-Inc-Labs/AI-QATAF/releases/latest) and extract it into `C:\AIQATAF`. It holds the store, the reference tests and every lab folder.

## The order to run the labs

1. **Lab 0** (optional): a gentle warm-up if you have never used a terminal.
2. **Lab 5.1** (required): sets up your lab bench, installs Playwright and runs the 24 reference tests.
3. **Labs 6.1 to 17.1**: one lab for each of the twelve AI-QATAF domains. Each lab starts from its own folder, so after Lab 5.1 you can do them in any order. Chapter order is the easiest path.
4. **Labs 18.1 to 21.1**: prompt engineering, an agentic test pipeline, AI across testing types and testing AI-powered applications.
5. **Lab 22.1** (capstone): one release of the demo store through all twelve domains.

Chapters 1 to 4 and 23 to 30 have no labs.

## Labs and chapters

| Lab | Chapter | Chapter title | What you do | Download |
|---|---|---|---|---|
| [Lab 0](lab-00/README.md) | 5 | The AI-QATAF Framework at a Glance | Optional warm-up: build a one-page site and your first two Playwright tests | [Folder](lab-00/README.md) |
| [Lab 5.1](lab-05.1/README.md) | 5 | The AI-QATAF Framework at a Glance | Install the demo store and run the reference tests | [aiqataf-ch05-lab-5.1.zip](lab-05.1/aiqataf-ch05-lab-5.1.zip) |
| [Lab 6.1](lab-06.1/README.md) | 6 | Domain 1: AI Test Strategy and Planning | Build an automation backlog from evidence | [aiqataf-ch06-lab-6.1.zip](lab-06.1/aiqataf-ch06-lab-6.1.zip) |
| [Lab 7.1](lab-07.1/README.md) | 7 | Domain 2: AI Test Case Design | Turn a user story into reviewed scenarios | [aiqataf-ch07-lab-7.1.zip](lab-07.1/aiqataf-ch07-lab-7.1.zip) |
| [Lab 8.1](lab-08.1/README.md) | 8 | Domain 3: AI Test Script Generation | Check the tests an AI wrote | [aiqataf-ch08-lab-8.1.zip](lab-08.1/aiqataf-ch08-lab-8.1.zip) |
| [Lab 9.1](lab-09.1/README.md) | 9 | Domain 4: AI Self-Healing Test Maintenance | Watch a healer repair a test, and catch the heal that hides a defect | [aiqataf-ch09-lab-9.1.zip](lab-09.1/aiqataf-ch09-lab-9.1.zip) |
| [Lab 10.1](lab-10.1/README.md) | 10 | Domain 5: AI Test Data Generation | Make privacy-safe test data with edge cases, then shrink it without losing coverage | [aiqataf-ch10-lab-10.1.zip](lab-10.1/aiqataf-ch10-lab-10.1.zip) |
| [Lab 11.1](lab-11.1/README.md) | 11 | Domain 6: AI Test Selection and Execution | Run change-based test selection in shadow mode and compare it with the full suite | [aiqataf-ch11-lab-11.1.zip](lab-11.1/aiqataf-ch11-lab-11.1.zip) |
| [Lab 12.1](lab-12.1/README.md) | 12 | Domain 7: AI Test Results Analysis | Classify a night's failures, then write an engineer report and an executive report | [aiqataf-ch12-lab-12.1.zip](lab-12.1/aiqataf-ch12-lab-12.1.zip) |
| [Lab 13.1](lab-13.1/README.md) | 13 | Domain 8: AI Defect Prediction and Triage | Turn failures into defects, and check what the AI says about them | [aiqataf-ch13-lab-13.1.zip](lab-13.1/aiqataf-ch13-lab-13.1.zip) |
| [Lab 14.1](lab-14.1/README.md) | 14 | Domain 9: AI Test Suite Optimization | Review the suite, retire redundant tests and build a value dashboard | [aiqataf-ch14-lab-14.1.zip](lab-14.1/aiqataf-ch14-lab-14.1.zip) |
| [Lab 15.1](lab-15.1/README.md) | 15 | Domain 10: AI Agentic Testing | Run a planner, generator and healer loop with approval gates | [aiqataf-ch15-lab-15.1.zip](lab-15.1/aiqataf-ch15-lab-15.1.zip) |
| [Lab 16.1](lab-16.1/README.md) | 16 | Domain 11: AI Testing Governance and Risk | Govern AI-generated tests with a review gate, mutation testing and an audit trail | [aiqataf-ch16-lab-16.1.zip](lab-16.1/aiqataf-ch16-lab-16.1.zip) |
| [Lab 17.1](lab-17.1/README.md) | 17 | Domain 12: AI Continuous Testing Improvement | Turn an escaped defect and a user journey into tests | [aiqataf-ch17-lab-17.1.zip](lab-17.1/aiqataf-ch17-lab-17.1.zip) |
| [Lab 18.1](lab-18.1/README.md) | 18 | Prompt Engineering for Testers | Test, improve and version a team prompt library | [aiqataf-ch18-lab-18.1.zip](lab-18.1/aiqataf-ch18-lab-18.1.zip) |
| [Lab 19.1](lab-19.1/README.md) | 19 | Building an Agentic Test Pipeline | From user story to merged, reviewed tests with agents | [aiqataf-ch19-lab-19.1.zip](lab-19.1/aiqataf-ch19-lab-19.1.zip) |
| [Lab 20.1](lab-20.1/README.md) | 20 | AI Across Testing Types | One store, five kinds of testing, every AI suggestion checked | [aiqataf-ch20-lab-20.1.zip](lab-20.1/aiqataf-ch20-lab-20.1.zip) |
| [Lab 21.1](lab-21.1/README.md) | 21 | Testing AI-Powered Applications | Test an AI shopping assistant before its model changes | [aiqataf-ch21-lab-21.1.zip](lab-21.1/aiqataf-ch21-lab-21.1.zip) |
| [Lab 22.1](lab-22.1/README.md) | 22 | Capstone: The Demo Application Through All Twelve Domains | One release through all twelve domains | [aiqataf-ch22-lab-22.1.zip](lab-22.1/aiqataf-ch22-lab-22.1.zip) |

## Each lab folder

Inside `C:\AIQATAF\aiqataf-companion\labs`, each lab has a `starter` folder (where you work), a `solution` folder (a finished answer to compare with) and a `README.md`. The book gives the numbered steps, a "What you should see" check after each step, troubleshooting help and a checklist at the end.

## If something goes wrong

Each lab chapter has an "If it goes wrong" panel under every step and a troubleshooting section at the end of the lab. The most common fixes:

- `node` is not recognized: close VS Code, open it again and retry.
- `running scripts is disabled on this system`: type `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, press Enter and type `Y` if asked. This changes a setting for your own Windows account only.
- `Executable doesn't exist`: the Playwright browser is missing. Type `npx playwright install chromium`.
- `Port 3000 is already used`: close any other terminal that is running the store, then retry.
