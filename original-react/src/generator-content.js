const FALLBACK_QUOTES = [
  { text: "A clear next step is enough to begin moving forward.", author: "ChangeGrows", theme: "Motivation" },
  { text: "A quieter mind begins with giving one moment your full attention.", author: "ChangeGrows", theme: "Calm" },
  { text: "Growth can be measured in the care you bring to the next small choice.", author: "ChangeGrows", theme: "Growth" },
];

const AFFIRMATIONS = {
  "Self-kindness": [
    "I can speak to myself with patience while I learn.",
    "My needs deserve my attention and care.",
    "One difficult moment does not define my whole story.",
    "I can offer myself the same understanding I give to others.",
    "I am allowed to learn without criticizing every step.",
    "I can acknowledge what is hard without overlooking what is helping me.",
  ],
  "Confidence": [
    "I can trust myself to work out the next step.",
    "My perspective has value, even when I express it quietly.",
    "I can begin before I feel completely ready.",
    "I am capable of learning what I do not know yet.",
    "I can take up space while remaining considerate of others.",
    "My progress does not need to look like anyone else's.",
  ],
  "Calm": [
    "I can return my attention to what is happening right now.",
    "I can pause and choose how I want to respond.",
    "I do not have to solve every question in this moment.",
    "I can make room for a slower breath and a clearer thought.",
    "I can meet this moment one manageable step at a time.",
    "I can let urgency settle before deciding what comes next.",
  ],
  "Motivation": [
    "A small action is still meaningful progress.",
    "I can give my attention to the next useful step.",
    "I can keep learning through effort, feedback, and practice.",
    "My direction matters more than a perfect first attempt.",
    "I can make steady progress without rushing the process.",
    "I have the ability to begin again with what I know now.",
  ],
  "Gratitude": [
    "I can notice one good thing that is already here.",
    "I can appreciate the people and efforts that support me.",
    "There is value in paying attention to ordinary moments.",
    "I can recognize what is working alongside what needs care.",
    "I can make space for appreciation without ignoring difficulty.",
    "I can receive this moment with a little more attention.",
  ],
  "Rest": [
    "Rest is a useful part of how I care for myself.",
    "I can set down what does not need to be solved tonight.",
    "My worth is not measured by how much I complete.",
    "I can give myself permission to pause and recover.",
    "I can finish this day without finishing every task.",
    "I can return to tomorrow with renewed attention.",
  ],
};

const GATHAS = [
  { category: "Morning", moment: "Waking up", lines: ["A new morning opens,", "light reaches this room,", "I meet the day as it arrives."], reflection: "Notice the first light, the surface beneath you, and the feeling of beginning again." },
  { category: "Morning", moment: "Beginning work", lines: ["I settle into this place,", "one clear task comes into view,", "my attention begins here."], reflection: "Choose one useful next step and give it your attention before moving to the next." },
  { category: "Morning", moment: "Getting ready", lines: ["My hands prepare for the day,", "each small action has its place,", "I move with care."], reflection: "Notice the familiar movements of getting ready and the sensations that accompany them." },
  { category: "Eating", moment: "Eating a meal", lines: ["This food has traveled far,", "I pause to receive it,", "I nourish myself with gratitude."], reflection: "Notice the colors, flavors, and textures of the meal, along with the work that brought it to you." },
  { category: "Eating", moment: "Drinking water", lines: ["Cool water meets my hands,", "each sip brings me back,", "care can be this simple."], reflection: "Feel the glass and the temperature of the water. Give each sip your attention." },
  { category: "Eating", moment: "Making tea or coffee", lines: ["Warmth gathers in this cup,", "steam rises and disappears,", "I stay with this pause."], reflection: "Notice the aroma, warmth, and small sounds involved in preparing your drink." },
  { category: "Movement", moment: "Walking", lines: ["The ground receives each step,", "the air moves around me,", "I arrive as I go."], reflection: "Feel your steps and notice the space around you while staying aware of your surroundings." },
  { category: "Movement", moment: "Stepping outside", lines: ["The open sky above,", "the ground beneath my feet,", "the world meets me here."], reflection: "Notice the air on your skin, a nearby sound, or the shape of something growing." },
  { category: "Movement", moment: "Stretching", lines: ["I notice where I hold tension,", "I move within my own range,", "I listen as I go."], reflection: "Move gently and pay attention to what feels comfortable for your body today." },
  { category: "Work", moment: "Studying", lines: ["One page, one thought,", "one question at a time,", "learning unfolds here."], reflection: "Bring your attention back to the line, problem, or idea directly in front of you." },
  { category: "Work", moment: "Taking a break", lines: ["I step away from the task,", "my attention has room to rest,", "I will return in time."], reflection: "Let your eyes and attention move away from the task. Notice something beyond the screen or page." },
  { category: "Work", moment: "Finishing a task", lines: ["This part is complete,", "I notice the effort it took,", "I make room for what follows."], reflection: "Take a moment to recognize what you finished before turning toward the next responsibility." },
  { category: "Waiting", moment: "Standing in line", lines: ["I have arrived at this pause,", "my feet meet the ground,", "I wait with patient attention."], reflection: "Notice your feet, the sounds nearby, and the space around you while you wait." },
  { category: "Waiting", moment: "Waiting for a reply", lines: ["The answer is not here yet,", "I return to what is present,", "I can leave room for time."], reflection: "Notice the urge to check again, then gently return your attention to the activity in front of you." },
  { category: "Waiting", moment: "Sitting in traffic", lines: ["The road asks me to pause,", "I keep attention on the journey,", "I move when it is time."], reflection: "Stay attentive to driving and the road. Let the pause remind you to remain present and patient." },
  { category: "Transitions", moment: "Opening a door", lines: ["My hand meets the handle,", "one space gives way to another,", "I enter with attention."], reflection: "Notice the movement of opening the door and arriving in the next space." },
  { category: "Transitions", moment: "Returning home", lines: ["The day has carried me here,", "I set down what can wait,", "I arrive in this space."], reflection: "Notice the transition from outside responsibilities into the place where you can settle." },
  { category: "Transitions", moment: "Washing the dishes", lines: ["Warm water moves around each plate,", "one thing is cared for at a time,", "ordinary work becomes attention."], reflection: "Notice the water, the sound of each dish, and the steady movement of your hands." },
  { category: "Rest", moment: "Preparing for sleep", lines: ["The room grows quiet,", "I set down what can wait,", "night gives space to begin again."], reflection: "Notice what is still on your mind and identify what can wait until another day." },
  { category: "Rest", moment: "Taking a quiet moment", lines: ["Nothing needs to be added,", "I feel this breath arrive,", "I stay for this moment."], reflection: "Let your attention rest on the natural rhythm of breathing without trying to force it." },
  { category: "Rest", moment: "Turning off the lights", lines: ["The room softens into evening,", "the day releases its hold,", "I welcome the quiet."], reflection: "Notice the shift in the room as the lights go out and allow it to mark a transition toward rest." },
];


export const GENERATOR_DATA = {affirmations:AFFIRMATIONS,gathas:GATHAS,fallbackQuotes:FALLBACK_QUOTES};

/* Exact public Wellness library texts recovered from Base44. */
const groups = [
  {
    title: "Morning Grounding",
    intro: "Words for beginning the day without demanding that you have everything figured out.",
    items: [
      ["I can take this day one step at a time.", "A full day does not need to be solved all at once. One clear next step is enough to begin, and the rest can take shape as you move."],
      ["I bring something valuable to the room.", "Your presence, perspective and effort have value before anyone measures the result. You do not need to perform perfectly to contribute."],
      ["I am open to a fresh start.", "A new beginning does not require a dramatic change. It may be a different response, a small decision or a chance to approach one moment with more care."],
    ],
  },
  {
    title: "Self-Kindness",
    intro: "Gentle statements for moments when your inner voice has become harder than it needs to be.",
    items: [
      ["I can treat myself with the same patience I offer others.", "Patience is not something you have to earn by getting everything right. It is a way of meeting yourself while you learn and work things out."],
      ["One difficult moment does not define me.", "A mistake, awkward conversation or disappointing result is one part of a much larger story. It does not contain the whole of who you are."],
      ["My needs are worth listening to.", "Noticing what you need gives you useful information. You can take that information seriously without having every answer immediately."],
    ],
  },
  {
    title: "Calm Energy",
    intro: "Steady words for busy days, uncertainty and moments that call for a slower pace.",
    items: [
      ["I can focus on what is in front of me.", "The whole picture may feel complicated. Bringing your attention to the next useful task can make the present moment easier to work with."],
      ["I have handled hard moments before.", "Past challenges are part of your experience, including the ways you adapted and kept going. You can draw on that experience without needing to predict every outcome."],
      ["I can pause before I respond.", "A pause creates room between a feeling and your next action. Even a brief moment can help you choose words that reflect what matters to you."],
    ],
  },
  {
    title: "Evening Rest",
    intro: "A softer landing at the end of a full day.",
    items: [
      ["I have done enough for today.", "There will always be another task waiting. Letting today come to a close gives your attention a chance to settle before tomorrow begins."],
      ["I can leave some questions for another day.", "Not every question needs an answer tonight. It is reasonable to set something down and return to it with a clearer perspective."],
      ["I am allowed to be a work in progress.", "Growth is rarely a straight line. You can recognize what you learned today while still giving yourself room to keep learning."],
    ],
  },
];

const confidenceGroup = {
  title: "Confidence & Self-Belief",
  intro: "Grounded reminders for trusting your abilities, taking up space and meeting challenges with courage.",
  items: [
    ["I can trust myself to figure out the next step.", "Confidence does not require knowing exactly how everything will unfold. You can draw on what you know, make a thoughtful choice and adjust as you learn."],
    ["My voice and perspective deserve to be heard.", "You do not need to have the perfect words or the loudest presence to contribute something meaningful. Your perspective has value."],
    ["I can do things before I feel completely ready.", "Courage often grows through action. A first attempt gives you experience that waiting for perfect certainty cannot provide."],
    ["I am capable of learning what I do not know yet.", "A skill you have not mastered is not proof that you lack ability. Practice, feedback and patience give you room to improve."],
    ["I do not need to compare my progress with someone else’s.", "Your circumstances, experience and pace are your own. Another person’s progress does not take anything away from what you are building."],
    ["I can take up space without apologizing for being myself.", "You can be considerate of others while still expressing your needs, sharing an idea and allowing yourself to be seen."],
  ],
};


const practices = [
  { moment: "Waking Up", verse: ["A new morning opens,", "light reaches the room,", "I meet this day as it arrives."], reflection: "Before the day fills with plans, notice that you have arrived at a new beginning. Feel the surface beneath you and take in the light around you." },
  { moment: "Brushing My Teeth", verse: ["I care for this body,", "I begin with this small act,", "I carry care into my day."], reflection: "Feel the toothbrush in your hand and notice the simple rhythm of caring for your teeth. Let this familiar task be a moment of attention." },
  { moment: "Washing My Face", verse: ["Cool water meets my skin,", "my hands move gently,", "I greet myself with care."], reflection: "Notice the temperature of the water and the movement of your hands. This is a simple way to arrive in your body at the beginning or end of the day." },
  { moment: "Taking a Shower", verse: ["Water moves across my skin,", "I feel its warmth and movement,", "I am here for this moment."], reflection: "Notice the sound of the water, its temperature, and the feeling against your skin. Let the shower be an experience you are actually present for." },
  { moment: "Getting Dressed", verse: ["I choose what will carry me today,", "I feel the fabric against my skin,", "I meet the day as I am."], reflection: "Notice the texture of your clothes and the movements involved in getting ready. You are preparing to step into the day one small action at a time." },
  { moment: "Putting On My Shoes", verse: ["I feel the ground waiting,", "I prepare to move with care,", "the next step starts here."], reflection: "Feel your feet inside your shoes and notice the ground beneath you. Let this be a small transition into wherever you are going." },
  { moment: "Walking Across a Parking Lot", verse: ["My feet meet the ground,", "I notice the space around me,", "I arrive with each step."], reflection: "Notice your steps, the ground, and the movement around you. Keep your attention on your surroundings as you make your way to the next place." },
  { moment: "Walking to My Destination", verse: ["The path unfolds beneath me,", "my pace belongs to this moment,", "I move with steady attention."], reflection: "Feel the rhythm of your steps and notice what is around you. Let the walk be more than the distance between two places." },
  { moment: "Waiting at a Crosswalk", verse: ["I pause at the edge,", "I notice the movement around me,", "I wait with patient attention."], reflection: "While you wait for the signal, notice the street, the sounds, and the feeling of standing still. Stay aware of traffic and your surroundings." },
  { moment: "Getting Into the Car", verse: ["I settle into my seat,", "I take a breath before moving,", "I begin this journey with care."], reflection: "Settle into the seat, adjust your mirrors, and notice that you have arrived at the start of a journey. Give driving your full attention once you begin moving." },
  { moment: "Drinking a Glass of Water", verse: ["Cool water meets my lips,", "I notice each swallow,", "I care for what carries me."], reflection: "Notice the glass in your hand, the temperature of the water, and each sip. Let hydration become a moment of care rather than an automatic action." },
  { moment: "Making Coffee or Tea", verse: ["The cup warms my hands,", "the scent rises with the steam,", "I give this moment my attention."], reflection: "Notice the sound of the kettle or coffee maker, the aroma, and the warmth of the cup. Let the preparation itself be part of the pause." },
  { moment: "Eating a Meal", verse: ["This food has traveled far,", "I take time to receive it,", "I nourish myself with gratitude."], reflection: "Notice the colors, flavors, and textures of your food. Consider the people and work involved in bringing it to your table." },
  { moment: "Washing My Hands", verse: ["Water runs over my hands,", "I feel this simple action,", "I return to what is here."], reflection: "Feel the water and soap, notice your hands moving, and take in this brief pause between activities." },
  { moment: "Washing the Dishes", verse: ["Warm water moves around each plate,", "one thing is cared for at a time,", "ordinary work becomes attention."], reflection: "Notice the warmth of the water, the sound of each dish, and the repeated movement of your hands. Focus on the dish in front of you." },
  { moment: "Standing in Line", verse: ["I have arrived at this pause,", "I soften my need to rush,", "I let this moment be enough."], reflection: "Notice your feet on the floor and the space around you. Let waiting be a pause rather than a problem to fight." },
  { moment: "Waiting for an Elevator", verse: ["The doors have not opened yet,", "I feel the ground beneath me,", "I do not need to rush this breath."], reflection: "Notice the floor beneath your feet and the sounds in the building. Give yourself a moment before moving on." },
  { moment: "Opening a Door", verse: ["My hand meets the handle,", "I notice the threshold,", "I enter with attention."], reflection: "Feel your hand on the handle and notice the transition from one space to another. Arrive where you are going." },
  { moment: "Folding Laundry", verse: ["I fold one piece at a time,", "my hands know this simple rhythm,", "care lives in ordinary tasks."], reflection: "Notice the fabric, the repeated folds, and the steady movement of your hands. One piece at a time is enough." },
  { moment: "Taking Out the Trash", verse: ["I carry what is finished outside,", "I make room for what comes next,", "small tasks also have their place."], reflection: "Notice the weight in your hands and the movement from inside to outside. A small task is still a completed act of care for your space." },
  { moment: "Sitting Down to Work or Study", verse: ["I settle into this place,", "I choose the next useful step,", "my attention begins here."], reflection: "Feel yourself settle into the chair. Choose one task to begin with and let your attention rest there." },
  { moment: "Stepping Outside", verse: ["The open sky above,", "the ground beneath my feet,", "the world meets me here."], reflection: "Notice the air on your skin, a nearby sound, or the shape of a leaf. Simply give your attention to the world around you." },
  { moment: "Turning Off the Lights", verse: ["The room grows quiet,", "the day releases its hold,", "I welcome the evening."], reflection: "Notice the room changing as the lights go out. Let this small action mark a transition toward the close of the day." },
  { moment: "Before Sleep", verse: ["The day is growing quiet,", "I set down what can wait,", "night gives room to begin again."], reflection: "Notice what is still on your mind, then consider which parts can wait until tomorrow. Let the transition toward sleep be simple and unhurried." },
];


export const AFFIRMATION_LIBRARY = {groups,confidenceGroup};
export const GATHA_LIBRARY = practices;

/* Original Base44 Eight Pillars educational content. */
const pillars = [
  { title: "Emotional", image: "foggy-conifers", description: "How you feel matters. This is about understanding your emotions, finding support, and having room to work through difficult days.", examples: "Mental health · Stress · Self-understanding · Resilience" },
  { title: "Physical", image: "alpine-meadow-sunrise", description: "Taking care of your body through movement, nourishing food, good sleep, and the care that keeps you healthy.", examples: "Movement · Nutrition · Sleep · Preventive care" },
  { title: "Social", image: "palm-cove-golden-hour", description: "The people in your life matter. Connection, friendship, family, and community all have a place in your well-being.", examples: "Friendships · Family · Belonging · Community" },
  { title: "Intellectual", image: "wildflower-valley", description: "Keep learning, asking questions, making things, and exploring ideas that interest you.", examples: "Learning · Reading · Creativity · New skills" },
  { title: "Spiritual", image: "peaks-mirror-dusk", description: "Make space for what gives your life meaning. That may be faith, your values, time in nature, or quiet reflection.", examples: "Purpose · Faith · Values · Reflection" },
  { title: "Occupational", image: "golden-grassland", description: "Your work is part of your life. Finding purpose in it, growing your career, or building a business can matter to your well-being.", examples: "Career · Entrepreneurship · Meaningful work · Balance" },
  { title: "Financial", image: "canyon-at-dusk", description: "Money affects your choices and your peace of mind. Learn to manage it, save, plan ahead, and build a more secure future.", examples: "Budgeting · Saving · Financial knowledge · Income" },
  { title: "Environmental", image: "sea-cliffs-sunset", description: "The places around you affect how you feel. A safe, comfortable space and time outdoors both count.", examples: "Home · Nature · Safe spaces · Sustainability" },
];


export const WELLNESS_PILLARS = pillars;
