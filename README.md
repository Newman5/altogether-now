# Altogether Now

**Do your own thing, together.**

Altogether Now is an experiment in intentional activity, shared presence and personal practice.

It begins with a simple question: What would you like to do? But it also explores a more interesting question: How might doing something together change our experience of doing it?

[Try Altogether Now](https://newman5.github.io/altogether-now/)

## Origin Story

Part of the inspiration for this project came from practicing Qigong with my mom. Even when we were geographically separated, there was something meaningful about practicing together. I would face in her direction during my practice and feel a sense of connection.

I wanted a simple way to signal:

- I'm about to begin.
- Would you like to join me?
- I'm practicing now.
- We did it.

Not another meeting, conversation or social media platform. Just a little awareness of each other and the possibility of sharing an experience.

This idea has resurfaced through several software experiments over the years. Altogether Now brings those explorations together.

## Project Lineage

Altogether Now is an exercise in **compounding exploratory development** — building small, useful things, learning through their use and carrying those discoveries into subsequent projects.

| Project | Contribution |
| --- | --- |
| [ChiJournal](https://github.com/Newman5/ChiJournal) | Recording personal practice and building a history of activity. Originating in 2020 and revisited in 2023. |
| [Timer App](https://github.com/Newman5/timer-app) | Timed activities, sequential routines and audio cues. |
| Worklight | Signaling intention, broadcasting presence and exploring awareness across a distributed network. |
| Intent Loop | Opening and closing intentions, lightweight accountability, witnessing and reflection. |
| [Travel Quest](https://github.com/Newman5/travel-quest) | Representing activities as tangible, selectable cards. |
| Altogether Now | Bringing intention, practice, anticipation, presence and memory together. |

These projects are not abandoned prototypes. They are accumulated experiments, each contributing ideas, code and discoveries to the next.

## The Experience Loop

```mermaid
flowchart LR
    A[Declare] --> B[Gather]
    B --> C[Practice]
    C --> D[Complete]
    D --> E[Remember]
    E --> A
```

- **Declare:** Choose an activity and establish an intention.
- **Gather:** Allow time for others to discover and join the activity.
- **Practice:** Engage in the activity, individually or together.
- **Complete:** Acknowledge the experience.
- **Remember:** Preserve a record of what happened.

The gathering and shared presence stages are future experiments. The current MVP focuses on selecting, completing and recording an activity.

## Anticipation and Variable Rewards

Conventional activity trackers are useful for recording what we do, but recording alone does not necessarily make an activity something we look forward to.

Altogether Now explores whether anticipation, companionship and unexpected moments of connection can enrich everyday activities.

One source of inspiration is tabletop role-playing games such as Dungeons & Dragons and Pirate Borg, where dice introduce uncertainty and unexpected encounters into an experience.

### The D20 Experiment

A twenty-sided die provides a simple probability model for experimenting with social encounters.

| Roll | Probability | Possible encounter |
| --- | --- | --- |
| 1 | 5% | A quiet moment of individual practice |
| 2–7 | 30% | Someone acknowledges your intention |
| 8–14 | 35% | A companion joins |
| 15–19 | 25% | A small gathering |
| 20 | 5% | An unexpected gathering |

Rather than revealing the result immediately, encounters might unfold during a gathering period or throughout an activity.

Initially, this can be explored using clearly identified simulated companions before introducing real network participants.

The purpose is not to maximize engagement with the application. It is to make beginning and completing meaningful activities more inviting.

## Design Principles

- **Presence without obligation.** Being together does not require conversation.
- **Witnessing over engagement.** Acknowledgment can be enough.
- **Activity over content.** The application helps us do things rather than consume things.
- **Anticipation over distraction.** Create opportunities for meaningful surprises within bounded experiences.
- **Local-first.** Keep personal data accessible and minimize infrastructure dependencies.
- **Open and interoperable.** Explore ways to connect with existing communities, tools and open protocols.
- **Practice over preparation.** Build tools that help us engage in activities rather than endlessly organize them.

Practicing alone is always a worthwhile outcome.

## Current Features

- Clickable activity cards
- Adjustable activity duration
- Countdown timer
- Gentle audio completion cue
- Persistent daily activity history
- Mobile-friendly interface
- Local browser storage

Activities currently include Qigong, McGill Big Three exercises, meditation, reading, walking and software development.

## Roadmap

| Version | Experiment | Purpose |
| --- | --- | --- |
| 0.1 | Personal activity tracker | Establish a useful foundation |
| 0.1.1 | UI refinements | Reduce friction during practice |
| 0.2 | Activity illustrations and resources | Make practice self-contained |
| 0.3 | Gathering lobby and D20 encounters | Explore anticipation |
| 0.4 | Simulated companion arrivals and reactions | Explore variable social rewards |
| 0.5 | Real shared presence | Explore human companionship |
| 0.6 | Distributed invitations | Connect with existing social networks |
| Future | Guided routines and interval timers | Support structured activities |
| Future | Portable activity history | Support continuity across tools |

This roadmap is a guide for experimentation, not a fixed commitment. Actual use of the application will inform development priorities.

## Technology Stack

The initial application intentionally uses a minimal technology stack:

- HTML
- CSS
- Vanilla JavaScript with ES modules
- JSON activity definitions
- Web Audio API
- LocalStorage
- GitHub Pages

There is no build process, package manager or backend required.

Future experiments may explore WebSockets, Supabase Realtime, webhooks and distributed presence protocols as needed.

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Newman5/altogether-now.git
cd altogether-now
```

Start a local development server:

```bash
python3 -m http.server 8000
```

Open http://127.0.0.1:8000/ in your browser.

## Project Structure

```text
altogether-now/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── timer.js
│   ├── audio.js
│   └── storage.js
├── data/
│   └── activities.json
├── assets/
├── docs/
└── README.md
```

## Customizing Activities

Edit `data/activities.json` to add or modify activities.

```json
{
  "id": "reading",
  "name": "Reading",
  "icon": "📖",
  "default_minutes": 20
}
```

## Data and Privacy

Activity history is stored locally in the browser. The current version does not require an account or transmit personal activity records to a server.

History is specific to the browser and website origin. Clearing browser storage may remove recorded activities.

## Development Approach

Development follows a cycle of small experiments:

1. Identify a tension or opportunity.
2. Build the smallest useful experiment.
3. Use it in everyday life.
4. Capture observations and discoveries.
5. Carry those discoveries into the next iteration.

Development Moments document this learning journey.

## Contributing

Ideas, experiments, feedback and contributions are welcome through GitHub Issues and pull requests.

Particularly interesting questions include:

- What makes an activity easier to begin?
- How does shared presence change an individual experience?
- Can anticipation motivate practice without creating distraction?
- How can we build meaningful connections across existing networks?

## License and Acknowledgment

Altogether Now is released under the MIT License.

You are welcome to use, modify, extend and build upon this project.

If Altogether Now or any of its originating projects inspires your work, an acknowledgment and link back to this repository would be appreciated.

We believe that sharing the lineage of ideas helps us build a richer commons of knowledge, software and experience.

---

*Do your own thing, together.*
