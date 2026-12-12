import { addDays, subDays } from 'date-fns';
import { toISODate } from './schema';
import { CURATED_COVERS } from '../config/curatedCovers';

function makeValidISBN13(prefix12) {
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    sum += Number(prefix12[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${prefix12}${check}`;
}

const CURATED_BOOKS = [
  {
    id: 'B-00231',
    isbn: '9780062315007',
    title: 'The Alchemist',
    authors: ['Paulo Coelho'],
    category: 'fiction',
    publisher: 'HarperOne',
    year: 1988,
    language: 'en',
    pages: 208,
    shelf: 'C-07',
    floor: 1,
    description:
      'A classic fable about Santiago, an Andalusian shepherd boy who travels from Spain to the Egyptian desert in search of treasure and personal legend.',
    copiesCount: 4,
  },
  {
    id: 'B-00012',
    isbn: makeValidISBN13('978006231609'),
    title: 'Sapiens: A Brief History of Humankind',
    authors: ['Yuval Noah Harari'],
    category: 'history',
    publisher: 'Harper',
    year: 2015,
    language: 'en',
    pages: 464,
    shelf: 'H-04',
    floor: 2,
    description:
      'Explores how Homo sapiens came to dominate the earth through cognitive, agricultural, and scientific revolutions.',
    copiesCount: 2,
  },
  {
    id: 'B-00015',
    isbn: makeValidISBN13('978044117271'),
    title: 'Dune',
    authors: ['Frank Herbert'],
    category: 'fiction',
    publisher: 'Ace Books',
    year: 1965,
    language: 'en',
    pages: 688,
    shelf: 'F-08',
    floor: 1,
    description:
      'Set on the desert planet Arrakis, Dune follows young Paul Atreides amid political intrigue, ecology, and prophecy.',
    copiesCount: 3,
  },
  {
    id: 'B-00018',
    isbn: makeValidISBN13('978073521129'),
    title: 'Atomic Habits',
    authors: ['James Clear'],
    category: 'selfhelp',
    publisher: 'Avery',
    year: 2018,
    language: 'en',
    pages: 320,
    shelf: 'S-02',
    floor: 2,
    description:
      'A practical framework for building good habits, breaking bad ones, and mastering tiny daily behaviours.',
    copiesCount: 2,
  },
  {
    id: 'B-00020',
    isbn: makeValidISBN13('978014143951'),
    title: 'Pride and Prejudice',
    authors: ['Jane Austen'],
    category: 'fiction',
    publisher: 'Penguin Classics',
    year: 1813,
    language: 'en',
    pages: 432,
    shelf: 'C-02',
    floor: 1,
    description:
      'Elizabeth Bennet navigates manners, upbringing, and misunderstandings in Regency England.',
    copiesCount: 3,
  },
  {
    id: 'B-00022',
    isbn: makeValidISBN13('978013235088'),
    title: 'Clean Code',
    authors: ['Robert C. Martin'],
    category: 'computing',
    publisher: 'Prentice Hall',
    year: 2008,
    language: 'en',
    pages: 464,
    shelf: 'D-11',
    floor: 1,
    description:
      'Handbook of agile software craftsmanship covering naming, functions, testing, and refactoring.',
    copiesCount: 3,
  },
  {
    id: 'B-00025',
    isbn: makeValidISBN13('978074753269'),
    title: "Harry Potter and the Philosopher's Stone",
    authors: ['J.K. Rowling'],
    category: 'fiction',
    publisher: 'Bloomsbury',
    year: 1997,
    language: 'en',
    pages: 223,
    shelf: 'F-03',
    floor: 1,
    description:
      'Harry Potter discovers his magical heritage on his eleventh birthday and begins at Hogwarts School.',
    copiesCount: 3,
  },
  {
    id: 'B-00026',
    isbn: makeValidISBN13('978054792822'),
    title: 'The Hobbit',
    authors: ['J.R.R. Tolkien'],
    category: 'fiction',
    publisher: 'Houghton Mifflin',
    year: 1937,
    language: 'en',
    pages: 310,
    shelf: 'F-03',
    floor: 1,
    description: 'Bilbo Baggins is swept into a quest to reclaim the Lonely Mountain from Smaug.',
    copiesCount: 3,
  },
  {
    id: 'B-00027',
    isbn: makeValidISBN13('978054792820'),
    title: 'The Two Towers',
    authors: ['J.R.R. Tolkien'],
    category: 'fiction',
    publisher: 'Houghton Mifflin',
    year: 1954,
    language: 'en',
    pages: 352,
    shelf: 'F-03',
    floor: 1,
    description: 'Second volume of The Lord of the Rings chronicling the divided Fellowship.',
    copiesCount: 2,
  },
  {
    id: 'B-00028',
    isbn: makeValidISBN13('978054433801'),
    title: 'The Silmarillion',
    authors: ['J.R.R. Tolkien'],
    category: 'fiction',
    publisher: 'HarperCollins',
    year: 1977,
    language: 'en',
    pages: 365,
    shelf: 'F-03',
    floor: 1,
    description: 'Mythological history of Middle-earth before the Third Age.',
    copiesCount: 1,
  },
  {
    id: 'B-00102',
    isbn: makeValidISBN13('978026203384'),
    title: 'Introduction to Algorithms',
    authors: ['Thomas H. Cormen', 'Charles E. Leiserson'],
    category: 'computing',
    publisher: 'MIT Press',
    year: 2009,
    language: 'en',
    pages: 1312,
    shelf: 'D-01',
    floor: 1,
    description: 'Comprehensive textbook covering data structures, graph algorithms, and complexity.',
    copiesCount: 2,
  },
  {
    id: 'B-00087',
    isbn: makeValidISBN13('978032185654'),
    title: 'The Design of Everyday Things',
    authors: ['Donald A. Norman'],
    category: 'computing',
    publisher: 'Basic Books',
    year: 2013,
    language: 'en',
    pages: 368,
    shelf: 'D-05',
    floor: 1,
    description: 'Foundational HCI text on affordances, signifiers, mappings, feedback, and human error.',
    copiesCount: 3,
  },
  {
    id: 'B-00030',
    isbn: makeValidISBN13('978013409341'),
    title: 'Human-Computer Interaction',
    authors: ['Alan Dix', 'Janet Finlay', 'Gregory Abowd'],
    category: 'computing',
    publisher: 'Pearson',
    year: 2004,
    language: 'en',
    pages: 834,
    shelf: 'D-05',
    floor: 1,
    description: 'Core HCI principles covering human cognition, interaction models, and evaluation.',
    copiesCount: 4,
  },
  {
    id: 'B-00031',
    isbn: makeValidISBN13('978013359162'),
    title: 'Designing the User Interface',
    authors: ['Ben Shneiderman', 'Catherine Plaisant'],
    category: 'computing',
    publisher: 'Pearson',
    year: 2016,
    language: 'en',
    pages: 624,
    shelf: 'D-06',
    floor: 1,
    description: 'Strategies for effective human-computer interaction and the eight golden rules.',
    copiesCount: 3,
  },
  {
    id: 'B-00032',
    isbn: makeValidISBN13('978055338016'),
    title: 'A Brief History of Time',
    authors: ['Stephen Hawking'],
    category: 'science',
    publisher: 'Bantam',
    year: 1988,
    language: 'en',
    pages: 256,
    shelf: 'E-02',
    floor: 2,
    description: 'Accessible exploration of cosmology, black holes, and the nature of time.',
    copiesCount: 3,
  },
  {
    id: 'B-00033',
    isbn: makeValidISBN13('978034553943'),
    title: 'Cosmos',
    authors: ['Carl Sagan'],
    category: 'science',
    publisher: 'Ballantine Books',
    year: 1980,
    language: 'en',
    pages: 432,
    shelf: 'E-03',
    floor: 2,
    description: 'Thirteen-part journey through astronomy, evolution, and scientific inquiry.',
    copiesCount: 2,
  },
  {
    id: 'B-00034',
    isbn: makeValidISBN13('978039335159'),
    title: 'Quantum Mechanics: The Theoretical Minimum',
    authors: ['Leonard Susskind'],
    category: 'science',
    publisher: 'Basic Books',
    year: 2014,
    language: 'en',
    pages: 384,
    shelf: 'E-09',
    floor: 2,
    description: 'Clear mathematical introduction to quantum states and entanglement.',
    copiesCount: 2,
  },
  {
    id: 'B-00035',
    isbn: makeValidISBN13('978969351412'),
    title: 'آنگن (Aangan)',
    authors: ['Khadija Mastoor'],
    category: 'urdu',
    publisher: 'Sang-e-Meel',
    year: 1962,
    language: 'ur',
    pages: 312,
    shelf: 'U-01',
    floor: 2,
    description: 'Classic Urdu novel portraying family life and independence around 1947.',
    copiesCount: 3,
  },
  {
    id: 'B-00036',
    isbn: makeValidISBN13('978969351890'),
    title: 'اداس نسلیں (Udas Naslain)',
    authors: ['Abdullah Hussain'],
    category: 'urdu',
    publisher: 'Sang-e-Meel',
    year: 1963,
    language: 'ur',
    pages: 640,
    shelf: 'U-02',
    floor: 2,
    description: 'Epic Urdu novel spanning generations across colonial and post-partition South Asia.',
    copiesCount: 2,
  },
  {
    id: 'B-00037',
    isbn: makeValidISBN13('978969352010'),
    title: 'راجہ گدھ (Raja Gidh)',
    authors: ['Bano Qudsia'],
    category: 'urdu',
    publisher: 'Sang-e-Meel',
    year: 1981,
    language: 'ur',
    pages: 456,
    shelf: 'U-03',
    floor: 2,
    description: 'Philosophical Urdu classic exploring conscience, ethics, and human longing.',
    copiesCount: 3,
  },
  {
    id: 'B-00038',
    isbn: makeValidISBN13('978969637001'),
    title: 'پیرِ کامل (Peer-e-Kamil)',
    authors: ['Umera Ahmed'],
    category: 'urdu',
    publisher: 'Ilm-o-Irfan',
    year: 2004,
    language: 'ur',
    pages: 510,
    shelf: 'U-04',
    floor: 2,
    description: 'Widely read Urdu novel tracing spiritual awakening and personal transformation.',
    copiesCount: 4,
  },
  {
    id: 'B-00039',
    isbn: makeValidISBN13('978159008051'),
    title: 'The Sealed Nectar (Ar-Raheeq Al-Makhtum)',
    authors: ['Safiur Rahman Mubarakpuri'],
    category: 'islamic',
    publisher: 'Darussalam',
    year: 1979,
    language: 'en',
    pages: 580,
    shelf: 'R-01',
    floor: 2,
    description: 'Award-winning biography of the Prophet Muhammad (peace be upon him).',
    copiesCount: 3,
  },
  {
    id: 'B-00040',
    isbn: makeValidISBN13('978094662133'),
    title: 'In the Footsteps of the Prophet',
    authors: ['Tariq Ramadan'],
    category: 'islamic',
    publisher: 'Oxford University Press',
    year: 2007,
    language: 'en',
    pages: 256,
    shelf: 'R-03',
    floor: 2,
    description: 'Reflective biography drawing ethical and spiritual lessons for modern life.',
    copiesCount: 2,
  },
  {
    id: 'B-00041',
    isbn: makeValidISBN13('978030788789'),
    title: 'The Lean Startup',
    authors: ['Eric Ries'],
    category: 'business',
    publisher: 'Crown Business',
    year: 2011,
    language: 'en',
    pages: 336,
    shelf: 'B-04',
    floor: 1,
    description: 'Build-measure-learn iterative methodology for launching sustainable products.',
    copiesCount: 3,
  },
  {
    id: 'B-00042',
    isbn: makeValidISBN13('978080413929'),
    title: 'Zero to One',
    authors: ['Peter Thiel'],
    category: 'business',
    publisher: 'Crown Business',
    year: 2014,
    language: 'en',
    pages: 224,
    shelf: 'B-05',
    floor: 1,
    description: 'Notes on startups, innovation, and creating new value rather than copying.',
    copiesCount: 2,
  },
  {
    id: 'B-00043',
    isbn: makeValidISBN13('978014312774'),
    title: 'Thinking, Fast and Slow',
    authors: ['Daniel Kahneman'],
    category: 'science',
    publisher: 'Farrar, Straus and Giroux',
    year: 2011,
    language: 'en',
    pages: 499,
    shelf: 'E-12',
    floor: 2,
    description: 'Explores System 1 intuitive thinking and System 2 deliberate reasoning.',
    copiesCount: 3,
  },
  {
    id: 'B-00044',
    isbn: makeValidISBN13('978145558669'),
    title: 'Deep Work',
    authors: ['Cal Newport'],
    category: 'selfhelp',
    publisher: 'Grand Central',
    year: 2016,
    language: 'en',
    pages: 304,
    shelf: 'S-04',
    floor: 2,
    description: 'Rules for focused success in a distracted world.',
    copiesCount: 3,
  },
  {
    id: 'B-00045',
    isbn: makeValidISBN13('978020161622'),
    title: 'The Pragmatic Programmer',
    authors: ['David Thomas', 'Andrew Hunt'],
    category: 'computing',
    publisher: 'Addison-Wesley',
    year: 2019,
    language: 'en',
    pages: 352,
    shelf: 'D-12',
    floor: 1,
    description: 'Practical wisdom on software architecture, orthogonality, and continuous learning.',
    copiesCount: 2,
  },
  {
    id: 'B-00046',
    isbn: makeValidISBN13('978067972020'),
    title: 'The Silk Roads: A New History of the World',
    authors: ['Peter Frankopan'],
    category: 'history',
    publisher: 'Vintage',
    year: 2015,
    language: 'en',
    pages: 656,
    shelf: 'H-08',
    floor: 2,
    description: 'Re-examines world history from the perspective of trade routes linking East and West.',
    copiesCount: 2,
  },
  {
    id: 'B-00047',
    isbn: makeValidISBN13('978014118260'),
    title: '1984',
    authors: ['George Orwell'],
    category: 'fiction',
    publisher: 'Penguin Classics',
    year: 1949,
    language: 'en',
    pages: 328,
    shelf: 'C-09',
    floor: 1,
    description: 'Dystopian novel about surveillance, language control, and truth.',
    copiesCount: 3,
  },
  {
    id: 'B-00048',
    isbn: makeValidISBN13('978006093546'),
    title: 'To Kill a Mockingbird',
    authors: ['Harper Lee'],
    category: 'fiction',
    publisher: 'Harper Perennial',
    year: 1960,
    language: 'en',
    pages: 336,
    shelf: 'C-10',
    floor: 1,
    description: 'Scout Finch recounts her father Atticus defending a wrongly accused man in Alabama.',
    copiesCount: 3,
  },
  {
    id: 'B-00049',
    isbn: makeValidISBN13('978030727767'),
    title: 'The Kite Runner',
    authors: ['Khaled Hosseini'],
    category: 'fiction',
    publisher: 'Riverhead Books',
    year: 2003,
    language: 'en',
    pages: 371,
    shelf: 'C-12',
    floor: 1,
    description: 'Story of friendship, betrayal, and redemption set in Kabul and California.',
    copiesCount: 2,
  },
  {
    id: 'B-00050',
    isbn: makeValidISBN13('978014311159'),
    title: 'Guns, Germs, and Steel',
    authors: ['Jared Diamond'],
    category: 'history',
    publisher: 'W. W. Norton',
    year: 1997,
    language: 'en',
    pages: 528,
    shelf: 'H-05',
    floor: 2,
    description: 'Investigates environmental factors shaping the fates of human societies.',
    copiesCount: 2,
  },
];

// Deterministic local catalog expansion (~1,120 additional books for realistic scale & search testing)
const SYNTHETIC_ADJ = [
  'Modern', 'Foundations of', 'Applied', 'Introduction to', 'Essential', 'Principles of',
  'Handbook of', 'Studies in', 'Advanced', 'Comparative', 'Practical', 'Critical',
];
const SYNTHETIC_TOPICS = {
  computing: ['Web Architecture', 'Database Internals', 'Operating Systems', 'Compiler Design', 'Usability Engineering', 'Network Security'],
  science: ['Molecular Biology', 'Organic Chemistry', 'Astrophysics', 'Linear Algebra', 'Thermodynamics', 'Cognitive Psychology'],
  history: ['South Asian History', 'Ancient Civilizations', 'Mughal Architecture', 'World Trade', 'Economic History', 'Modern Diplomacy'],
  fiction: ['Northern Tales', 'Winter Letters', 'Mountain Echoes', 'River Crossing', 'Glass Harbour', 'Evening Star'],
  business: ['Operations Strategy', 'Financial Accounting', 'Product Management', 'Supply Chains', 'Organizational Behaviour', 'Marketing Analytics'],
  selfhelp: ['Focused Study', 'Mindful Habits', 'Public Speaking', 'Time Stewardship', 'Creative Thinking', 'Calm Leadership'],
  islamic: ['Classical Jurisprudence', 'Seerah Reflections', 'Ethics in Islam', 'Islamic Civilization', 'Quranic Sciences', 'Andalusian Heritage'],
  urdu: ['Lahore Chronicles', 'Classical Ghazals', 'Urdu Criticism', 'Deccan Prose', 'Iqbal Studies', 'Modern Short Stories'],
};
const SYNTHETIC_AUTHORS = [
  'Dr. Tariq Mahmood', 'Ayesha Rahman', 'Prof. Kamran Siddiqui', 'Nadia Farooq',
  'Salman Haider', 'Dr. Amna Qureshi', 'Faisal Javed', 'Sanaullah Khan',
  'Dr. Bilal Mansoor', 'Mariam Zafar', 'Razaul Haq', 'Sadia Bukhari',
];
const SHELF_PREFIX = {
  fiction: 'C', science: 'E', history: 'H', computing: 'D',
  islamic: 'R', urdu: 'U', business: 'B', selfhelp: 'S',
};

const CURATED_MEMBERS = [
  { id: 'M-0042', type: 'student', firstName: 'Hamza', lastName: 'Raza', email: 'hamza.raza@uni.edu.pk', phone: '0300-4521890', programme: 'BS Computer Science', status: 'active' },
  { id: 'M-0107', type: 'student', firstName: 'Sara', lastName: 'Khan', email: 'sara.khan@uni.edu.pk', phone: '0321-7782341', programme: 'BS Economics', status: 'active' },
  { id: 'M-0088', type: 'student', firstName: 'Ali', lastName: 'Hassan', email: 'ali.hassan@uni.edu.pk', phone: '0333-9102834', programme: 'BS Software Engineering', status: 'active' },
  { id: 'M-0115', type: 'student', firstName: 'Hina', lastName: 'Malik', email: 'hina.malik@uni.edu.pk', phone: '0301-8834120', programme: 'MS Data Science', status: 'active' },
  { id: 'F-0009', type: 'faculty', firstName: 'Dr. Fatima', lastName: 'Noor', email: 'fatima.noor@uni.edu.pk', phone: '0300-1122334', programme: 'Dept. of Computer Science', status: 'active' },
  { id: 'M-0311', type: 'student', firstName: 'Alina', lastName: 'Khan', email: 'alina.khan@uni.edu.pk', phone: '0345-6677889', programme: 'BBA Honours', status: 'active' },
  { id: 'M-0205', type: 'student', firstName: 'Zainab', lastName: 'Tariq', email: 'zainab.tariq@uni.edu.pk', phone: '0312-4455667', programme: 'BS Physics', status: 'active' },
  { id: 'M-0144', type: 'student', firstName: 'Usman', lastName: 'Farooq', email: 'usman.farooq@uni.edu.pk', phone: '0302-9988776', programme: 'BS Electrical Engg.', status: 'active' },
  { id: 'M-0162', type: 'student', firstName: 'Maham', lastName: 'Sheikh', email: 'maham.sheikh@uni.edu.pk', phone: '0334-5566112', programme: 'BS English', status: 'active' },
  { id: 'F-0014', type: 'faculty', firstName: 'Prof. Imran', lastName: 'Qazi', email: 'imran.qazi@uni.edu.pk', phone: '0300-2233445', programme: 'Dept. of History', status: 'active' },
  { id: 'S-0003', type: 'staff', firstName: 'Nadeem', lastName: 'Akhtar', email: 'nadeem.akhtar@uni.edu.pk', phone: '0322-3344556', programme: 'Academic Office', status: 'active' },
  { id: 'M-0190', type: 'student', firstName: 'Saad', lastName: 'Mansoor', email: 'saad.mansoor@uni.edu.pk', phone: '0311-7788990', programme: 'BS Mathematics', status: 'active' },
  { id: 'M-0218', type: 'student', firstName: 'Laiba', lastName: 'Aslam', email: 'laiba.aslam@uni.edu.pk', phone: '0342-1239876', programme: 'BS Psychology', status: 'active' },
  { id: 'M-0230', type: 'student', firstName: 'Bilal', lastName: 'Nawaz', email: 'bilal.nawaz@uni.edu.pk', phone: '0305-6543210', programme: 'BS Computer Science', status: 'active' },
  { id: 'M-0244', type: 'student', firstName: 'Iqra', lastName: 'Javed', email: 'iqra.javed@uni.edu.pk', phone: '0331-8765432', programme: 'MS Management', status: 'active' },
  { id: 'F-0021', type: 'faculty', firstName: 'Dr. Arshad', lastName: 'Mehmood', email: 'arshad.mehmood@uni.edu.pk', phone: '0300-9871234', programme: 'Dept. of Islamic Studies', status: 'active' },
];

export function createSeedData(today = new Date()) {
  const todayISO = toISODate(today);
  const nowISO = today.toISOString();

  const books = [];
  const copies = [];

  for (const b of CURATED_BOOKS) {
    const { copiesCount, ...rest } = b;
    books.push({
      ...rest,
      coverImage: CURATED_COVERS[rest.id] || null,
      createdAt: toISODate(subDays(today, 90)),
      updatedAt: toISODate(subDays(today, 10)),
      deletedAt: null,
    });
    for (let i = 1; i <= copiesCount; i += 1) {
      copies.push({
        id: `LN-${b.id.slice(2)}-${i}`,
        bookId: b.id,
        copyNo: i,
        status: 'available',
        holdForMemberId: null,
        holdUntil: null,
      });
    }
  }

  // Generate 1,120 synthetic books so total ≈ 1,150 books
  const catKeys = Object.keys(SYNTHETIC_TOPICS);
  for (let idx = 1; idx <= 1120; idx += 1) {
    const numId = 300 + idx;
    const bookId = `B-${String(numId).padStart(5, '0')}`;
    const cat = catKeys[idx % catKeys.length];
    const adj = SYNTHETIC_ADJ[idx % SYNTHETIC_ADJ.length];
    const topicList = SYNTHETIC_TOPICS[cat];
    const topic = topicList[Math.floor(idx / catKeys.length) % topicList.length];
    const vol = Math.floor(idx / (catKeys.length * topicList.length)) + 1;
    const title = vol > 1 ? `${adj} ${topic}, Vol. ${vol}` : `${adj} ${topic}`;
    const author = SYNTHETIC_AUTHORS[idx % SYNTHETIC_AUTHORS.length];
    const prefix12 = `9781${String(10000000 + idx).padStart(8, '0')}`;
    const shelfNum = String((idx % 18) + 1).padStart(2, '0');

    books.push({
      id: bookId,
      isbn: makeValidISBN13(prefix12),
      title,
      authors: [author],
      category: cat,
      publisher: 'Academic Press',
      year: 1995 + (idx % 31),
      language: cat === 'urdu' ? 'ur' : 'en',
      pages: 180 + (idx % 320),
      shelf: `${SHELF_PREFIX[cat]}-${shelfNum}`,
      floor: cat === 'fiction' || cat === 'computing' || cat === 'business' ? 1 : 2,
      description: `${title} by ${author} — reference volume in the ${cat} collection.`,
      coverImage: `/covers/art/${cat}-${(idx % 3) + 1}.svg`,
      createdAt: toISODate(subDays(today, 120)),
      updatedAt: toISODate(subDays(today, 20)),
      deletedAt: null,
    });

    copies.push({
      id: `LN-${String(numId).padStart(5, '0')}-1`,
      bookId,
      copyNo: 1,
      status: 'available',
      holdForMemberId: null,
      holdUntil: null,
    });
  }

  // Members (16 curated + 14 synthetic = 30 members)
  const members = CURATED_MEMBERS.map((m, i) => ({
    ...m,
    joinedAt: toISODate(subDays(today, 180 + i * 10)),
    deletedAt: null,
  }));

  const extraFirst = ['Zohaib', 'Nimra', 'Talha', 'Areeba', 'Daniyal', 'Kiran', 'Waqas', 'Hira', 'Omer', 'Fatima', 'Shahzad', 'Sana', 'Fahad', 'Mehreen'];
  const extraLast = ['Ahmed', 'Butt', 'Chaudhry', 'Qureshi', 'Rana', 'Mirza', 'Siddiqui', 'Hashmi', 'Abbasi', 'Bhatti', 'Cheema', 'Gillani', 'Malik', 'Iqbal'];
  for (let i = 0; i < 14; i += 1) {
    const id = `M-${String(401 + i).padStart(4, '0')}`;
    members.push({
      id,
      type: i % 5 === 0 ? 'staff' : 'student',
      firstName: extraFirst[i],
      lastName: extraLast[i],
      email: `${extraFirst[i].toLowerCase()}.${extraLast[i].toLowerCase()}@uni.edu.pk`,
      phone: `0300-${String(5000000 + i * 13579).slice(0, 7)}`,
      programme: i % 5 === 0 ? 'Library & Admin' : 'BS Computer Science',
      status: 'active',
      joinedAt: toISODate(subDays(today, 100 + i * 5)),
      deletedAt: null,
    });
  }

  const loans = [];
  const reservations = [];

  const setCopyStatus = (copyId, status, holdFor = null, holdUntil = null) => {
    const c = copies.find((x) => x.id === copyId);
    if (c) {
      c.status = status;
      c.holdForMemberId = holdFor;
      c.holdUntil = holdUntil;
    }
  };

  // 1) Hamza (M-0042): 2 active loans (The Alchemist copy 2 due in 14 days, Dune copy 2 due tomorrow)
  setCopyStatus('LN-00231-2', 'on_loan');
  loans.push({
    id: 'L-000901',
    copyId: 'LN-00231-2',
    bookId: 'B-00231',
    memberId: 'M-0042',
    issuedAt: toISODate(today),
    dueAt: toISODate(addDays(today, 14)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  setCopyStatus('LN-00015-2', 'on_loan');
  loans.push({
    id: 'L-000902',
    copyId: 'LN-00015-2',
    bookId: 'B-00015',
    memberId: 'M-0042',
    issuedAt: toISODate(subDays(today, 13)),
    dueAt: toISODate(addDays(today, 1)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // 2) The Alchemist copy 3 held for Hina Malik (S04 wireframe)
  setCopyStatus('LN-00231-3', 'on_hold', 'M-0115', toISODate(addDays(today, 2)));
  reservations.push({
    id: 'RES-001',
    bookId: 'B-00231',
    memberId: 'M-0115',
    createdAt: subDays(today, 3).toISOString(),
    status: 'ready',
    readyAt: today.toISOString(),
    expiresAt: addDays(today, 2).toISOString(),
  });

  // 3) Sara Khan (M-0107): Sapiens copy 1 (6 days overdue -> PKR 60) + Dune copy 3? No, keep Dune copy 3 available or returned history
  setCopyStatus('LN-00012-1', 'on_loan');
  loans.push({
    id: 'L-000903',
    copyId: 'LN-00012-1',
    bookId: 'B-00012',
    memberId: 'M-0107',
    issuedAt: toISODate(subDays(today, 20)),
    dueAt: toISODate(subDays(today, 6)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // Sara also has a non-overdue loan on 1984
  setCopyStatus('LN-00047-1', 'on_loan');
  loans.push({
    id: 'L-000904',
    copyId: 'LN-00047-1',
    bookId: 'B-00047',
    memberId: 'M-0107',
    issuedAt: toISODate(subDays(today, 5)),
    dueAt: toISODate(addDays(today, 9)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // 4) Ali Hassan (M-0088): 3 days overdue (Brief History of Time)
  setCopyStatus('LN-00032-1', 'on_loan');
  loans.push({
    id: 'L-000905',
    copyId: 'LN-00032-1',
    bookId: 'B-00032',
    memberId: 'M-0088',
    issuedAt: toISODate(subDays(today, 17)),
    dueAt: toISODate(subDays(today, 3)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // 5) Two more overdue loans so KPI = 4 overdue
  setCopyStatus('LN-00035-1', 'on_loan');
  loans.push({
    id: 'L-000906',
    copyId: 'LN-00035-1',
    bookId: 'B-00035',
    memberId: 'M-0144',
    issuedAt: toISODate(subDays(today, 18)),
    dueAt: toISODate(subDays(today, 4)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  setCopyStatus('LN-00041-1', 'on_loan');
  loans.push({
    id: 'L-000907',
    copyId: 'LN-00041-1',
    bookId: 'B-00041',
    memberId: 'M-0162',
    issuedAt: toISODate(subDays(today, 22)),
    dueAt: toISODate(subDays(today, 8)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // 6) Task T4 copies: LN-00102-1 (due today -> on time) and LN-00087-2 (2 days overdue -> PKR 20 fine)
  setCopyStatus('LN-00102-1', 'on_loan');
  loans.push({
    id: 'L-000908',
    copyId: 'LN-00102-1',
    bookId: 'B-00102',
    memberId: 'M-0190',
    issuedAt: toISODate(subDays(today, 14)),
    dueAt: todayISO,
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  setCopyStatus('LN-00087-2', 'on_loan');
  loans.push({
    id: 'L-000909',
    copyId: 'LN-00087-2',
    bookId: 'B-00087',
    memberId: 'M-0218',
    issuedAt: toISODate(subDays(today, 16)),
    dueAt: toISODate(subDays(today, 2)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // 7) Two more due today so KPI "Due today" = 3
  setCopyStatus('LN-00030-1', 'on_loan');
  loans.push({
    id: 'L-000910',
    copyId: 'LN-00030-1',
    bookId: 'B-00030',
    memberId: 'M-0230',
    issuedAt: toISODate(subDays(today, 14)),
    dueAt: todayISO,
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  setCopyStatus('LN-00031-1', 'on_loan');
  loans.push({
    id: 'L-000911',
    copyId: 'LN-00031-1',
    bookId: 'B-00031',
    memberId: 'M-0244',
    issuedAt: toISODate(subDays(today, 14)),
    dueAt: todayISO,
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // 8) Atomic Habits (B-00018): 0 available (1 on_hold for Hina M-0115, 1 on_loan to Dr. Fatima F-0009)
  setCopyStatus('LN-00018-1', 'on_hold', 'M-0115', toISODate(addDays(today, 2)));
  reservations.push({
    id: 'RES-002',
    bookId: 'B-00018',
    memberId: 'M-0115',
    createdAt: subDays(today, 2).toISOString(),
    status: 'ready',
    readyAt: today.toISOString(),
    expiresAt: addDays(today, 2).toISOString(),
  });
  setCopyStatus('LN-00018-2', 'on_loan');
  loans.push({
    id: 'L-000912',
    copyId: 'LN-00018-2',
    bookId: 'B-00018',
    memberId: 'F-0009',
    issuedAt: toISODate(subDays(today, 4)),
    dueAt: toISODate(addDays(today, 26)),
    returnedAt: null,
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // 9) Zainab Tariq (M-0205): at max limit (3/3 active loans)
  ['LN-00043-1', 'LN-00044-1', 'LN-00045-1'].forEach((cid, i) => {
    const bid = cid.slice(0, 8).replace('LN-', 'B-');
    setCopyStatus(cid, 'on_loan');
    loans.push({
      id: `L-00092${i}`,
      copyId: cid,
      bookId: bid,
      memberId: 'M-0205',
      issuedAt: toISODate(subDays(today, 3 + i)),
      dueAt: toISODate(addDays(today, 11 - i)),
      returnedAt: null,
      renewCount: 0,
      fine: { amount: 0, status: 'none' },
      override: null,
    });
  });

  // 10) Historical returned loans (for weekly chart + member history + "already returned" check)
  loans.push({
    id: 'L-000801',
    copyId: 'LN-00015-3',
    bookId: 'B-00015',
    memberId: 'M-0311',
    issuedAt: toISODate(subDays(today, 15)),
    dueAt: toISODate(subDays(today, 1)),
    returnedAt: toISODate(subDays(today, 3)),
    renewCount: 0,
    fine: { amount: 0, status: 'none' },
    override: null,
  });

  // Some extra returned loans across the past 6 days for the weekly Loans chart
  for (let d = 1; d <= 6; d += 1) {
    const count = (d % 3) + 2;
    for (let k = 0; k < count; k += 1) {
      const idx = 310 + d * 10 + k;
      const bid = `B-${String(idx).padStart(5, '0')}`;
      const cid = `LN-${String(idx).padStart(5, '0')}-1`;
      loans.push({
        id: `L-HIST-${d}-${k}`,
        copyId: cid,
        bookId: bid,
        memberId: members[(d + k) % members.length].id,
        issuedAt: toISODate(subDays(today, d)),
        dueAt: toISODate(addDays(today, 14 - d)),
        returnedAt: toISODate(today),
        renewCount: 0,
        fine: { amount: 0, status: 'none' },
        override: null,
      });
    }
  }

  const activities = [
    {
      id: 'ACT-01',
      at: nowISO,
      actorId: 'STAFF-01',
      type: 'issue',
      summary: 'Issued The Alchemist → Hamza Raza',
      undo: null,
    },
    {
      id: 'ACT-02',
      at: subDays(today, 1).toISOString(),
      actorId: 'STAFF-01',
      type: 'return',
      summary: 'Returned Dune · Alina Khan',
      undo: null,
    },
    {
      id: 'ACT-03',
      at: subDays(today, 2).toISOString(),
      actorId: 'STAFF-01',
      type: 'add_book',
      summary: 'Added Clean Code (3 copies)',
      undo: null,
    },
  ];

  const notifications = [
    {
      id: 'NOTIF-1',
      at: nowISO,
      read: false,
      severity: 'danger',
      title: 'Overdue: Sapiens (6 days late)',
      body: 'Sara Khan (M-0107) owes PKR 60 fine.',
      link: '/members/M-0107',
      audience: 'librarian',
    },
    {
      id: 'NOTIF-2',
      at: nowISO,
      read: false,
      severity: 'warning',
      title: 'Reservation ready: Atomic Habits',
      body: 'Hold shelf copy for Hina Malik (M-0115) for 48 hours.',
      link: '/books/B-00018',
      audience: 'librarian',
    },
    {
      id: 'NOTIF-3',
      at: subDays(today, 1).toISOString(),
      read: false,
      severity: 'info',
      title: '3 books due back today',
      body: 'Check Return & Active loans for today’s expected returns.',
      link: '/circulation/return?tab=active',
      audience: 'librarian',
    },
    {
      id: 'NOTIF-M1',
      at: nowISO,
      read: false,
      severity: 'warning',
      title: 'Dune is due tomorrow',
      body: 'Renew now in My Library if you need more time.',
      link: '/my-library',
      audience: 'member',
    },
  ];

  return {
    books,
    copies,
    members,
    loans,
    reservations,
    activities,
    notifications,
    remindedLoanIds: [],
  };
}
