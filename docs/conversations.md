# Conversations

Choose Chat in a person's panel, or use the next-step hint. Your character walks into speech reach. An indoor neighbour receives a knock at their real door and comes outside to talk. A sleeper gives no answer: try in the morning. An unfriendly neighbour refuses before you set off; a liked gift or an offered favour can repair goodwill, while their fixed disposition stays the same. The conversation panel pauses the world until you choose End chat. Reading has no time cost.

The nearby hint offers free neighbours with a reachable walk estimated at half an hour or less. Busy people explain when to try again. A walker names their destination when it has a name. If someone becomes busy during your approach, the visit ends with the same explanation. An unfinished approach ends after half an hour and offers Move closer.

Each spoken line adds topic, person or mood icons. Two identical live icons pop. Every pop changes the NPC's regard for you, whichever person completes the pair. Topic scores come from the NPC's existing traits and tastes. A neutral pair leaves goodwill unchanged. Giving your name, hearing an introduction, sympathy for a guarded answer, accepting an ask and welcoming found family never lose goodwill from matching. Disliked ordinary matches keep their costs, and the listener says what displeases them. Each person icon uses that person's stable identity. Each choice marks the icons that match the row before you choose it.

A villager's own opening, welcome, grief or request clears matching icons without scoring likes or dislikes against you. Player choices and ordinary replies keep their scoring.

The keeping question uses the listener's portrait. Its pair uses their real
reaction to talking about themselves. Family and Moods always include an
eligible keeping question alongside required answers in the four choices.

The panel shows the remaining patience slots. The NPC's actual ring and goodwill set the maximum, from six to twelve. Surviving spoken icons spend slots when the chat closes. Slots recover over game hours, faster with closer relationships. Unmatched icons stay until a matching line removes the pair. The panel labels occupied and resting slots. A full row ends the chat after any pending answer.

The other person starts with locked Tired icons when their tiredness is above 0.45. These leave half the usual row usable, rounded down. Above 0.7, they leave two usable cells. The visible row keeps its full size. Tired icons cannot match and stay until the chat ends. They do not become resting slots when it closes. If regard falls during the chat, the row keeps at least two cells beyond its Tired icons. The player’s own tiredness never changes the row or ends a chat. Energy remains the player’s daily budget. Someone whose planner says they need rest still refuses the approach.

The person sheet shows only discovered topic and mood tastes. A pop reveals only the tested taste. Pops do not change the player's regard. The reaction text states the NPC's name and the signed change.

The shipped data contains 1,519 authored rows in `src/data/conversation_lines.json`. The engine binds each row to people, events, activities, needs and knowledge. A missing binding or false condition rejects the row. Selection chooses a purpose and a real situation, then uses seeded weights for the wording. Spoken IDs cannot repeat during a chat. Catalogue account IDs include the event identity, so different events of one type remain available. The NPC avoids their last wording for that situation on the next encounter.

Replies follow the player's spoken family, subject and icons. A background story receives an acknowledgement about finding family. A family statement receives a family acknowledgement. Weather, season and work replies answer the particular statement. Leftover row icons do not change that subject. If fitting wording is unavailable, a short neutral acknowledgement adds no icons.

The NPC's answer includes reactions from both halves of the exchange. A disliked match produces an objection in that answer. Social replies replace cheerful wording with the objection. Factual replies keep the fact and state the objection. Warm factual variants yield to neutral wording when a match loses regard. The icon scores and discovered tastes still apply.

Each NPC question, name request, offer, referral or warning declares `expects` in the catalogue. Player answers declare `answers`. A direct answer stays among the next choices even when the row is full, another subject is selected, or ordinary topics have been spent. The chat finishes its pending exchange before applying its usual closing rule.

Villagers can approach the player through the same navigation and open this paused panel with any authored opening. Woodland witnesses use this path. The warning seeds Village and Woodland icons; both catalogue replies stop forbidden cutting and preserve the fixed witness and elder losses. These consequential lines do not add matching rewards. The defiant reply also adds a grievance and records the defiance as a real event.

Chat requires three free cells, or two when Tired icons leave only two usable cells. Resting slots and Tired icons both occupy cells before the opening. The opening supplies two icons, or three when at least five cells are free. This gives the player a match from the first turn.

Other subjects offers family, work, news, help, village and season choices. Ordinary chats include weather, questions about the lands and questions about open needs. The lands use real villages, routes, terrain and recorded journeys. Heard needs become the next-step hint. A referral does not authorise acceptance. The requester must ask in person.

You can select a known person as the news subject. A question does not inspect the NPC's hidden knowledge. Their answer can disclose a permitted fact, refuse on trust grounds, or report that they have no further news.

A first exchange establishes acquaintance. Nearby strangers with real needs show anonymous speech hints. The hint teaches no name or request identity. An adult can offer a real household favour after completed contact. Acceptance and decline are chat lines. Every accepted ask receives an acknowledgement. A spent subject leaves other choices available. Acceptance also authorises the existing physical collection, work and delivery order. Speech awards no favour completion reward.

Visit news requires an event the speaker knows, and a visitor the player knows or a notable visitor. Other people's visits do not enter the player's feed without spoken disclosure. Family and gossip events use the shared event disclosure policy. Telling an event calls `learnEvent`, including its once-only family reactions.

The save graph includes active chats, remaining slots, recovery credit, topic evidence, person reactions, used claims, last wording, encounter counts and spoken event sources. Conversation records travel with either participant. Visited maps retain other local records. Eligible elders offer oath and leaving lines inside normal Chat. Their authored explanation includes the full rights and obligations before a separate answer. The elder’s sheet can also queue Chat directly about the oath or leaving, with eligibility checked before departure and at acceptance. A necessary customs opening reserves room to speak even when ordinary patience is spent. Gifts and household invitations retain their existing buttons.

Family and Moods offer courting lines for unrelated, unmarried adults whose preferences include the player’s sex. The current player is open to either sex. Villagers retain their own preferences. Lines and their paired replies are authored directly in `src/data/courtship_lines.json`. They use only kin, traits, work and news that the player learned. The pair remembers spoken wording and replies across saves and visits.

Courtship needs visits on different game days and time between them. The first accepted visit starts its clock. Three visits over two days permit Social wording. Five visits over four days permit Personal wording. Seven visits over six days permit Intimate wording. Each stage also needs the corresponding mutual goodwill ring. Extra courting on the same game day gives no courting goodwill or matching reward. Gifts, favours and family warmth still count towards goodwill, but cannot replace these visits or waiting periods.

A proposal needs six courting days over at least five elapsed days, plus mutual Personal regard and the existing marriage rules. Attentive daily courting permits a proposal on day 6 at the earliest. Saying the line checks consent and eligibility again. The answer stays in the paused panel until the player chooses End chat. A refusal explains the reason and preserves the relationship. Acceptance joins the household, adds family goodwill and records the wedding and celebration. The wedding notice names both people and their home. The Journal keeps that memory, and the season page gives the player’s wedding priority over other village news. The ordinary public wedding event supplies village news.

The Journal and the person's panel keep a courtship entry after the first accepted courting exchange. It shows the courting days, elapsed time, both people's feelings, missing requirements and a next action. Its Chat button opens Family through the ordinary visit. Housing uses a preview of the same home rules as marriage, without building or spending anything.

During an existing courtship, a new personal answer can take the place of that day's courting exchange. Learning a real family link, personal history or an account of the speaker's own journey grows the player's regard at the existing time-together rate. Refusals, repeated facts and news about other people earn no courtship progress. A disclosure and a courting line share one daily allowance. Ask about their people before courting if you want that day's progress to come from learning about them.

If either person marries or commits elsewhere, the entry stays and explains that the courtship ended. It names a partner only when the player knows the name. At the next meeting, the prospect acknowledges the end of the courtship. Their spoken answer can teach the partner's name. Ordinary conversation remains available.

A maternal introduction answers a pending name or family question. Neither half of that welcome can lose goodwill through a disliked topic match. Courting and proposing each use a line once per chat. They have no separate panel buttons or visit orders.

Each catalogue line declares a `level`, the closeness or village standing that it needs. The four closeness rings are Public, Social, Personal and Intimate. Standing uses the listener's village and the player's own oath or household membership. Leaving that village removes this standing. Below the declared level, `below: "hide"` removes a line and `below: "risk"` marks it with a visible warning.

Pushing a stranger for work costs two goodwill and gets a rebuff. Ordinary help enquiries retain the introduction rule for timid or proud listeners. An intrusive death question needs Personal closeness. Below that level, it costs three goodwill and adds a grievance. Asking to speak in confidence stays hidden until Intimate closeness. Safe lines apply their normal effects and matching scores.

A grievance cannot match another icon. It uses one slot until the conversation closes and costs an extra two goodwill when added. Woodland defiance keeps the warning's existing costs and adds this extra loss. The defiance event records the player, witness, village, chosen line and spoken words. Both participants know it. An event sentence and authored account support later disclosure. Villagers can pass this permitted account through later conversations and audible snippets.

When the NPC asks for an answer, the direct answer leads the choices. At most one maternal family-search question appears beside it. A full row still permits the required answer, including when Tired icons occupy cells.

## Moods and evasive answers

Guarded, Grumbling, Cheerful and Joking are separate mood icons. Each person has stable hidden likes and dislikes for these moods. Personality traits and tastes bias these preferences. Seeded variation decides a preference when those influences balance. Mood tastes remain separate from topic tastes. Choices show `?` until a pair pops. A pop reveals only that mood and changes the NPC’s regard, whichever speaker completes it.

An evasive answer costs one goodwill from the listener towards the speaker. It adds a Guarded icon. The NPC can commiserate, completing the pair with the same mood. An NPC can also evade a family or news question. The player can answer with “I hear you” or leave the icon alone. Moods offers ordinary grumbling, cheerful and joking lines. Grievances remain unmatchable.

## Tell real stories

Choose Tell under Other subjects. The existing cards list permitted events the player knows, newest first. Scroll to reach older anecdotes. The Ask about selection can narrow the people concerned. Cards show the event’s topic, every participant and any spoken source. Records without a spoken source appear as your news. A witnessed event can describe an unnamed person without revealing their identity. A later account also keeps that person anonymous when its speaker does not know the name. A card never draws from unheard global history or sealed backstory.

Telling new news teaches the listener that event and records the player as its spoken source. Telling known news gets an honest “nothing new” response. A story remains available on later visits, while the same event cannot repeat within one chat. Learning effects run once. The player retains the source of an earlier account after retelling it. The same rule applies when legacy Ask about supplies a spoken event. Closing a chat preserves its event sources and learned mood tastes through saves and travel.

## Event catalogue and disclosure

`src/data/event_types.json` holds event wording, topic, ordered participant roles, ordinary disclosure and feed membership. NPC accounts and player Tell rows are authored directly in `src/data/conversation_lines.json` for each type. Their bindings read the event table. At binding time, an event icon expands into its topic and all participant icons. This includes inheritance, completed buildings, arriving households, oaths, woodland incidents and defiance. Existing special family and travel answers still require their real facts.

`canDiscloseEvent` applies the catalogue policy to NPC accounts, Tell and legacy Ask about. Trust runs from teller to listener. Relationships with the subjects run from listener to subject. These are current relationships, rather than relationships at the event date.

| Ordinary trust | Types |
| --- | --- |
| Public | Weddings, births, deaths, celebrations, building work, arrivals, founding, departures, visits, returns, harvests, festivals, oaths, leaving, succession and the existing fire wording |
| Social | Moves, marriage moves, favours and woodland incidents |
| Personal | Inheritance, household joining, gifts, reconciliation, quarrels and defiance |

A quarrel between current spouses is a family matter. A third-party listener needs Intimate trust. A rival can hear it at Personal trust. Close kin and Personal or Intimate friends of either spouse are excluded even when the teller trusts them. Participants can discuss their own quarrel at the ordinary Personal level. Other quarrels retain the Personal rule. Affairs retain these exclusions, with the confidant and betrayed-spouse exceptions described below.

Initial event audiences remain unchanged. A relative can already know an event from its occurrence even when a later teller withholds it. Unknown types and sealed backstory cannot enter ordinary disclosure. Villager news exchange uses this same policy. Known private events can enter speech only under their disclosure rule. Sealed backstory remains outside ordinary speech.


## News that travels and overheard speech

After the first completed half-hour, a villager visit permits one unheard event in each direction. Seasonal encounters permit the same budget for six half-hours. Every choice uses the existing disclosure policy. Good news favours listeners close to its subjects. Unflattering news favours distant or hostile listeners. Preferences cannot override excluded kin, friends or insufficient trust. Among equal social companions, permitted news also helps choose whom to visit.

Talking villagers show short catalogue speech about the current season or the event they actually told. The old generic chatting bubble is hidden. Event lines keep the speaker's knowledge of names, so an anonymous account stays anonymous. Listeners remember names actually stated without gaining acquaintance or trait knowledge. Snippets expire after half an hour or when the social task stops.

The player can hear within 120 world units when both people share an interior and no building wall blocks the sound. The player must also qualify under the event's disclosure policy. A sleeping player hears nothing. The simulation teaches the spoken event once and records the speaker as source. Drawing or rereading a bubble teaches nothing. An overheard story can later appear among the player's Tell cards.

## Evening visits

From 18:00 to 21:00, an available adult can approach the player's home fire, camp or journey camp. Friendly villagers, friends and homeless strangers can qualify. Friends receive priority. Each evening has a seeded 45% opportunity and permits only one caller. An existing caller prevents another from waiting.

The caller walks a reachable route with time left for conversation. Arrival opens the existing villager-started paused panel with an authored fire greeting. Ordinary topics remain available, including an eligible elder's oath or leaving question. Sleep, leaving the fire or the caller's needs cancels the approach. A caller creates no completed contact before the player answers. The game uses existing people, including visiting travellers. It creates nobody to fill a quiet evening.

## Marriage confidences and private romance

A married NPC can speak honestly about an unhappy marriage with a Personal confidant. The line requires a living spouse and computed directional marital satisfaction below 30. It reveals the spouse link through the existing family-answer path. It does not invent an affair or inspect another person’s hidden knowledge.

Romance and affair accounts, Tell cards and overheard lines are authored directly in `src/data/conversation_lines.json` and bind to the shared event catalogue. Their event icons include both participants. A speaker must know the real event. A lover can rarely confide their own affair to an Intimate non-kin friend. Other third parties need Intimate trust, or Personal trust when hostile. The betrayed spouse can hear it from their own close friend or someone who dislikes the unfaithful partner. The lovers and their close kin or friends cannot act as those tellers. Other kin and friend exclusions remain. Participants can discuss the event with one another at Personal trust.

An affair initially belongs to its participants and actual witnesses. Secret meetings can expose it later. The first spouse discovery records `found_out`, with losses of goodwill towards both lovers, a quarrel and one season of avoidance. This news uses ordinary Personal disclosure without family exclusions. Learning it also teaches the affair and applies the declared family and friend reactions once. Hearing known news, reloading or merging traveller knowledge does not repeat a reaction. Nothing in this system ends a marriage or changes a household.

Secret activity accounts inherit the disclosure policy of their source event. The event catalogue declares affected people and the rules for who can tell them. Poaching uses the same machinery, with the woodland owner as the affected person.

## Bring people together

Family offers a line to make peace when both people trust you and you completed a conversation with each since their known quarrel. Family and News offer introductions between willing, compatible single adults you know. These lines use the shared social rules.

Saying the line checks the rule again. A refusal gives the person's reason and keeps the conversation open. An agreed meeting closes Chat and lets the world resume. Meals, rest and work can delay the meeting within that day. Peace has no clock limit: awake, free people can meet at any hour, including during a festival. Introductions keep the ordinary visiting hours. The pair use their ordinary visit plans when both are free. Speech itself records no reconciliation or courtship. Their actual meeting produces those results.

Accepted personal promises offer a follow-up under Help, News and Family. Peace follow-ups and journal cards read the same current trust, contact and timing conditions. Tell identifies the news for an accepted carry-word promise, including when the selected subject is its recipient. A later departure known to the speaker prevents an older return from becoming a current whereabouts opener.
