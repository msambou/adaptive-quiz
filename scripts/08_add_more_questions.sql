-- Add more questions to support minimum 10 questions per category per session
-- This script adds comprehensive questions across all categories and difficulty levels

INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer, difficulty_level, category, explanation) VALUES

-- MATHEMATICS - Easy (1-3)
('What is 5 + 3?', '7', '8', '9', '10', 'B', 1, 'Mathematics', 'Basic addition: 5 + 3 = 8'),
('What is 10 - 4?', '5', '6', '7', '8', 'B', 1, 'Mathematics', 'Basic subtraction: 10 - 4 = 6'),
('What is 3 × 4?', '11', '12', '13', '14', 'B', 2, 'Mathematics', 'Basic multiplication: 3 × 4 = 12'),
('What is 20 ÷ 4?', '4', '5', '6', '7', 'B', 2, 'Mathematics', 'Basic division: 20 ÷ 4 = 5'),
('What is 7 × 6?', '40', '41', '42', '43', 'C', 3, 'Mathematics', 'Multiplication: 7 × 6 = 42'),
('What is 9²?', '79', '80', '81', '82', 'C', 3, 'Mathematics', 'Square: 9² = 9 × 9 = 81'),

-- MATHEMATICS - Medium (4-6)
('What is 144 ÷ 12?', '11', '12', '13', '14', 'B', 4, 'Mathematics', 'Division: 144 ÷ 12 = 12'),
('What is 25% of 80?', '15', '20', '25', '30', 'B', 4, 'Mathematics', 'Percentage: 25% of 80 = 0.25 × 80 = 20'),
('What is the area of a rectangle with length 8 and width 5?', '35', '40', '45', '50', 'B', 5, 'Mathematics', 'Area = length × width = 8 × 5 = 40'),
('Solve for x: 2x + 6 = 14', '3', '4', '5', '6', 'B', 5, 'Mathematics', '2x = 14 - 6 = 8, so x = 4'),
('What is the circumference of a circle with radius 3? (π ≈ 3.14)', '18.84', '19.84', '17.84', '16.84', 'A', 6, 'Mathematics', 'C = 2πr = 2 × 3.14 × 3 = 18.84'),

-- MATHEMATICS - Hard (7-10)
('What is the value of log₁₀(1000)?', '2', '3', '4', '5', 'B', 7, 'Mathematics', 'log₁₀(1000) = log₁₀(10³) = 3'),
('What is the integral of 2x?', 'x²', 'x² + C', '2x²', '2x² + C', 'B', 8, 'Mathematics', '∫2x dx = x² + C'),
('What is sin(π/2)?', '0', '1', '-1', '√2/2', 'B', 9, 'Mathematics', 'sin(π/2) = sin(90°) = 1'),
('What is the limit of (x² - 1)/(x - 1) as x approaches 1?', '1', '2', '3', 'undefined', 'B', 10, 'Mathematics', 'Factor: (x-1)(x+1)/(x-1) = x+1, limit = 2'),

-- SCIENCE - Easy (1-3)
('How many legs does a spider have?', '6', '8', '10', '12', 'B', 1, 'Science', 'Spiders are arachnids with 8 legs'),
('What gas do plants absorb from the atmosphere?', 'Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen', 'B', 1, 'Science', 'Plants absorb CO₂ for photosynthesis'),
('What is the hardest natural substance?', 'Gold', 'Iron', 'Diamond', 'Silver', 'C', 2, 'Science', 'Diamond is the hardest natural material'),
('Which organ pumps blood through the body?', 'Liver', 'Heart', 'Lungs', 'Kidney', 'B', 2, 'Science', 'The heart pumps blood throughout the circulatory system'),
('What is the chemical formula for water?', 'CO₂', 'H₂O', 'NaCl', 'O₂', 'B', 3, 'Science', 'Water consists of 2 hydrogen atoms and 1 oxygen atom'),

-- SCIENCE - Medium (4-6)
('What is the speed of light in vacuum?', '300,000 km/s', '299,792,458 m/s', '186,000 mph', '3×10⁸ m/s', 'D', 4, 'Science', 'Speed of light is approximately 3×10⁸ meters per second'),
('Which blood type is known as the universal donor?', 'A', 'B', 'AB', 'O', 'D', 4, 'Science', 'Type O blood can be donated to any blood type'),
('What is the pH of pure water?', '6', '7', '8', '9', 'B', 5, 'Science', 'Pure water has a neutral pH of 7'),
('Which scientist developed the theory of evolution?', 'Newton', 'Einstein', 'Darwin', 'Galileo', 'C', 5, 'Science', 'Charles Darwin developed the theory of evolution by natural selection'),
('What is the atomic number of carbon?', '4', '6', '8', '12', 'B', 6, 'Science', 'Carbon has 6 protons, giving it atomic number 6'),

-- SCIENCE - Hard (7-10)
('What is Avogadro''s number?', '6.022×10²³', '6.626×10⁻³⁴', '9.109×10⁻³¹', '1.602×10⁻¹⁹', 'A', 7, 'Science', 'Avogadro''s number is 6.022×10²³ particles per mole'),
('Which particle mediates the electromagnetic force?', 'Gluon', 'Photon', 'W boson', 'Higgs boson', 'B', 8, 'Science', 'Photons are the force carriers for electromagnetic interactions'),
('What is the half-life of Carbon-14?', '5,730 years', '4,470 years', '1,600 years', '24,100 years', 'A', 9, 'Science', 'Carbon-14 has a half-life of approximately 5,730 years'),
('What is the uncertainty principle formulated by?', 'Schrödinger', 'Heisenberg', 'Bohr', 'Planck', 'B', 10, 'Science', 'Heisenberg''s uncertainty principle relates position and momentum'),

-- HISTORY - Easy (1-3)
('Who was the first President of the United States?', 'Thomas Jefferson', 'George Washington', 'John Adams', 'Benjamin Franklin', 'B', 1, 'History', 'George Washington was the first U.S. President (1789-1797)'),
('In which year did the Titanic sink?', '1910', '1912', '1914', '1916', 'B', 2, 'History', 'The Titanic sank on April 15, 1912'),
('Which ancient wonder was located in Alexandria?', 'Hanging Gardens', 'Lighthouse', 'Colossus', 'Mausoleum', 'B', 2, 'History', 'The Lighthouse of Alexandria was one of the Seven Wonders'),
('Who painted the ceiling of the Sistine Chapel?', 'Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Donatello', 'B', 3, 'History', 'Michelangelo painted the Sistine Chapel ceiling (1508-1512)'),

-- HISTORY - Medium (4-6)
('Which empire was ruled by Julius Caesar?', 'Greek', 'Roman', 'Persian', 'Egyptian', 'B', 4, 'History', 'Julius Caesar was a Roman general and dictator'),
('In which year did the Berlin Wall fall?', '1987', '1989', '1991', '1993', 'B', 4, 'History', 'The Berlin Wall fell on November 9, 1989'),
('Who was known as the "Iron Lady"?', 'Queen Elizabeth', 'Margaret Thatcher', 'Golda Meir', 'Indira Gandhi', 'B', 5, 'History', 'Margaret Thatcher, UK Prime Minister, was called the Iron Lady'),
('Which battle marked the end of Napoleon''s rule?', 'Austerlitz', 'Waterloo', 'Trafalgar', 'Leipzig', 'B', 5, 'History', 'Napoleon was defeated at the Battle of Waterloo in 1815'),

-- HISTORY - Hard (7-10)
('Who wrote "The Prince"?', 'Hobbes', 'Locke', 'Machiavelli', 'Rousseau', 'C', 7, 'History', 'Niccolò Machiavelli wrote "The Prince" in 1513'),
('Which treaty ended World War I?', 'Treaty of Paris', 'Treaty of Versailles', 'Treaty of Vienna', 'Treaty of Westphalia', 'B', 8, 'History', 'The Treaty of Versailles officially ended WWI in 1919'),
('Who was the last Tsar of Russia?', 'Alexander III', 'Nicholas II', 'Alexander II', 'Nicholas I', 'B', 9, 'History', 'Nicholas II was the last Tsar, abdicated in 1917'),

-- GEOGRAPHY - Easy (1-3)
('Which is the largest ocean?', 'Atlantic', 'Pacific', 'Indian', 'Arctic', 'B', 1, 'Geography', 'The Pacific Ocean is the largest ocean on Earth'),
('What is the capital of Italy?', 'Milan', 'Rome', 'Naples', 'Florence', 'B', 1, 'Geography', 'Rome is the capital and largest city of Italy'),
('Which continent is Egypt in?', 'Asia', 'Africa', 'Europe', 'Australia', 'B', 2, 'Geography', 'Egypt is located in northeastern Africa'),
('What is the longest river in the world?', 'Amazon', 'Nile', 'Mississippi', 'Yangtze', 'B', 2, 'Geography', 'The Nile River is approximately 6,650 km long'),
('Which mountain range contains Mount Everest?', 'Andes', 'Himalayas', 'Alps', 'Rockies', 'B', 3, 'Geography', 'Mount Everest is in the Himalayan mountain range'),

-- GEOGRAPHY - Medium (4-6)
('What is the capital of Australia?', 'Sydney', 'Melbourne', 'Canberra', 'Perth', 'C', 4, 'Geography', 'Canberra is the capital city of Australia'),
('Which country has the most time zones?', 'Russia', 'USA', 'China', 'Canada', 'A', 4, 'Geography', 'Russia spans 11 time zones'),
('What is the smallest country in the world?', 'Monaco', 'Vatican City', 'San Marino', 'Liechtenstein', 'B', 5, 'Geography', 'Vatican City is 0.17 square miles'),
('Which strait separates Europe and Asia?', 'Bering Strait', 'Bosphorus', 'Gibraltar', 'Hormuz', 'B', 5, 'Geography', 'The Bosphorus strait separates European and Asian Turkey'),

-- GEOGRAPHY - Hard (7-10)
('What is the deepest point in Earth''s oceans?', 'Puerto Rico Trench', 'Mariana Trench', 'Java Trench', 'Peru-Chile Trench', 'B', 7, 'Geography', 'Challenger Deep in Mariana Trench is the deepest point'),
('Which African country was never colonized?', 'Morocco', 'Ethiopia', 'Egypt', 'South Africa', 'B', 8, 'Geography', 'Ethiopia was never fully colonized by European powers'),

-- LITERATURE - Easy (1-3)
('Who wrote "Harry Potter"?', 'J.R.R. Tolkien', 'J.K. Rowling', 'C.S. Lewis', 'Roald Dahl', 'B', 1, 'Literature', 'J.K. Rowling created the Harry Potter series'),
('What is the first book in the Harry Potter series?', 'Chamber of Secrets', 'Philosopher''s Stone', 'Prisoner of Azkaban', 'Goblet of Fire', 'B', 2, 'Literature', 'Harry Potter and the Philosopher''s Stone was first'),
('Who wrote "Pride and Prejudice"?', 'Charlotte Brontë', 'Jane Austen', 'Emily Dickinson', 'Virginia Woolf', 'B', 2, 'Literature', 'Jane Austen wrote Pride and Prejudice in 1813'),
('In which city is Shakespeare''s "Romeo and Juliet" set?', 'Venice', 'Verona', 'Florence', 'Rome', 'B', 3, 'Literature', 'Romeo and Juliet takes place in Verona, Italy'),

-- LITERATURE - Medium (4-6)
('Who wrote "1984"?', 'Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'Kurt Vonnegut', 'B', 4, 'Literature', 'George Orwell wrote the dystopian novel 1984'),
('What is the opening line of "A Tale of Two Cities"?', 'Call me Ishmael', 'It was the best of times', 'In a hole in the ground', 'Happy families are all alike', 'B', 4, 'Literature', 'Dickens'' famous opening: "It was the best of times, it was the worst of times"'),
('Who wrote "The Great Gatsby"?', 'Ernest Hemingway', 'F. Scott Fitzgerald', 'John Steinbeck', 'William Faulkner', 'B', 5, 'Literature', 'F. Scott Fitzgerald wrote The Great Gatsby in 1925'),
('Which Shakespeare play features the character Iago?', 'Hamlet', 'Othello', 'Macbeth', 'King Lear', 'B', 5, 'Literature', 'Iago is the villain in Shakespeare''s Othello'),

-- LITERATURE - Hard (7-10)
('Who wrote "Ulysses"?', 'James Joyce', 'Samuel Beckett', 'Oscar Wilde', 'W.B. Yeats', 'A', 7, 'Literature', 'James Joyce wrote the modernist novel Ulysses'),
('What is the first line of Dante''s "Inferno"?', 'In the middle of the journey', 'Abandon all hope', 'Through me the way', 'Here sighs, complaints', 'A', 8, 'Literature', '"Nel mezzo del cammin di nostra vita" - In the middle of our life''s journey'),

-- GENERAL KNOWLEDGE - Easy (1-3)
('How many minutes are in an hour?', '50', '60', '70', '80', 'B', 1, 'General Knowledge', 'There are 60 minutes in one hour'),
('What do bees make?', 'Milk', 'Honey', 'Butter', 'Cheese', 'B', 1, 'General Knowledge', 'Bees produce honey from flower nectar'),
('Which season comes after winter?', 'Summer', 'Spring', 'Autumn', 'Fall', 'B', 2, 'General Knowledge', 'Spring follows winter in the seasonal cycle'),
('What is the largest mammal?', 'Elephant', 'Blue whale', 'Giraffe', 'Hippopotamus', 'B', 2, 'General Knowledge', 'Blue whales are the largest mammals on Earth'),
('How many sides does a triangle have?', '2', '3', '4', '5', 'B', 3, 'General Knowledge', 'A triangle has three sides by definition'),

-- GENERAL KNOWLEDGE - Medium (4-6)
('What is the currency of Japan?', 'Won', 'Yen', 'Yuan', 'Rupee', 'B', 4, 'General Knowledge', 'The Japanese currency is the Yen'),
('Which vitamin is produced when skin is exposed to sunlight?', 'Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin E', 'C', 4, 'General Knowledge', 'Sunlight helps the body produce Vitamin D'),
('What does "www" stand for?', 'World Wide Web', 'World Web Wide', 'Wide World Web', 'Web World Wide', 'A', 5, 'General Knowledge', 'WWW stands for World Wide Web'),
('Which chess piece can only move diagonally?', 'Rook', 'Bishop', 'Knight', 'Queen', 'B', 5, 'General Knowledge', 'Bishops move diagonally across the chess board'),

-- GENERAL KNOWLEDGE - Hard (7-10)
('What is the study of earthquakes called?', 'Geology', 'Seismology', 'Meteorology', 'Volcanology', 'B', 7, 'General Knowledge', 'Seismology is the scientific study of earthquakes'),
('Which Nobel Prize did Marie Curie win twice?', 'Peace', 'Literature', 'Physics and Chemistry', 'Medicine', 'C', 8, 'General Knowledge', 'Marie Curie won Nobel Prizes in Physics (1903) and Chemistry (1911)'),

-- MUSIC - Easy (1-3)
('How many strings does a standard guitar have?', '4', '5', '6', '7', 'C', 1, 'Music', 'A standard guitar has 6 strings'),
('Which instrument has 88 keys?', 'Organ', 'Piano', 'Harpsichord', 'Accordion', 'B', 2, 'Music', 'A standard piano has 88 keys (52 white, 36 black)'),
('What does "forte" mean in music?', 'Soft', 'Loud', 'Fast', 'Slow', 'B', 2, 'Music', 'Forte (f) indicates loud or strong in musical dynamics'),
('How many beats are in a whole note?', '2', '3', '4', '8', 'C', 3, 'Music', 'In 4/4 time, a whole note gets 4 beats'),

-- MUSIC - Medium (4-6)
('Who composed "Moonlight Sonata"?', 'Mozart', 'Beethoven', 'Chopin', 'Bach', 'B', 4, 'Music', 'Ludwig van Beethoven composed Piano Sonata No. 14 "Moonlight Sonata"'),
('What key signature has no sharps or flats?', 'G major', 'C major', 'F major', 'D major', 'B', 4, 'Music', 'C major (and A minor) have no sharps or flats'),
('Which instrument family does the trumpet belong to?', 'Woodwind', 'Brass', 'Percussion', 'String', 'B', 5, 'Music', 'Trumpet is a brass instrument'),
('What is a group of four musicians called?', 'Trio', 'Quartet', 'Quintet', 'Sextet', 'B', 5, 'Music', 'A quartet consists of four performers'),

-- MUSIC - Hard (7-10)
('Which composer wrote "The Ring of the Nibelung"?', 'Verdi', 'Wagner', 'Puccini', 'Mozart', 'B', 7, 'Music', 'Richard Wagner composed Der Ring des Nibelungen'),
('What is the interval between C and G?', 'Perfect fourth', 'Perfect fifth', 'Major sixth', 'Perfect octave', 'B', 8, 'Music', 'C to G is a perfect fifth (7 semitones)')

ON CONFLICT DO NOTHING;
