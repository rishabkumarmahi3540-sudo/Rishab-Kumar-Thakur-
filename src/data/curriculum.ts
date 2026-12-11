export type TrackId = 'coding-basics' | 'python' | 'hardware' | 'electronics';

export type LabType =
  | 'binary'
  | 'logic-gates'
  | 'flowchart'
  | 'python'
  | 'motherboard'
  | 'ports'
  | 'cpu-cycle'
  | 'ohms-law'
  | 'led-breadboard'
  | 'series-parallel';

export interface TutorialStep {
  title: string;
  explanation: string;
  analogy: string;
  codeSnippet?: string;
  keyTakeaway: string;
}

export interface QuizQuestion {
  id: string;
  topic: TrackId;
  question: string;
  options: string[];
  correctIndex: number;
  simpleExplanation: string;
}

export interface Lesson {
  id: string;
  trackId: TrackId;
  order: number;
  title: string;
  durationMin: number;
  xpReward: number;
  summary: string;
  labType: LabType;
  labPrompt: string;
  pythonStarter?: string;
  pythonExpectedHint?: string;
  steps: TutorialStep[];
  quiz: QuizQuestion[];
}

export interface Track {
  id: TrackId;
  title: string;
  shortTitle: string;
  tagline: string;
  level: string;
  image?: string;
  accentHex: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  subtitle: string;
  requirementText: string;
  accentColor: string;
  symbol: 'star' | 'binary' | 'code' | 'cpu' | 'bolt' | 'check' | 'trophy' | 'medal';
}

export const HERO_WORKSHOP_IMAGE =
  '/src/assets/images/hero_cs_workshop_1797004536368.jpg';

export const TRACKS: Track[] = [
  {
    id: 'coding-basics',
    title: 'Coding Basics & Logic',
    shortTitle: 'Coding Basics',
    tagline: 'Understand how computers think using 0s and 1s, logic gates, and clear step-by-step decisions.',
    level: 'Absolute Beginner',
    image: '/src/assets/images/track_coding_basics_1797004537639.jpg',
    accentHex: '#0284C7',
  },
  {
    id: 'python',
    title: 'Python Programming',
    shortTitle: 'Python',
    tagline: 'Write and run real Python code in your browser—from your first print statement to loops and functions.',
    level: 'Beginner Coding',
    image: '/src/assets/images/track_python_lab_1797004538252.jpg',
    accentHex: '#059669',
  },
  {
    id: 'hardware',
    title: 'Computer Hardware Basics',
    shortTitle: 'Hardware',
    tagline: 'Look inside a real computer to see how the CPU, RAM, storage, ports, and system bus work together.',
    level: 'Hands-On Systems',
    image: '/src/assets/images/track_hardware_electronics_1797004539206.jpg',
    accentHex: '#0F766E',
  },
  {
    id: 'electronics',
    title: 'Basic Electronics & Circuits',
    shortTitle: 'Electronics',
    tagline: 'Explore voltage, current, resistors, LEDs, and series vs. parallel circuits with live interactive labs.',
    level: 'Practical Circuits',
    accentHex: '#D97706',
  },
];

export const LESSONS: Lesson[] = [
  // ===================== TRACK 1: CODING BASICS =====================
  {
    id: 'coding-binary',
    trackId: 'coding-basics',
    order: 1,
    title: 'How Computers Think: 0s and 1s',
    durationMin: 6,
    xpReward: 50,
    summary: 'Learn why computers only use two signals—OFF (0) and ON (1)—and how those tiny switches build every number and letter.',
    labType: 'binary',
    labPrompt: 'Flip the 8 switches below to build any number from 0 to 255. Try making 42 or the letter "A" (65)!',
    steps: [
      {
        title: 'Everything starts with a switch',
        explanation:
          'Inside every phone and laptop are billions of tiny switches called transistors. Each switch can only be in two states: OFF (0) or ON (1). One single 0 or 1 is called a "bit".',
        analogy:
          'Think of a bedroom light switch. It is either OFF (0) or ON (1). Computers just have billions of super-fast light switches!',
        keyTakeaway: 'A bit is the smallest unit of computer data: either 0 (OFF) or 1 (ON).',
      },
      {
        title: 'Grouping 8 bits into a Byte',
        explanation:
          'One switch cannot hold much information. So computers group 8 bits together into a "byte". Each switch position is worth double the one to its right: 1, 2, 4, 8, 16, 32, 64, and 128.',
        analogy:
          'Imagine 8 boxes of coins labeled 128, 64, 32, 16, 8, 4, 2, and 1. Turning a switch ON means you add that box to your total.',
        keyTakeaway: '8 bits = 1 byte, which can represent any whole number from 0 to 255.',
      },
      {
        title: 'How numbers become text (ASCII)',
        explanation:
          'Computers store letters by giving each letter a secret number code called ASCII. For example, capital "A" is 65 (01000001 in binary), and "B" is 66.',
        analogy:
          'It works just like a classroom secret code where A = 65, B = 66, and C = 67 so computers know which letter to draw on screen.',
        keyTakeaway: 'Text, photos, and music are all stored as patterns of 0s and 1s.',
      },
    ],
    quiz: [
      {
        id: 'cb1-q1',
        topic: 'coding-basics',
        question: 'What are the only two values a single computer bit can hold?',
        options: ['0 and 1', '1 and 10', 'A and B', '0 and 9'],
        correctIndex: 0,
        simpleExplanation: 'A bit represents one electronic switch, so it can only be 0 (OFF) or 1 (ON).',
      },
      {
        id: 'cb1-q2',
        topic: 'coding-basics',
        question: 'How many bits make up 1 byte?',
        options: ['4 bits', '8 bits', '16 bits', '100 bits'],
        correctIndex: 1,
        simpleExplanation: '1 byte is always a group of 8 bits, enough to store one standard keyboard letter.',
      },
      {
        id: 'cb1-q3',
        topic: 'coding-basics',
        question: 'What decimal number does the 4-bit binary number 0101 equal? (Place values: 8, 4, 2, 1)',
        options: ['3', '5', '6', '10'],
        correctIndex: 1,
        simpleExplanation: 'The switches for 4 and 1 are ON, so 4 + 1 = 5.',
      },
      {
        id: 'cb1-q4',
        topic: 'coding-basics',
        question: 'How does a computer store the capital letter "A"?',
        options: [
          'It draws a tiny photograph of the letter',
          'It saves a number code (65) as binary 0s and 1s',
          'It uses a special alphabet chip only for A-Z',
          'It cannot store letters at all',
        ],
        correctIndex: 1,
        simpleExplanation: 'Computers use the ASCII table to map letters like "A" (65) to binary numbers.',
      },
    ],
  },
  {
    id: 'coding-logic-gates',
    trackId: 'coding-basics',
    order: 2,
    title: 'Logic Gates & Smart Decisions',
    durationMin: 7,
    xpReward: 50,
    summary: 'See how simple AND, OR, NOT, and XOR gates combine 0s and 1s so computers can make decisions.',
    labType: 'logic-gates',
    labPrompt: 'Toggle Input A and Input B ON or OFF, and switch between AND, OR, NOT, and XOR gates to watch the output change!',
    steps: [
      {
        title: 'What is a Logic Gate?',
        explanation:
          'A logic gate is a tiny electronic decision-maker. It takes one or two inputs (0 or 1) and follows a strict rule to produce an output (0 or 1).',
        analogy:
          'Think of a safety gate at a roller coaster: it only opens if BOTH your seatbelt is clicked AND the bar is locked down.',
        keyTakeaway: 'Logic gates turn simple true/false inputs into a reliable true/false output.',
      },
      {
        title: 'AND vs. OR Gates',
        explanation:
          'An AND gate outputs 1 ONLY when BOTH inputs are 1. An OR gate outputs 1 if AT LEAST ONE input is 1.',
        analogy:
          'AND = You need your phone AND charger to charge it. OR = You can unlock your phone with your passcode OR your face.',
        keyTakeaway: 'AND requires all inputs to be ON; OR needs just one input to be ON.',
      },
      {
        title: 'NOT and XOR Gates',
        explanation:
          'A NOT gate flips the signal: 1 becomes 0, and 0 becomes 1. An XOR ("exclusive OR") gate outputs 1 only when the two inputs are DIFFERENT.',
        analogy:
          'A NOT gate is like the word "opposite". An XOR gate is like a hallway light with two switches: flipping either switch changes the light.',
        keyTakeaway: 'Millions of tiny logic gates connected together form a computer processor.',
      },
    ],
    quiz: [
      {
        id: 'cb2-q1',
        topic: 'coding-basics',
        question: 'If Input A is 1 and Input B is 0, what does an AND gate output?',
        options: ['1 (ON)', '0 (OFF)', '2', 'It depends on the computer'],
        correctIndex: 1,
        simpleExplanation: 'An AND gate needs BOTH inputs to be 1. Since B is 0, the output is 0.',
      },
      {
        id: 'cb2-q2',
        topic: 'coding-basics',
        question: 'If Input A is 0 and Input B is 1, what does an OR gate output?',
        options: ['0 (OFF)', '1 (ON)', 'Error', 'Nothing'],
        correctIndex: 1,
        simpleExplanation: 'An OR gate outputs 1 whenever at least one input is 1.',
      },
      {
        id: 'cb2-q3',
        topic: 'coding-basics',
        question: 'What does a NOT gate do to an input of 1?',
        options: ['Keeps it as 1', 'Flips it to 0', 'Doubles it to 2', 'Turns off the computer'],
        correctIndex: 1,
        simpleExplanation: 'A NOT gate always reverses the input: 1 becomes 0, and 0 becomes 1.',
      },
      {
        id: 'cb2-q4',
        topic: 'coding-basics',
        question: 'When does an XOR gate output 1?',
        options: [
          'When both inputs are 1',
          'When both inputs are 0',
          'When the two inputs are different (one is 1 and one is 0)',
          'Always',
        ],
        correctIndex: 2,
        simpleExplanation: 'XOR stands for Exclusive OR—it outputs 1 only when the inputs do not match.',
      },
    ],
  },
  {
    id: 'coding-algorithms',
    trackId: 'coding-basics',
    order: 3,
    title: 'Algorithms, Variables & Flowcharts',
    durationMin: 6,
    xpReward: 50,
    summary: 'Learn how to break any big problem into clear step-by-step instructions before writing a single line of code.',
    labType: 'flowchart',
    labPrompt: 'Adjust the test score slider below and watch which path the algorithm takes through the decision flowchart!',
    steps: [
      {
        title: 'An Algorithm is just a recipe',
        explanation:
          'An algorithm is a clear, ordered list of steps to solve a problem. Computers follow your steps literally—they never guess what you meant.',
        analogy:
          'Making a sandwich is an algorithm: 1. Take two slices of bread. 2. Spread peanut butter. 3. Put the slices together.',
        keyTakeaway: 'Clear order matters: mixing up steps in an algorithm leads to bugs.',
      },
      {
        title: 'Variables are labeled storage boxes',
        explanation:
          'Programs need to remember things like a player’s score or a student’s name. A variable is simply a named box that holds a value you can read or update later.',
        analogy:
          'Think of a jar labeled "score" with the number 10 inside. When you win a point, you swap the paper inside to 11.',
        keyTakeaway: 'Variables store changing data under a clear, easy-to-read name.',
      },
      {
        title: 'Branching with If / Else decisions',
        explanation:
          'Flowcharts use a diamond shape for questions (like "Is score >= 70?"). If the answer is YES, the program takes one path; if NO, it takes the other.',
        analogy:
          'Looking out the window before school: IF it is raining, grab an umbrella; ELSE wear sunglasses.',
        keyTakeaway: 'Sequence, variables, and decisions are the building blocks of all programming languages.',
      },
    ],
    quiz: [
      {
        id: 'cb3-q1',
        topic: 'coding-basics',
        question: 'In simple words, what is an algorithm?',
        options: [
          'A brand of computer chip',
          'A step-by-step list of instructions to solve a problem',
          'A cable that connects the screen',
          'A type of internet password',
        ],
        correctIndex: 1,
        simpleExplanation: 'An algorithm is an ordered recipe of clear steps that solves a specific task.',
      },
      {
        id: 'cb3-q2',
        topic: 'coding-basics',
        question: 'What is the best real-world analogy for a variable in coding?',
        options: [
          'A labeled box that stores a value you can change',
          'A power cord',
          'A computer screen pixel',
          'A printer cartridge',
        ],
        correctIndex: 0,
        simpleExplanation: 'Variables hold data under a name so your program can use and update that data.',
      },
      {
        id: 'cb3-q3',
        topic: 'coding-basics',
        question: 'In a flowchart, what does a diamond shape usually represent?',
        options: ['The end of the program', 'A decision (Yes/No question)', 'A decorative border', 'A power source'],
        correctIndex: 1,
        simpleExplanation: 'Flowcharts use diamonds for decisions like "Is score >= 70?" that split into two paths.',
      },
      {
        id: 'cb3-q4',
        topic: 'coding-basics',
        question: 'Why does the order of steps matter in an algorithm?',
        options: [
          'Computers execute instructions in the exact order given',
          'Order does not matter at all',
          'Only on weekends',
          'Computers always read backwards',
        ],
        correctIndex: 0,
        simpleExplanation: 'Computers follow instructions step-by-step from top to bottom, so wrong order causes bugs.',
      },
    ],
  },

  // ===================== TRACK 2: PYTHON PROGRAMMING =====================
  {
    id: 'python-hello',
    trackId: 'python',
    order: 4,
    title: 'Your First Python Program',
    durationMin: 7,
    xpReward: 60,
    summary: 'Write your very first Python commands using print(), comments, and plain text strings right in the live code runner.',
    labType: 'python',
    labPrompt: 'Try changing the message inside print("...") and click Run Python to see your output right away!',
    pythonStarter: `# Welcome to Python! Lines starting with # are comments.\nprint("Hello, High School Coder!")\nprint("I am learning at The AI Genius.")\nprint("2 + 3 =", 2 + 3)`,
    pythonExpectedHint: 'Click Run Python, or try adding your own print("My name is ...") line!',
    steps: [
      {
        title: 'Why Python is great for beginners',
        explanation:
          'Python is one of the world’s most popular programming languages because it reads almost like plain English. You do not need lots of confusing symbols to write working code.',
        analogy:
          'If some coding languages feel like assembling a car engine from scratch, Python feels like driving an automatic car—clean and direct.',
        keyTakeaway: 'Python powers websites, games, robots, and AI—yet starts with simple English words.',
      },
      {
        title: 'Talking to the screen with print()',
        explanation:
          'Use print() to show text or numbers on the screen. Put words inside quotation marks ("like this") so Python knows they are text (called a string).',
        analogy:
          'Think of quotation marks like speech bubbles in a comic book—anything inside is spoken word-for-word.',
        codeSnippet: 'print("Hello, World!")\nprint(2026)',
        keyTakeaway: 'Text goes inside quotes ("Hello"), while plain numbers (2026) do not need quotes.',
      },
      {
        title: 'Leaving helpful notes with # comments',
        explanation:
          'Any line that starts with # is a comment. Python completely ignores comments—they are notes for humans reading your code later.',
        analogy:
          'Comments are like sticky notes in a notebook explaining what a math formula does.',
        codeSnippet: '# This line is just a note for humans\nprint("Python ignores the # line!")',
        keyTakeaway: 'Good programmers write short # comments to keep their code easy to understand.',
      },
    ],
    quiz: [
      {
        id: 'py1-q1',
        topic: 'python',
        question: 'Which Python line correctly displays the word Welcome on the screen?',
        options: ['show("Welcome")', 'print("Welcome")', 'print(Welcome)', 'display "Welcome"'],
        correctIndex: 1,
        simpleExplanation: 'Python uses print() with quotes around text strings: print("Welcome").',
      },
      {
        id: 'py1-q2',
        topic: 'python',
        question: 'What does a # symbol do at the start of a line in Python?',
        options: [
          'Makes the text bold',
          'Creates a comment that Python ignores',
          'Deletes the file',
          'Adds two numbers together',
        ],
        correctIndex: 1,
        simpleExplanation: 'Everything after # on a line is a human note (comment) ignored by Python.',
      },
      {
        id: 'py1-q3',
        topic: 'python',
        question: 'In Python, what do we call text wrapped inside quotation marks like "Hello"?',
        options: ['A string', 'A wire', 'A loop', 'A switch'],
        correctIndex: 0,
        simpleExplanation: 'A sequence of characters inside quotes is called a string (str).',
      },
      {
        id: 'py1-q4',
        topic: 'python',
        question: 'What will print(5 + 3) display?',
        options: ['5 + 3', '8', '53', 'Error'],
        correctIndex: 1,
        simpleExplanation: 'Because there are no quotes around 5 + 3, Python calculates the math and prints 8.',
      },
    ],
  },
  {
    id: 'python-variables',
    trackId: 'python',
    order: 5,
    title: 'Variables, Math & If/Else in Python',
    durationMin: 8,
    xpReward: 60,
    summary: 'Store numbers and names in Python variables, calculate scores, and make your program respond with if and else.',
    labType: 'python',
    labPrompt: 'Change the score variable below (try 55 or 95) and run the code to see how if/elif/else picks a different message!',
    pythonStarter: `student = "Maya"\nscore = 88\nbonus = 5\ntotal = score + bonus\n\nprint("Student:", student)\nprint("Total score:", total)\n\nif total >= 90:\n    print("Grade: A - Awesome work!")\nelif total >= 70:\n    print("Grade: B - Nice job!")\nelse:\n    print("Keep practicing, you got this!")`,
    pythonExpectedHint: 'Try changing score = 60 and clicking Run Python to test the else branch!',
    steps: [
      {
        title: 'Creating variables with =',
        explanation:
          'In Python, the = sign puts a value into a variable box. Write the variable name on the left, = in the middle, and the value on the right.',
        analogy:
          'age = 15 means: "Take a box labeled age and put the number 15 inside it."',
        codeSnippet: 'name = "Alex"\nage = 15\nprint(name, "is", age)',
        keyTakeaway: 'Variable names cannot have spaces—use underscores like high_score instead.',
      },
      {
        title: 'Simple math operators',
        explanation:
          'Python works like a fast calculator: + adds, - subtracts, * multiplies, and / divides. You can store the result right inside another variable.',
        analogy:
          'Just like a spreadsheet cell that adds your quiz score and bonus points automatically.',
        codeSnippet: 'apples = 4\nprice = 2\ntotal_cost = apples * price\nprint(total_cost)',
        keyTakeaway: 'Use * (star) for multiplication and / (slash) for division in Python.',
      },
      {
        title: 'Making decisions with if, elif, else',
        explanation:
          'Use if to check a condition, followed by a colon (:). The lines underneath MUST be indented by 4 spaces so Python knows they belong inside the if block.',
        analogy:
          'Indentation works like bullet points under a heading—it shows which actions belong to that decision.',
        codeSnippet: 'battery = 15\nif battery < 20:\n    print("Plug in your charger!")\nelse:\n    print("Battery is fine.")',
        keyTakeaway: 'Always put a colon (:) after if/else and indent the code inside by 4 spaces.',
      },
    ],
    quiz: [
      {
        id: 'py2-q1',
        topic: 'python',
        question: 'Which variable name is valid in Python?',
        options: ['high score', 'high_score', '2nd_score', 'print'],
        correctIndex: 1,
        simpleExplanation: 'Python variable names cannot have spaces or start with a number, so high_score is valid.',
      },
      {
        id: 'py2-q2',
        topic: 'python',
        question: 'What symbol does Python use to multiply two numbers?',
        options: ['x', '*', '#', '&'],
        correctIndex: 1,
        simpleExplanation: 'Python uses the asterisk (*) for multiplication, like 4 * 5.',
      },
      {
        id: 'py2-q3',
        topic: 'python',
        question: 'What symbol MUST appear at the end of an if statement line in Python?',
        options: ['A semicolon ;', 'A colon :', 'A period .', 'A question mark ?'],
        correctIndex: 1,
        simpleExplanation: 'Every if, elif, and else line ends with a colon (:) before the indented lines below.',
      },
      {
        id: 'py2-q4',
        topic: 'python',
        question: 'If x = 10 and you run x = x + 5, what is the new value of x?',
        options: ['10', '5', '15', '105'],
        correctIndex: 2,
        simpleExplanation: 'Python calculates the right side first (10 + 5 = 15) and saves 15 back into x.',
      },
    ],
  },
  {
    id: 'python-loops',
    trackId: 'python',
    order: 6,
    title: 'Loops & Reusable Functions',
    durationMin: 8,
    xpReward: 60,
    summary: 'Stop repeating yourself! Use for loops to repeat tasks automatically and def functions to organize your code cleanly.',
    labType: 'python',
    labPrompt: 'Run this loop and function example! Try changing range(1, 6) to range(1, 10) or editing the greet() function.',
    pythonStarter: `def greet(name):\n    print("Welcome,", name + "!")\n\ngreet("Sam")\ngreet("Priya")\n\nprint("--- Counting Stars ---")\nfor num in range(1, 6):\n    print("Star #", num, "-> squared is", num * num)`,
    pythonExpectedHint: 'Notice how range(1, 6) stops right before 6 (it counts 1, 2, 3, 4, 5).',
    steps: [
      {
        title: 'Repeating tasks with for loops',
        explanation:
          'Instead of writing print() 10 times, a for loop repeats an indented block automatically. range(5) counts 0, 1, 2, 3, 4 (5 times total).',
        analogy:
          'A loop is like a music playlist on repeat—you write the instructions once and tell Python how many times to play them.',
        codeSnippet: 'for i in range(3):\n    print("Round:", i)',
        keyTakeaway: 'range(start, stop) starts at start and stops one number BEFORE stop.',
      },
      {
        title: 'Looping through a list of items',
        explanation:
          'A list holds multiple items inside square brackets like ["CPU", "RAM", "SSD"]. A for loop can visit each item one by one.',
        analogy:
          'Think of a backpack holding 3 books. A loop pulls out each book one at a time until the bag is empty.',
        codeSnippet: 'parts = ["CPU", "RAM", "SSD"]\nfor part in parts:\n    print("Hardware part:", part)',
        keyTakeaway: 'Lists use square brackets [ ] and make storing collections easy.',
      },
      {
        title: 'Building your own commands with def',
        explanation:
          'A function is a mini-program you name with def. Once defined, you can call it as many times as you like—even passing in different inputs!',
        analogy:
          'A function is like a microwave button labeled "Popcorn". You set the rules once, and press it whenever you need it.',
        codeSnippet: 'def double(number):\n    return number * 2\n\nprint(double(7))',
        keyTakeaway: 'Functions keep code neat, reusable, and much easier to fix.',
      },
    ],
    quiz: [
      {
        id: 'py3-q1',
        topic: 'python',
        question: 'How many times will the loop `for i in range(4):` run?',
        options: ['3 times', '4 times (0, 1, 2, 3)', '5 times', 'Forever'],
        correctIndex: 1,
        simpleExplanation: 'range(4) produces 4 numbers starting from 0: 0, 1, 2, and 3.',
      },
      {
        id: 'py3-q2',
        topic: 'python',
        question: 'Which keyword is used to create a new function in Python?',
        options: ['func', 'make', 'def', 'new'],
        correctIndex: 2,
        simpleExplanation: 'In Python, def (short for define) starts every function definition.',
      },
      {
        id: 'py3-q3',
        topic: 'python',
        question: 'Which brackets are used to create a Python list?',
        options: ['Square brackets [ ]', 'Angle brackets < >', 'Slashes / /', 'Quotation marks " "'],
        correctIndex: 0,
        simpleExplanation: 'Lists are created with square brackets, like scores = [85, 90, 95].',
      },
      {
        id: 'py3-q4',
        topic: 'python',
        question: 'What does the `return` keyword do inside a function?',
        options: [
          'Restarts the computer',
          'Sends a result value back to where the function was called',
          'Deletes the function',
          'Creates an infinite loop',
        ],
        correctIndex: 1,
        simpleExplanation: 'return hands back the calculated answer so you can print it or store it in a variable.',
      },
    ],
  },

  // ===================== TRACK 3: COMPUTER HARDWARE =====================
  {
    id: 'hardware-inside',
    trackId: 'hardware',
    order: 7,
    title: 'Inside a Computer: CPU, RAM & Storage',
    durationMin: 7,
    xpReward: 55,
    summary: 'Open up a computer case virtually and discover what the CPU, Motherboard, RAM, SSD, GPU, and Power Supply each do.',
    labType: 'motherboard',
    labPrompt: 'Click any component on the interactive motherboard diagram below to inspect its job, speed, and real-world analogy!',
    steps: [
      {
        title: 'The CPU: The Brain of the Computer',
        explanation:
          'CPU stands for Central Processing Unit. It reads instructions from your programs and performs billions of math and logic calculations every single second.',
        analogy:
          'The CPU is like a student solving math problems at lightning speed.',
        keyTakeaway: 'Without a CPU, no app, game, or Python script can run.',
      },
      {
        title: 'RAM vs. Storage (SSD/HDD)',
        explanation:
          'RAM (Random Access Memory) is super-fast temporary workspace—it clears when you turn off the computer. Storage (like an SSD) is permanent—it keeps your photos and files safe even when power is off.',
        analogy:
          'RAM is your open school desk where you spread out today’s books. Your SSD is your backpack or locker where books stay overnight.',
        keyTakeaway: 'More RAM lets you keep more apps open smoothly; more SSD space holds more files.',
      },
      {
        title: 'Motherboard, GPU & Power Supply',
        explanation:
          'The Motherboard is the main circuit board connecting every part together. The GPU draws crisp 3D graphics and helps run AI. The PSU (Power Supply Unit) converts wall electricity into safe low voltage.',
        analogy:
          'The motherboard is the city highway network connecting the brain (CPU), desk (RAM), and warehouse (SSD).',
        keyTakeaway: 'Every hardware component has a specialized job connected through the motherboard.',
      },
    ],
    quiz: [
      {
        id: 'hw1-q1',
        topic: 'hardware',
        question: 'What happens to data stored in RAM when you turn off your computer?',
        options: [
          'It stays saved forever',
          'It is cleared because RAM is temporary memory',
          'It moves to the keyboard',
          'It doubles in size',
        ],
        correctIndex: 1,
        simpleExplanation: 'RAM is volatile (temporary) memory—it needs power to hold active apps and resets on shutdown.',
      },
      {
        id: 'hw1-q2',
        topic: 'hardware',
        question: 'Which component acts as the main "brain" that runs program instructions?',
        options: ['SSD', 'CPU', 'Power Supply', 'Cooling Fan'],
        correctIndex: 1,
        simpleExplanation: 'The CPU (Central Processing Unit) fetches and executes instructions from software.',
      },
      {
        id: 'hw1-q3',
        topic: 'hardware',
        question: 'Where are your photos, Python files, and games saved permanently?',
        options: ['In the SSD or Hard Drive (Storage)', 'In the CPU fan', 'In the HDMI cable', 'Only in RAM'],
        correctIndex: 0,
        simpleExplanation: 'SSDs (Solid State Drives) and HDDs provide permanent, non-volatile storage.',
      },
      {
        id: 'hw1-q4',
        topic: 'hardware',
        question: 'What is the main job of the Motherboard?',
        options: [
          'Only cooling the CPU',
          'Connecting the CPU, RAM, storage, and ports so they can communicate',
          'Printing documents on paper',
          'Connecting to Wi-Fi without electricity',
        ],
        correctIndex: 1,
        simpleExplanation: 'The motherboard is the central printed circuit board that links all computer components together.',
      },
    ],
  },
  {
    id: 'hardware-ports',
    trackId: 'hardware',
    order: 8,
    title: 'Input, Output & Everyday Ports',
    durationMin: 6,
    xpReward: 55,
    summary: 'Tell the difference between input and output devices, and recognize USB-C, HDMI, Ethernet, and Audio ports instantly.',
    labType: 'ports',
    labPrompt: 'Click each device or port below to classify it as Input, Output, or Both and see how it connects to a computer!',
    steps: [
      {
        title: 'Input Devices: Talking TO the Computer',
        explanation:
          'Input devices send information from you (or the real world) INTO the computer. Keyboards, mice, microphones, webcams, and game controllers are all input devices.',
        analogy:
          'Input devices are like your eyes and ears—they bring information from the outside world into your brain.',
        keyTakeaway: 'If data flows FROM you INTO the computer, it is an Input device.',
      },
      {
        title: 'Output Devices: Computer Talking Back',
        explanation:
          'Output devices show or play results FROM the computer back to you. Monitors, speakers, headphones, and printers are output devices.',
        analogy:
          'Output devices are like your voice or handwriting—sharing your thoughts back with the world.',
        keyTakeaway: 'Touchscreens are special: they are BOTH input (touch) and output (display)!',
      },
      {
        title: 'Essential Ports Explained Simply',
        explanation:
          'USB-C carries data, video, and charging power in one reversible plug. HDMI carries crisp video and audio to monitors/TVs. Ethernet (RJ-45) gives super-fast wired internet.',
        analogy:
          'Ports are like specialized doors on a building—each shaped for a specific kind of delivery.',
        keyTakeaway: 'Knowing your ports helps you troubleshoot displays, audio, and internet connections fast.',
      },
    ],
    quiz: [
      {
        id: 'hw2-q1',
        topic: 'hardware',
        question: 'Which of these is an INPUT device?',
        options: ['Monitor', 'Speakers', 'Microphone', 'Printer'],
        correctIndex: 2,
        simpleExplanation: 'A microphone captures your voice and sends audio data INTO the computer.',
      },
      {
        id: 'hw2-q2',
        topic: 'hardware',
        question: 'Why is a smartphone touchscreen called BOTH an input and output device?',
        options: [
          'It displays images (output) and senses your finger taps (input)',
          'It has two batteries',
          'It uses two HDMI cables',
          'It only works outdoors',
        ],
        correctIndex: 0,
        simpleExplanation: 'The screen outputs visuals to your eyes while the touch layer takes input from your fingers.',
      },
      {
        id: 'hw2-q3',
        topic: 'hardware',
        question: 'Which port is most commonly used to connect a computer to a monitor or TV for video and sound?',
        options: ['Ethernet', 'HDMI', '3.5mm Audio Jack', 'Power button'],
        correctIndex: 1,
        simpleExplanation: 'HDMI cables transmit high-definition video and digital audio to screens and TVs.',
      },
      {
        id: 'hw2-q4',
        topic: 'hardware',
        question: 'What is a big advantage of USB-C compared to older USB-A plugs?',
        options: [
          'It can be plugged in either way up (reversible) and handles data + fast charging',
          'It only works for keyboards',
          'It is made of paper',
          'It cannot transfer data',
        ],
        correctIndex: 0,
        simpleExplanation: 'USB-C is reversible and supports high-speed data, video output, and power delivery.',
      },
    ],
  },
  {
    id: 'hardware-cpu-cycle',
    trackId: 'hardware',
    order: 9,
    title: 'How a CPU Runs Code: Fetch, Decode, Execute',
    durationMin: 7,
    xpReward: 55,
    summary: 'Step through the exact 3-stage cycle a processor repeats billions of times per second to run your Python programs.',
    labType: 'cpu-cycle',
    labPrompt: 'Use Step Forward or Play below to watch one instruction move from RAM into the CPU and calculate a result!',
    steps: [
      {
        title: 'Stage 1: Fetch (Grab the instruction)',
        explanation:
          'First, the CPU asks RAM for the next instruction waiting in line. It copies that binary instruction across the memory bus into the CPU.',
        analogy:
          'Like reading the next step off a recipe card on your kitchen counter.',
        keyTakeaway: 'Fetch brings the next instruction from RAM into the CPU.',
      },
      {
        title: 'Stage 2: Decode (Understand what it means)',
        explanation:
          'The CPU’s Control Unit translates the 0s and 1s to figure out what action is requested—such as "ADD two numbers" or "SAVE to memory".',
        analogy:
          'Your brain reads the words "Add 2 cups of flour" and understands what tool and ingredient you need.',
        keyTakeaway: 'Decode turns binary codes into a concrete action plan.',
      },
      {
        title: 'Stage 3: Execute (Do the work!)',
        explanation:
          'The ALU (Arithmetic Logic Unit) inside the CPU actually performs the math or logic comparison and saves the answer. A 3 GHz CPU repeats this loop 3 BILLION times every second!',
        analogy:
          'Measuring the flour and pouring it into the bowl—then immediately moving to the next step.',
        keyTakeaway: 'Clock speed (GHz) measures how many billions of cycles a CPU can tick per second.',
      },
    ],
    quiz: [
      {
        id: 'hw3-q1',
        topic: 'hardware',
        question: 'What is the correct order of the CPU instruction cycle?',
        options: [
          'Execute -> Fetch -> Decode',
          'Fetch -> Decode -> Execute',
          'Decode -> Save -> Delete',
          'Print -> Compile -> Restart',
        ],
        correctIndex: 1,
        simpleExplanation: 'Every CPU grabs the instruction (Fetch), understands it (Decode), and performs it (Execute).',
      },
      {
        id: 'hw3-q2',
        topic: 'hardware',
        question: 'Which part inside the CPU actually does the math (addition, subtraction) and logic comparisons?',
        options: ['ALU (Arithmetic Logic Unit)', 'USB Port', 'Hard Drive', 'Monitor'],
        correctIndex: 0,
        simpleExplanation: 'The ALU (Arithmetic Logic Unit) is the math and logic engine inside every CPU.',
      },
      {
        id: 'hw3-q3',
        topic: 'hardware',
        question: 'Where does the CPU usually fetch active instructions from?',
        options: ['RAM (Main Memory)', 'The mouse', 'The speaker', 'The screen cable'],
        correctIndex: 0,
        simpleExplanation: 'Running programs sit in fast RAM so the CPU can fetch instructions quickly.',
      },
      {
        id: 'hw3-q4',
        topic: 'hardware',
        question: 'Roughly how many clock ticks per second does a 3 GHz CPU run?',
        options: ['3 thousand', '3 million', '3 billion', '300'],
        correctIndex: 2,
        simpleExplanation: '1 Gigahertz (GHz) equals 1 billion cycles per second, so 3 GHz is 3 billion ticks per second.',
      },
    ],
  },

  // ===================== TRACK 4: BASIC ELECTRONICS =====================
  {
    id: 'electronics-ohms-law',
    trackId: 'electronics',
    order: 10,
    title: 'Voltage, Current & Resistance (Ohm’s Law)',
    durationMin: 8,
    xpReward: 60,
    summary: 'Master the #1 rule in electronics (V = I × R) with a live interactive circuit simulator showing electron flow and LED brightness.',
    labType: 'ohms-law',
    labPrompt: 'Slide Battery Voltage (V) and Resistor (Ω) below. Watch Current (mA) update live—careful not to overload the LED above 30 mA!',
    steps: [
      {
        title: 'Voltage (V): The Electrical Push',
        explanation:
          'Voltage is the electrical pressure from a battery that pushes tiny electrons through a wire. It is measured in Volts (V), like a 1.5V AA battery or a 9V battery.',
        analogy:
          'Think of water in a garden hose. Voltage is the water pressure pushing water forward from the faucet.',
        keyTakeaway: 'Higher Voltage = stronger push on the electrons.',
      },
      {
        title: 'Current (I) & Resistance (R)',
        explanation:
          'Current is how fast electrons flow past a point, measured in Amps (A) or milliamps (mA). Resistance slows that flow down, measured in Ohms (Ω).',
        analogy:
          'Current is how much water pours out of the hose. Resistance is pinching the hose narrower so less water gets through.',
        keyTakeaway: 'Resistors protect delicate parts like LEDs from getting too much current.',
      },
      {
        title: 'Ohm’s Law: I = V ÷ R',
        explanation:
          'Voltage, Current, and Resistance are connected by one simple formula: V = I × R (or Current I = Voltage V ÷ Resistance R). Double the resistance, and the current cuts in half!',
        analogy:
          'More pressure (V) gives faster water flow (I), while a tighter pinch (R) slows the flow down.',
        codeSnippet: 'V = I * R   (Volts = Amps × Ohms)\nI = V / R   (Example: 9V / 450Ω = 0.02A = 20mA)',
        keyTakeaway: 'Use I = V / R to always pick a safe resistor for your circuits.',
      },
    ],
    quiz: [
      {
        id: 'el1-q1',
        topic: 'electronics',
        question: 'In the water-hose analogy for electricity, what does Voltage represent?',
        options: ['The water pressure pushing electrons', 'The color of the hose', 'The width of a pinch', 'The bucket size'],
        correctIndex: 0,
        simpleExplanation: 'Voltage (Volts) is the electrical pressure that pushes current through a circuit.',
      },
      {
        id: 'el1-q2',
        topic: 'electronics',
        question: 'Using Ohm’s Law (I = V ÷ R), what is the current if Voltage is 10V and Resistance is 5Ω?',
        options: ['2 Amps', '50 Amps', '15 Amps', '0.5 Amps'],
        correctIndex: 0,
        simpleExplanation: 'Divide Voltage by Resistance: 10V ÷ 5Ω = 2 Amps.',
      },
      {
        id: 'el1-q3',
        topic: 'electronics',
        question: 'What happens to electrical current when you INCREASE resistance while keeping voltage the same?',
        options: ['Current increases', 'Current decreases', 'Voltage disappears', 'Nothing changes'],
        correctIndex: 1,
        simpleExplanation: 'Higher resistance restricts the flow of electrons, so the current decreases.',
      },
      {
        id: 'el1-q4',
        topic: 'electronics',
        question: 'What unit is electrical resistance measured in?',
        options: ['Volts (V)', 'Amps (A)', 'Ohms (Ω)', 'Watts (W)'],
        correctIndex: 2,
        simpleExplanation: 'Resistance is measured in Ohms, represented by the Greek letter Omega (Ω).',
      },
    ],
  },
  {
    id: 'electronics-led-breadboard',
    trackId: 'electronics',
    order: 11,
    title: 'LEDs, Polarity & Breadboards',
    durationMin: 7,
    xpReward: 60,
    summary: 'Learn how to wire an LED safely on a breadboard without soldering—and why LED direction (polarity) matters.',
    labType: 'led-breadboard',
    labPrompt: 'Toggle the Power Switch and try flipping the LED direction (Anode/Cathode) to see why LEDs act like one-way valves!',
    steps: [
      {
        title: 'Closed Loop = Working Circuit',
        explanation:
          'Electricity only flows when there is an unbroken loop from the battery’s positive (+) side, through your parts, and back to the negative (-) side. A switch simply opens or closes this loop.',
        analogy:
          'Like a circular train track: if one bridge is raised (open switch), the entire train stops.',
        keyTakeaway: 'An open circuit stops current; a closed circuit lets current flow.',
      },
      {
        title: 'LEDs are One-Way Streets (Polarity)',
        explanation:
          'LED stands for Light Emitting Diode. Unlike a plain light bulb, an LED only works in ONE direction! Its longer leg is Positive (Anode +) and its shorter leg is Negative (Cathode -).',
        analogy:
          'An LED is like a one-way turnstile at a subway station—electrons can only walk through forward, never backward.',
        keyTakeaway: 'Long leg (+) connects toward battery positive; short leg (-) connects toward negative (GND).',
      },
      {
        title: 'Why Breadboards Make Prototyping Easy',
        explanation:
          'A breadboard is a reusable plastic board with hidden metal clips underneath. You push wires, resistors, and LEDs into the holes to test circuits in seconds—zero soldering needed!',
        analogy:
          'A breadboard is like LEGO bricks for electronics: plug parts in, test them, and rearrange anytime.',
        keyTakeaway: 'Always pair an LED with a resistor (like 220Ω or 330Ω) on a breadboard so it never burns out.',
      },
    ],
    quiz: [
      {
        id: 'el2-q1',
        topic: 'electronics',
        question: 'What does LED stand for?',
        options: [
          'Light Emitting Diode',
          'Low Energy Device',
          'Linear Electric Driver',
          'Long Electronic Desk',
        ],
        correctIndex: 0,
        simpleExplanation: 'LED stands for Light Emitting Diode—a one-way component that glows when current passes through.',
      },
      {
        id: 'el2-q2',
        topic: 'electronics',
        question: 'What happens if you plug an LED in backwards in a basic 5V circuit?',
        options: [
          'It glows twice as bright',
          'It does not light up because current is blocked',
          'It turns into a battery',
          'It changes color to blue',
        ],
        correctIndex: 1,
        simpleExplanation: 'Diodes only allow current in one direction (from + Anode to - Cathode). Reversed LEDs stay dark.',
      },
      {
        id: 'el2-q3',
        topic: 'electronics',
        question: 'Which leg of a standard LED is the Positive (+) Anode?',
        options: ['The longer leg', 'The shorter leg', 'Both legs are identical', 'The plastic cap'],
        correctIndex: 0,
        simpleExplanation: 'An easy trick to remember: Longer leg = Plus (+), Shorter leg = Minus (-).',
      },
      {
        id: 'el2-q4',
        topic: 'electronics',
        question: 'Why should you put a resistor in line with an LED?',
        options: [
          'To make the circuit heavier',
          'To limit the current so the LED does not burn out',
          'To stop electricity completely',
          'To turn DC into Wi-Fi',
        ],
        correctIndex: 1,
        simpleExplanation: 'Without a resistor, too much current rushes through the LED and permanently damages it.',
      },
    ],
  },
  {
    id: 'electronics-series-parallel',
    trackId: 'electronics',
    order: 12,
    title: 'Series vs. Parallel Circuits',
    durationMin: 7,
    xpReward: 60,
    summary: 'Compare single-path (Series) and multi-path (Parallel) wiring, and test what happens when one bulb goes out!',
    labType: 'series-parallel',
    labPrompt: 'Switch between Series and Parallel wiring below, then try removing Bulb 1 to see what happens to Bulb 2!',
    steps: [
      {
        title: 'Series Circuit: One Single Path',
        explanation:
          'In a series circuit, components are connected end-to-end in a single loop. The exact same current flows through every part—and they share the battery’s voltage.',
        analogy:
          'Like a single-lane road: if one car breaks down (a bulb burns out), all traffic behind it stops completely.',
        keyTakeaway: 'In series, if one bulb breaks, the whole loop opens and ALL bulbs turn off.',
      },
      {
        title: 'Parallel Circuit: Separate Branches',
        explanation:
          'In a parallel circuit, each bulb gets its own direct path to the battery. Every branch receives the full battery voltage, so bulbs shine at full brightness!',
        analogy:
          'Like a multi-lane highway: if one lane closes, cars keep moving smoothly in the other lanes.',
        keyTakeaway: 'In parallel, removing one bulb does NOT turn off the other bulbs.',
      },
      {
        title: 'Where Each Is Used in Real Life',
        explanation:
          'Houses and classrooms are wired in PARALLEL—otherwise turning off your bedroom lamp would shut off the fridge and Wi-Fi router! Old holiday string lights were wired in series.',
        analogy:
          'Wall outlets in your home are parallel branches so every device gets full voltage independently.',
        keyTakeaway: 'Parallel circuits are safer and more reliable for powering multiple devices.',
      },
    ],
    quiz: [
      {
        id: 'el3-q1',
        topic: 'electronics',
        question: 'In a SERIES circuit with two bulbs, what happens to Bulb 2 if Bulb 1 burns out?',
        options: [
          'Bulb 2 turns OFF because the single loop is broken',
          'Bulb 2 gets twice as bright',
          'Bulb 2 stays exactly the same',
          'The battery reverses',
        ],
        correctIndex: 0,
        simpleExplanation: 'Series circuits only have one path, so breaking one part stops current everywhere.',
      },
      {
        id: 'el3-q2',
        topic: 'electronics',
        question: 'In a PARALLEL circuit with two bulbs, what happens to Bulb 2 if you unscrew Bulb 1?',
        options: [
          'Bulb 2 turns off immediately',
          'Bulb 2 stays ON at full brightness',
          'The wires disconnect',
          'Voltage drops to zero',
        ],
        correctIndex: 1,
        simpleExplanation: 'Each branch in a parallel circuit has its own independent path to the battery.',
      },
      {
        id: 'el3-q3',
        topic: 'electronics',
        question: 'How are the lights and outlets in a house or school classroom wired?',
        options: ['In parallel', 'In one giant series loop', 'Without voltage', 'Using binary gates only'],
        correctIndex: 0,
        simpleExplanation: 'Parallel wiring lets you switch off one light without cutting power to everything else.',
      },
      {
        id: 'el3-q4',
        topic: 'electronics',
        question: 'Why are two identical bulbs dimmer in series than in parallel on the same 9V battery?',
        options: [
          'They have to share the 9V voltage (4.5V each) in series',
          'Series wires are thicker',
          'Parallel uses no current',
          'Bulbs do not use voltage',
        ],
        correctIndex: 0,
        simpleExplanation: 'In series, voltage splits across components; in parallel, each bulb gets the full 9V.',
      },
    ],
  },
];

export const WEEKEND_TEST_QUESTIONS: QuizQuestion[] = [
  {
    id: 'wt-1',
    topic: 'coding-basics',
    question: 'What is the decimal value of the 8-bit binary number 00001010? (Place values: 8 and 2 are ON)',
    options: ['8', '10', '12', '20'],
    correctIndex: 1,
    simpleExplanation: 'Only the 8 switch and the 2 switch are ON, so 8 + 2 = 10.',
  },
  {
    id: 'wt-2',
    topic: 'coding-basics',
    question: 'A robot should sound an alarm if the temperature is too high OR the smoke sensor is triggered. Which logic gate matches this rule?',
    options: ['AND gate', 'OR gate', 'NOT gate', 'XOR gate'],
    correctIndex: 1,
    simpleExplanation: 'An OR gate outputs 1 whenever at least one of the two conditions is true.',
  },
  {
    id: 'wt-3',
    topic: 'coding-basics',
    question: 'What is the main purpose of using a variable when writing an algorithm?',
    options: [
      'To decorate the screen',
      'To store and update changing data under a clear name',
      'To cool down the computer',
      'To slow down a loop',
    ],
    correctIndex: 1,
    simpleExplanation: 'Variables act like labeled storage boxes holding data that your program uses and updates.',
  },
  {
    id: 'wt-4',
    topic: 'python',
    question: 'What will this Python code print?\n\nx = 6\ny = 2\nprint(x * y + 1)',
    options: ['13', '18', '621', '9'],
    correctIndex: 0,
    simpleExplanation: 'Multiplication happens before addition: 6 * 2 = 12, then 12 + 1 = 13.',
  },
  {
    id: 'wt-5',
    topic: 'python',
    question: 'Look at this Python loop:\nfor n in range(1, 4):\n    print(n)\nWhat numbers will appear?',
    options: ['1, 2, 3, 4', '0, 1, 2, 3', '1, 2, 3', '4, 3, 2, 1'],
    correctIndex: 2,
    simpleExplanation: 'range(1, 4) starts at 1 and stops right before 4, printing 1, 2, and 3.',
  },
  {
    id: 'wt-6',
    topic: 'python',
    question: 'Why does Python require indentation (4 spaces) inside an if statement or function?',
    options: [
      'Just to look colorful',
      'To show which lines of code belong inside that block',
      'To turn code into a comment',
      'Python does not care about indentation',
    ],
    correctIndex: 1,
    simpleExplanation: 'Python uses indentation to group lines that belong inside if blocks, loops, and functions.',
  },
  {
    id: 'wt-7',
    topic: 'hardware',
    question: 'You have 15 browser tabs, a code editor, and music open at the same time. Which hardware part holds all of these active apps right now?',
    options: ['RAM', 'HDMI port', 'Cooling fan', 'Power button'],
    correctIndex: 0,
    simpleExplanation: 'RAM holds active programs and open tabs so the CPU can access them instantly.',
  },
  {
    id: 'wt-8',
    topic: 'hardware',
    question: 'What are the three repeating steps of the CPU instruction cycle?',
    options: [
      'Start, Save, Restart',
      'Fetch, Decode, Execute',
      'Input, Print, Shutdown',
      'Charge, Cool, Display',
    ],
    correctIndex: 1,
    simpleExplanation: 'The CPU continuously Fetches an instruction from RAM, Decodes it, and Executes it.',
  },
  {
    id: 'wt-9',
    topic: 'hardware',
    question: 'Which pair below contains ONE input device and ONE output device?',
    options: [
      'Keyboard and Monitor',
      'Monitor and Speakers',
      'Keyboard and Mouse',
      'Printer and Headphones',
    ],
    correctIndex: 0,
    simpleExplanation: 'A keyboard sends input into the computer, while a monitor shows output back to you.',
  },
  {
    id: 'wt-10',
    topic: 'electronics',
    question: 'A 9V battery powers a circuit with a 300Ω resistor. Using Ohm’s Law (I = V ÷ R), what is the current?',
    options: ['0.03 Amps (30 mA)', '3 Amps', '2700 Amps', '309 Amps'],
    correctIndex: 0,
    simpleExplanation: 'I = 9V ÷ 300Ω = 0.03 Amps, which equals 30 milliamps (30 mA).',
  },
  {
    id: 'wt-11',
    topic: 'electronics',
    question: 'Why won’t a standard LED light up if you connect its shorter leg to battery Positive (+) and longer leg to Negative (-)?',
    options: [
      'The LED is connected backwards and blocks current',
      'Resistors stop all light',
      'Breadboards only work on Mondays',
      'LEDs do not use electricity',
    ],
    correctIndex: 0,
    simpleExplanation: 'An LED is a diode (one-way component): the longer leg (+) must face battery positive.',
  },
  {
    id: 'wt-12',
    topic: 'electronics',
    question: 'Why are classroom ceiling lights wired in PARALLEL instead of SERIES?',
    options: [
      'So if one light bulb burns out, all the other lights stay on',
      'So all lights turn off when one bulb breaks',
      'To use less copper wire only',
      'Because parallel circuits have zero voltage',
    ],
    correctIndex: 0,
    simpleExplanation: 'Parallel circuits give every light its own independent path to power.',
  },
];

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-step',
    title: 'First Spark',
    subtitle: 'Academy Starter',
    requirementText: 'Complete your very first tutorial',
    accentColor: '#0284C7',
    symbol: 'star',
  },
  {
    id: 'binary-builder',
    title: 'Logic Architect',
    subtitle: 'Coding Basics Master',
    requirementText: 'Complete all 3 Coding Basics tutorials',
    accentColor: '#2563EB',
    symbol: 'binary',
  },
  {
    id: 'python-starter',
    title: 'Python Coder',
    subtitle: 'Python Track Master',
    requirementText: 'Complete all 3 Python Programming tutorials',
    accentColor: '#059669',
    symbol: 'code',
  },
  {
    id: 'hardware-explorer',
    title: 'Hardware Pro',
    subtitle: 'Systems Master',
    requirementText: 'Complete all 3 Computer Hardware tutorials',
    accentColor: '#0F766E',
    symbol: 'cpu',
  },
  {
    id: 'circuit-spark',
    title: 'Circuit Builder',
    subtitle: 'Electronics Master',
    requirementText: 'Complete all 3 Basic Electronics tutorials',
    accentColor: '#D97706',
    symbol: 'bolt',
  },
  {
    id: 'quiz-ace',
    title: 'Quiz Ace',
    subtitle: 'Perfect Score',
    requirementText: 'Score 100% on any tutorial quiz',
    accentColor: '#0284C7',
    symbol: 'check',
  },
  {
    id: 'weekend-champion',
    title: 'Weekend Champion',
    subtitle: 'Exam Honors',
    requirementText: 'Pass the Weekend Test with 70% or higher',
    accentColor: '#B45309',
    symbol: 'trophy',
  },
  {
    id: 'ai-genius-grad',
    title: 'AI Genius Graduate',
    subtitle: 'Certified Scholar',
    requirementText: 'Unlock the Course Completion Certificate',
    accentColor: '#0F172A',
    symbol: 'medal',
  },
];

export function computeEarnedBadges(params: {
  completedLessonIds: string[];
  bestWeekendScore: number;
  hadPerfectQuiz: boolean;
  certificateIssued: boolean;
  existingBadges: string[];
}): string[] {
  const earned = new Set<string>(params.existingBadges);
  const done = new Set(params.completedLessonIds);

  if (done.size >= 1) earned.add('first-step');

  const trackDone = (trackId: TrackId) =>
    LESSONS.filter((l) => l.trackId === trackId).every((l) => done.has(l.id));

  if (trackDone('coding-basics')) earned.add('binary-builder');
  if (trackDone('python')) earned.add('python-starter');
  if (trackDone('hardware')) earned.add('hardware-explorer');
  if (trackDone('electronics')) earned.add('circuit-spark');
  if (params.hadPerfectQuiz) earned.add('quiz-ace');
  if (params.bestWeekendScore >= 70) earned.add('weekend-champion');
  if (params.certificateIssued) earned.add('ai-genius-grad');

  return Array.from(earned);
}

export function checkCertificateEligibility(
  completedLessonIds: string[],
  bestWeekendScore: number
): {
  eligible: boolean;
  distinction: boolean;
  tracksStartedCount: number;
  weekendPassed: boolean;
} {
  const done = new Set(completedLessonIds);
  const tracksStartedCount = TRACKS.filter((t) =>
    LESSONS.some((l) => l.trackId === t.id && done.has(l.id))
  ).length;
  const weekendPassed = bestWeekendScore >= 70;
  const eligible = tracksStartedCount === TRACKS.length && weekendPassed;
  const distinction = done.size === LESSONS.length && bestWeekendScore >= 85;
  return { eligible, distinction, tracksStartedCount, weekendPassed };
}
