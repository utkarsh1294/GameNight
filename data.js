// Add per-game Help guides + keep all 25 grounded 2025-2026 trivia questions and party decks
window.DGN_DATA = {
  avatars: ['😎','🔥','🌶️','🦚','🎭','🎬','🏏','☕','🛵','💃','🕺','🐯','🎧','🍕','🥳','🚀'],

  help: {
    trivia: {
      title: '🔥 How to Play: Desi Meme & Bollywood Trivia',
      steps: [
        'Choose a category (Mixed, 2025 Memes, 2026 Memes, or Bollywood) and round length.',
        'Each player takes a turn with the phone behind a privacy curtain — tap Unlock to see the question.',
        'Pick A, B, C, or D before the 20s timer runs out. Your choice locks privately immediately so the next player cannot peek!',
        'Once everyone has locked in, the correct answer and meme explanation appear — scores update silently without revealing who picked which option.'
      ],
      scoring: '+10 base pts for a correct answer, up to +5 speed bonus, plus +2 streak bonus per consecutive right answer.'
    },
    headsup: {
      title: '🎬 How to Play: Heads Up / Act It Out',
      steps: [
        'Pick a deck (Bollywood Movies, Desi Situations, Slang & Memes, or Mix All).',
        'Active player holds the phone to their forehead (or puts it on a TV) while everyone else acts, hums, or describes the clue without saying the word.',
        'Tap Got It (→ / Space) when guessed right, or Pass (←) to skip. Optional mobile tilt controls are also available.',
        'When the 60-second timer buzzes, the round summary awards points to the active player.'
      ],
      scoring: '+2 pts for every card guessed correctly before time runs out.'
    },
    impostor: {
      title: '🕵️ How to Play: Impostor (Desi Edition)',
      steps: [
        'Requires at least 3 players. Choose a category, discussion timer, and whether the Impostor gets a subtle hint.',
        'Pass the phone privately to each player. Tap the card to reveal your role, then tap Hide & Pass Next so nobody peeks.',
        'Everyone knows the secret word except 1 hidden Impostor. Discuss out loud by giving one clever clue each.',
        'Vote privately behind the privacy curtain for who you suspect. After everyone locks in, the Impostor is revealed — individual votes stay secret!'
      ],
      scoring: 'Citizens caught the Impostor: +3 pts to every citizen. Impostor escaped: +5 pts to the Impostor.'
    },
    social: {
      title: '🗳️ How to Play: Most Likely To / NHIE',
      steps: [
        'Pick a mode (Most Likely To or Never Have I Ever) and one of 4 packs: Chill, Chaotic, Desi Household, or Late Night.',
        'Pass the phone around — each player taps Unlock, submits their private vote or "I Have / Never" response, and hands it to the next person.',
        'No one can see anyone else’s selection while voting! Only "Ready" badges appear.',
        'When all players finish, tap Reveal Results to see the winning vote count or how many admitted it, and points go straight to the scoreboard.'
      ],
      scoring: 'Most Likely To: +1 pt to the top-voted player(s). Never Have I Ever: +1 chaos pt to each player who tapped "I Have".'
    },
    wavelength: {
      title: '🎛️ How to Play: Wavelength / Hot Take Dial',
      steps: [
        'The Clue-giver peeks privately at the secret green bullseye on the spectrum (e.g., "Budget ↔ Ambani") and hides it.',
        'They type or say ONE clue that hints where on the spectrum the target sits.',
        'Pass the device to the next player to drag/slide the dial privately and lock in their guess (or collaborate as a room in Open Group mode).',
        'Once locked in, reveal the target zone to score points and trigger confetti on a bullseye!'
      ],
      scoring: 'Bullseye: +4 pts • Inner zone: +3 pts • Outer zone: +2 pts • Miss: 0 pts.'
    }
  },

  trivia: [
    // 2025 MEMES (7)
    {
      cat: '2025 Memes',
      q: 'In April 2025, creator Ayush (@ishowayuu) racked up 21M+ views by mispronouncing "croissant" as what?',
      options: ['Prashant', 'Kroshant', 'Crostini', 'Paratha'],
      answer: 0,
      explain: 'Ayush called a croissant "Prashant" and broke Indian Instagram — Britannia even dropped a limited "Prashant pack"!'
    },
    {
      cat: '2025 Memes',
      q: 'In May 2025, Indian meme pages treated getting hired as a security guard at which store as harder than UPSC?',
      options: ['D-Mart', 'Vishal Mega Mart', 'Reliance Smart', 'Big Bazaar'],
      answer: 1,
      explain: 'The "Vishal Mega Mart Security Guard Bharti 2025" meme compared store-guard tryouts to elite exams and military drills.'
    },
    {
      cat: '2025 Memes',
      q: 'Which Akshaye Khanna entry song from Dhurandhar (2025) became India’s defining "aura" BGM in late 2025?',
      options: ['FA9LA', 'Bairan', 'Shaky', 'Lutt Le Gaya'],
      answer: 0,
      explain: 'Bahraini rapper Flipperachi’s track "FA9LA" soundtracked Rehman Dakait’s entry and every dramatic slow-mo reel.'
    },
    {
      cat: '2025 Memes',
      q: 'Which iconic IPL chant finally turned into a victory meme in 2025 when the team won the trophy?',
      options: ['Whistle Podu', 'Korbo Lorbo Jeetbo', 'Ee Sala Cup Namdu', 'Aala Re Aala'],
      answer: 2,
      explain: 'After years of memes, RCB actually won in 2025 — turning "Ee Sala Cup Namdu" into a glorious Instagram victory lap.'
    },
    {
      cat: '2025 Memes',
      q: 'Which actor’s awkward 2025 dance step got roasted into oblivion on Reels as the "langdi" hook step?',
      options: ['Ibrahim Ali Khan', 'Veer Pahariya', 'Sidharth Malhotra', 'Tiger Shroff'],
      answer: 1,
      explain: 'Veer Pahariya’s hop-style "langdi" step became one of Instagram India’s most recreated (and roasted) trends of 2025.'
    },
    {
      cat: '2025 Memes',
      q: 'Which musician–cricketer couple’s called-off wedding in late 2025 turned the internet into a full-time detective agency?',
      options: ['Armaan Malik & Aashna', 'Palaash Muchhal & Smriti Mandhana', 'Badshah & Hania', 'Anuv Jain & Jemimah'],
      answer: 1,
      explain: 'Palaash Muchhal and Smriti Mandhana calling off their wedding sparked a week-long meme festival across X and Instagram.'
    },
    {
      cat: '2025 Memes',
      q: 'Which viral discovery at the 2025 Maha Kumbh Mela captured Instagram India’s attention overnight?',
      options: ['A DJ monk', 'The girl who resembled the Mona Lisa', 'A singing chaiwala', 'A flying samosa'],
      answer: 1,
      explain: 'Instagram’s 2025 Year-in-Review highlighted the young woman at Maha Kumbh who went viral for resembling the Mona Lisa.'
    },

    // 2026 MEMES (8)
    {
      cat: '2026 Memes',
      q: 'According to Google’s Year in Search 2026, which random two-number trend topped India’s trending meme searches?',
      options: ['420 Meme', '67 Meme ("6-7")', '99 Meme', '21 Meme'],
      answer: 1,
      explain: 'The gloriously nonsensical "6-7" phenomenon took over timelines worldwide and claimed #1 on India’s meme search list.'
    },
    {
      cat: '2026 Memes',
      q: 'Which actor-politician became India’s #2 trending meme of 2026 with "Jaldi the late" and his sideways "Gucci walk"?',
      options: ['Manoj Tiwari', 'Ravi Kishan', 'Pankaj Tripathi', 'Govinda'],
      answer: 1,
      explain: 'Outside Parliament, Ravi Kishan dropped "Jaldi the late" and "Money follows, my brother" — plus a legendary Gucci walk.'
    },
    {
      cat: '2026 Memes',
      q: 'Which song by Banjaare was #1 trending song in India on Google Year in Search 2026 (and #3 globally)?',
      options: ['Bairan', 'Shaky', 'Thalapathy Kacheri', 'Pal Pal'],
      answer: 0,
      explain: 'Banjaare’s Haryanvi heartbreak track "Bairan" swept Google Year in Search 2026 and Spotify Wrapped India.'
    },
    {
      cat: '2026 Memes',
      q: 'The 2026 "Desi Batman" AI reels dropped Gotham’s hero into an Indian village set to which 1990s Bollywood song?',
      options: ['Tujhe Dekha Toh', 'Saajan Saajan', 'Tip Tip Barsa Paani', 'Chaiyya Chaiyya'],
      answer: 1,
      explain: 'AI reels gave Batman a rural Indian makeover backed by "Saajan Saajan" from the 1999 film Aarzoo.'
    },
    {
      cat: '2026 Memes',
      q: 'Which iconic TV soap character went mega-viral in 2026 for dropping Gen Z slang like "aura farming", "rizz", and "no cap, bro"?',
      options: ['Kokila Ben', 'Anupamaa', 'Daya Ben', 'Tulsi Virani'],
      answer: 1,
      explain: 'Anupamaa lecturing a student in full Gen Z vocabulary triggered Yashraj Mukhate remixes and even a Mumbai Police PSA.'
    },
    {
      cat: '2026 Memes',
      q: 'In 2026, which 15-year-old broke Sachin Tendulkar’s record to make his India debut after a wild IPL run?',
      options: ['Riyan Parag', 'Vaibhav Sooryavanshi', 'Yashasvi Jaiswal', 'Prithvi Shaw'],
      answer: 1,
      explain: 'Teen prodigy Vaibhav Sooryavanshi debuted for India at age 15, breaking Sachin’s 1989 age record.'
    },
    {
      cat: '2026 Memes',
      q: 'Which South African cricketer’s kangaroo-like leap after dismissing Marnus Labuschagne for a duck became a 2026 Test meme?',
      options: ['Kagiso Rabada', 'Matthew Breetzke', 'Temba Bavuma', 'Tristan Stubbs'],
      answer: 1,
      explain: 'Matthew Breetzke’s theatrical jump across the pitch went viral almost faster than the wicket replay itself.'
    },
    {
      cat: '2026 Memes',
      q: 'Which Sanju Rathod track launched the viral 2026 Instagram dance trend known as the "Shaky step"?',
      options: ['Shaky', 'Radhimaa', 'Gulabi Sadi', 'Tauba Tauba'],
      answer: 0,
      explain: '"Shaky" (with G-SPXRK) dominated explore pages for dance, fashion, and meme edits all across India in 2026.'
    },

    // BOLLYWOOD & POP CULTURE (10)
    {
      cat: 'Bollywood',
      q: 'Which Ranveer Singh & Akshaye Khanna thriller finished as the highest-grossing Indian film of 2025?',
      options: ['Chhaava', 'Dhurandhar', 'War 2', 'Coolie'],
      answer: 1,
      explain: 'Dhurandhar crossed ₹1,350+ crore worldwide in 2025 — out-earning Kantara: Chapter 1 and Chhaava.'
    },
    {
      cat: 'Bollywood',
      q: 'Which 2025 romantic drama left fans sobbing outside cinemas — with some famously showing up with IV drips?',
      options: ['Metro…In Dino', 'Saiyaara', 'Tere Ishk Mein', 'Sitaare Zameen Par'],
      answer: 1,
      explain: '"Saiyaara fever" was declared a pan-India heartbreak moment, grossing ₹579 crore worldwide.'
    },
    {
      cat: 'Bollywood',
      q: 'Which film topped the 2026 Indian worldwide box office with roughly ₹1,882–1,943 crore?',
      options: ['Jailer 2', 'Ramayana (Part 1)', 'Border 2', 'King'],
      answer: 1,
      explain: 'Ramayana (Part 1) ruled the 2026 box office charts, narrowly edging out Dhurandhar: The Revenge.'
    },
    {
      cat: 'Bollywood',
      q: 'In Nadaaniyan (2025), Ibrahim Ali Khan’s famously memeable dialogue renamed Greater Noida as what?',
      options: ['Best Noida', 'Greatest Noida', 'Mega Noida', 'Super Noida'],
      answer: 1,
      explain: 'The Delhi-vs-Noida debate scene (plus sudden six-pack abs!) made "Greatest Noida" instant roast material.'
    },
    {
      cat: 'Bollywood',
      q: 'Which 2025 action-comedy delivered: "Kundali me shani, ghee ke sath honey aur Ravi Kumar se dushmani..."?',
      options: ['Fateh', 'Badass Ravi Kumar', 'Sikandar', 'Baaghi 4'],
      answer: 1,
      explain: 'Himesh Reshammiya’s unapologetically camp Badass Ravi Kumar became a goldmine of quotable one-liners.'
    },
    {
      cat: 'Bollywood',
      q: 'Which Son of Sardaar 2 (2025) song revived Ajay Devgn’s iconic "simple finger steps" meme?',
      options: ['Pehla Tu Dooja Tu', 'Saat Samandar Paar', 'Morni', 'Nadaan Parinde'],
      answer: 0,
      explain: 'Fans immediately compared Ajay Devgn’s choreography in "Pehla Tu Dooja Tu" to his classic Action Jackson finger moves.'
    },
    {
      cat: 'Bollywood',
      q: 'Which 2026 sequel came right behind Ramayana as an All-Time Blockbuster with ₹1,852+ crore worldwide?',
      options: ['Drishyam: The Conclusion', 'Dhurandhar: The Revenge', 'Mirzapur: The Movie', 'Dhamaal 4'],
      answer: 1,
      explain: 'Dhurandhar: The Revenge kept the franchise’s box-office juggernaut rolling with another massive global haul.'
    },
    {
      cat: 'Bollywood',
      q: 'Which historic feat did India’s men’s cricket team achieve under Suryakumar Yadav in 2026?',
      options: ['Won 1st Champions Trophy', 'First to defend & win a home T20 World Cup', 'Beat Australia 5-0 in Ashes', 'Won ODI World Cup'],
      answer: 1,
      explain: 'India defeated New Zealand in the final to become the first team ever to defend AND win a T20 World Cup at home.'
    },
    {
      cat: 'Bollywood',
      q: 'Which 2025 movie delivered the viral clapback: "Tumhare liye har South Indian Madras?"',
      options: ['Param Sundari', 'Homebound', 'Kesari Chapter 2', 'Kaalidhar Laapta'],
      answer: 0,
      explain: 'Param Sundari listed Mohanlal, Rajinikanth, Allu Arjun & Yash to shut down lazy "Madras" stereotypes.'
    },
    {
      cat: 'Bollywood',
      q: 'In Google India’s 2026 Year in Search, which movie topped AI Mode queries for "ending plot twist explained"?',
      options: ['Mirzapur: The Movie', 'Drishyam: The Conclusion', 'Hanuman Ansh', 'Bhooth Bangla'],
      answer: 1,
      explain: 'Just like the earlier installments, audiences immediately ran to decode Drishyam: The Conclusion’s finale twist.'
    }
  ],

  headsup: {
    'Bollywood Movies': [
      '3 Idiots', 'Dilwale Dulhania Le Jayenge', 'Sholay', 'Dhurandhar', 'Ramayana',
      'Saiyaara', 'Stree 2', 'Zindagi Na Milegi Dobara', 'Kabhi Khushi Kabhie Gham',
      'Drishyam', 'Gangs of Wasseypur', 'Hera Pheri', 'Jab We Met', 'Dangal',
      'Yeh Jawaani Hai Deewani', 'Chhaava', 'Animal', 'Jawan', 'Pathaan',
      'Bajrangi Bhaijaan', 'Andaz Apna Apna', 'Munna Bhai M.B.B.S.', 'Bhool Bhulaiyaa',
      'Badass Ravi Kumar', 'Mirzapur: The Movie', 'Koi Mil Gaya', 'Lagaan', 'Pushpa'
    ],
    'Desi Situations': [
      'Bargaining with Sabziwala', 'Relative asking about salary', 'Mom finding the missing Tupperware',
      'Last-minute Goa plan that fails', 'Stepping on a wedding baraat stage', 'Airport dad arriving 5 hours early',
      'Pretending to study when parents enter', 'Waiting for Swiggy rider at the gate',
      'Surviving a power cut in peak summer', 'Fighting for the TV remote during IPL',
      'Hiding guests’ samosas until chai arrives', 'Dodging a flying chappal',
      'Giving directions with "seedha jake left"', 'Forgetting to take chicken out of freezer',
      'Uninvited auntie critiquing your hair', 'Checking WhatsApp University forwards',
      'Trying to fold a saree in 2 minutes', 'Eating cold Maggi at 3 AM'
    ],
    'Slang & Memes': [
      'Prashant (Croissant)', 'Vishal Mega Mart Guard', '6-7 Meme', 'Jaldi the late',
      'Aura Farming', 'Gucci Walk', 'Desi Batman', 'Ee Sala Cup Namdu',
      'No Cap Bro', 'Clock It', 'Jugaad', 'Chai Pe Charcha', 'Scene Set Hai',
      'Main Character Energy', 'Fake Wedding Party', 'Langdi Hook Step', 'Red Flag',
      'Shaky Step', 'Bhabhi Ji Ghar Par Hain', 'Rasode Mein Kaun Tha'
    ]
  },

  impostor: {
    'Desi Foods': [
      { word: 'Pani Puri', hint: 'Street snack' },
      { word: 'Butter Chicken', hint: 'Rich curry' },
      { word: 'Masala Dosa', hint: 'South Indian breakfast' },
      { word: 'Gulab Jamun', hint: 'Warm sweet' },
      { word: 'Biryani', hint: 'Festive rice' },
      { word: 'Samosa', hint: 'Triangular fried' },
      { word: 'Chole Bhature', hint: 'Sunday heavy lunch' },
      { word: 'Pav Bhaji', hint: 'Mumbai staple' },
      { word: 'Jalebi', hint: 'Syrupy swirl' },
      { word: 'Maggi', hint: '2-minute lie' },
      { word: 'Momos', hint: 'Red chutney' },
      { word: 'Kulfi', hint: 'Frozen stick' }
    ],
    'Indian Cities': [
      { word: 'Mumbai', hint: 'Local trains' },
      { word: 'Delhi', hint: 'Metro & momos' },
      { word: 'Bengaluru', hint: 'Traffic & startups' },
      { word: 'Jaipur', hint: 'Pink palaces' },
      { word: 'Kolkata', hint: 'Yellow taxis' },
      { word: 'Goa', hint: 'Cancelled plans' },
      { word: 'Hyderabad', hint: 'Dum biryani' },
      { word: 'Chennai', hint: 'Filter coffee' },
      { word: 'Varanasi', hint: 'Ancient ghats' },
      { word: 'Shimla', hint: 'Hill station' },
      { word: 'Ahmedabad', hint: 'Navratri garba' },
      { word: 'Kochi', hint: 'Backwaters' }
    ],
    'Bollywood Movies': [
      { word: 'DDLJ', hint: 'Yellow mustard fields' },
      { word: 'Sholay', hint: 'Coin toss' },
      { word: '3 Idiots', hint: 'Engineering hostel' },
      { word: 'K3G', hint: 'Helicopter landing' },
      { word: 'Hera Pheri', hint: 'Wrong number' },
      { word: 'Dhurandhar', hint: '2025 blockbuster' },
      { word: 'Dangal', hint: 'Wrestling' },
      { word: 'Jab We Met', hint: 'Missed train' },
      { word: 'YJHD', hint: 'Manali trip' },
      { word: 'Drishyam', hint: '2nd October' },
      { word: 'Stree', hint: 'Kal aana' },
      { word: 'Lagaan', hint: 'Tax cricket match' }
    ],
    'Festivals': [
      { word: 'Diwali', hint: 'Lights & cards' },
      { word: 'Holi', hint: 'Colors & bhang' },
      { word: 'Navratri', hint: 'Nine nights dance' },
      { word: 'Eid', hint: 'Seviyan & eidi' },
      { word: 'Ganesh Chaturthi', hint: 'Modak & visarjan' },
      { word: 'Raksha Bandhan', hint: 'Sibling envelope' },
      { word: 'Pongal', hint: 'Harvest pot' },
      { word: 'Onam', hint: 'Banana leaf feast' },
      { word: 'Lohri', hint: 'Bonfire & popcorn' },
      { word: 'Christmas', hint: 'Plum cake' }
    ],
    'Daily Life': [
      { word: 'Ceiling Fan', hint: 'Summer lifesaver' },
      { word: 'Pressure Cooker', hint: 'Whistle count' },
      { word: 'Auto Rickshaw', hint: 'Meter broken' },
      { word: 'Wedding Card', hint: 'Sweets attached' },
      { word: 'Power Cut', hint: 'Inverter beep' },
      { word: 'Chai Glass', hint: 'Cutting size' },
      { word: 'Exam Hall', hint: 'Supplementary sheet' },
      { word: 'Airport Lounge', hint: 'Credit card flex' },
      { word: 'Family WhatsApp', hint: 'Good morning rose' },
      { word: 'Tupperware Box', hint: 'Never returned' }
    ]
  },

  mostLikely: {
    Chill: [
      'Most likely to cry during a sad Bollywood montage',
      'Most likely to arrive 2 hours early to the airport "just in case"',
      'Most likely to start a Goa trip plan and cancel 2 days before',
      'Most likely to survive an entire weekend on Maggi and iced chai',
      'Most likely to adopt a stray dog they met 5 minutes ago',
      'Most likely to spend 40 minutes picking a movie and then fall asleep',
      'Most likely to accidentally tip double because of awkward math',
      'Most likely to have 94 unread tabs open on their phone'
    ],
    Chaotic: [
      'Most likely to accidentally get recruited by Vishal Mega Mart memes',
      'Most likely to start a dance-off at a completely serious dinner',
      'Most likely to text their ex at 2 AM during Mercury retrograde',
      'Most likely to argue with a Google Maps voice in full confidence',
      'Most likely to join a stranger’s baraat for the free snacks',
      'Most likely to drop "6-7" in a formal job interview',
      'Most likely to go viral for a questionable Instagram reel',
      'Most likely to lose their phone while using its flashlight'
    ],
    'Desi Household': [
      'Most likely to get caught sneaking snacks after midnight',
      'Most likely to forget to turn off the gas when Mom called',
      'Most likely to become the family’s designated IT support forever',
      'Most likely to lose a Tupperware box and never recover emotionally',
      'Most likely to negotiate ₹20 off a ₹50 auto ride out of principle',
      'Most likely to pretend to be asleep when guests ring the bell',
      'Most likely to get roasted hardest at the family WhatsApp group',
      'Most likely to save butter cookie tins strictly for sewing kits'
    ],
    'Late Night': [
      'Most likely to reveal a secret they swore they’d take to the grave',
      'Most likely to confess a crush via a Spotify playlist link',
      'Most likely to order 3 AM biryani for "everyone" and eat 80%',
      'Most likely to start a deep 2-hour debate about parallel universes',
      'Most likely to book a spontaneous 6 AM flight they’ll regret',
      'Most likely to stalk someone’s LinkedIn profile from 2019',
      'Most likely to turn karaoke night into an emotional ballad concert',
      'Most likely to say "last drink / last round" four times in a row'
    ]
  },

  nhie: {
    Chill: [
      'Never have I ever called a croissant "Prashant" on purpose',
      'Never have I ever rewatched Yeh Jawaani Hai Deewani more than 5 times',
      'Never have I ever left an item in my cart for 3 months waiting for a sale',
      'Never have I ever pretended to understand a movie ending just to look smart',
      'Never have I ever eaten ice cream straight out of the tub at midnight',
      'Never have I ever googled the plot of a horror movie before watching it'
    ],
    Chaotic: [
      'Never have I ever stalked a friend’s crush like a CBI officer',
      'Never have I ever sent a screenshot of a chat to the person IN the chat',
      'Never have I ever crashed a wedding just for the paneer tikka',
      'Never have I ever lied about being "5 minutes away" while still in the shower',
      'Never have I ever rage-quit a board game or Ludo match',
      'Never have I ever ghosted a group chat for 2 weeks then popped back in with a meme'
    ],
    'Desi Household': [
      'Never have I ever blamed my sibling for something I definitely broke',
      'Never have I ever hidden my report card or exam mark from my parents',
      'Never have I ever lied and said "traffic was crazy" to escape an auntie visit',
      'Never have I ever secretly checked my parents’ WhatsApp forwards for laughs',
      'Never have I ever eaten the last piece of mithai and put the empty box back',
      'Never have I ever faked a phone call to dodge a nosy relative'
    ],
    'Late Night': [
      'Never have I ever sent a risky 2 AM text and immediately put my phone on airplane mode',
      'Never have I ever had a sneaky link nobody in this room knows about',
      'Never have I ever drunk-dialed or voice-noted an ex',
      'Never have I ever fallen for someone purely because of their music taste',
      'Never have I ever stayed up till sunrise talking to someone I just met',
      'Never have I ever regretted something I posted on my Close Friends story'
    ]
  },

  wavelength: [
    ['Cringe', 'Iconic'],
    ['Budget', 'Ambani'],
    ['Zero Aura', 'Infinite Aura'],
    ['Desi Mom Approved', 'Instant Chappal'],
    ['Overrated', 'Masterpiece'],
    ['Mild Chai', 'Cutting Masala'],
    ['Green Flag', 'Red Flag'],
    ['Harmless White Lie', 'Call the Police'],
    ['Background Character', 'Main Character'],
    ['5-Minute Fix', 'Needs a Restart'],
    ['Sweet', 'Spicy'],
    ['Nostalgic Classic', 'Brand New Hype'],
    ['Awkward Silence', 'Unfiltered Chaos'],
    ['Office Appropriate', 'HR Meeting Immediately'],
    ['Casual Hangout', 'Big Fat Indian Wedding'],
    ['Forgivable', 'Unforgivable Betrayal'],
    ['Early Bird', '3 AM Maggi Gremlin'],
    ['Underrated Gem', 'Everywhere on Reels']
  ]
};
