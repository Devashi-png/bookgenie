require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = "bookgenie_secret_key_2024";

  mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Atlas Connected!"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

const bookSchema = new mongoose.Schema({
  title: String,
  author: String,
  genre: String,
  price: Number,
  rating: Number,
  image: String,
  description: String,
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Review Schema
const reviewSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Review = mongoose.model("Review", reviewSchema);

const Book = mongoose.model("Book", bookSchema);
const User = mongoose.model("User", userSchema);

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "No token provided" });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });
    req.user = decoded;
    next();
  });
};

app.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "Email already registered!" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    const token = jwt.sign({ id: user._id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ message: "✅ Signup successful!", token, user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found! Please signup first." });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Wrong password!" });
    const token = jwt.sign({ id: user._id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ message: "✅ Login successful!", token, user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
});

app.get("/profile", verifyToken, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

app.get("/seed", async (req, res) => {
  await Book.deleteMany();
  await Book.insertMany([

    // ===== FANTASY =====
    { title: "Harry Potter", author: "J.K. Rowling", genre: "Fantasy", price: 399, rating: 4.9, image: "/images/harry.jpg", description: "A young wizard's journey at Hogwarts School of Witchcraft and Wizardry." },
    { title: "Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fantasy", price: 499, rating: 4.8, image: "/images/lotr.jpg", description: "An epic fantasy adventure through Middle Earth." },
    { title: "Percy Jackson", author: "Rick Riordan", genre: "Fantasy", price: 349, rating: 4.7, image: "/images/percy.jpg", description: "A young boy discovers he is the son of a Greek god." },
    { title: "The Chronicles of Narnia", author: "C.S. Lewis", genre: "Fantasy", price: 399, rating: 4.8, image: "/images/narnia.jpg", description: "A magical world beyond a wardrobe — Narnia awaits!" },
    { title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", price: 349, rating: 4.8, image: "/images/hobbit.jpg", description: "Bilbo Baggins goes on an unexpected adventure with dwarves and a wizard." },
    { title: "Eragon", author: "Christopher Paolini", genre: "Fantasy", price: 299, rating: 4.5, image: "/images/eragon.jpg", description: "A farm boy discovers a dragon egg and becomes a Dragon Rider." },
    { title: "Mistborn", author: "Brandon Sanderson", genre: "Fantasy", price: 349, rating: 4.7, image: "/images/mistborn.jpeg", description: "A world of ash and mist where a young thief discovers her powers." },
    { title: "The Name of the Wind", author: "Patrick Rothfuss", genre: "Fantasy", price: 399, rating: 4.8, image: "/images/namewind.jpg", description: "The story of Kvothe — the most notorious wizard of his age." },
    { title: "Wheel of Time", author: "Robert Jordan", genre: "Fantasy", price: 499, rating: 4.7, image: "/images/wheeltime.jpg", description: "An epic tale of the Dragon Reborn and the battle against darkness." },
    { title: "The Golden Compass", author: "Philip Pullman", genre: "Fantasy", price: 299, rating: 4.6, image: "/images/compass.jpg", description: "A young girl embarks on a journey to a parallel universe." },

    // ===== ROMANTIC =====
    { title: "It Ends With Us", author: "Colleen Hoover", genre: "Romantic", price: 299, rating: 4.6, image: "/images/itends.jpg", description: "A powerful and emotional love story about strength and courage." },
    { title: "Love & Other Words", author: "Christina Lauren", genre: "Romantic", price: 279, rating: 4.5, image: "/images/love.jpg", description: "A heartwarming second chance romance story." },
    { title: "The Fault in Our Stars", author: "John Green", genre: "Romantic", price: 259, rating: 4.7, image: "/images/fault.jpg", description: "A touching love story between two teenagers with cancer." },
    { title: "Me Before You", author: "Jojo Moyes", genre: "Romantic", price: 299, rating: 4.7, image: "/images/mebeforeyou.jpg", description: "A heartbreaking love story that will change everything you know about living." },
    { title: "The Notebook", author: "Nicholas Sparks", genre: "Romantic", price: 249, rating: 4.6, image: "/images/notebook.jpg", description: "A timeless love story about two people from different worlds." },
    { title: "Outlander", author: "Diana Gabaldon", genre: "Romantic", price: 499, rating: 4.7, image: "/images/outlander.jpg", description: "A woman travels back in time to 18th century Scotland and falls in love." },
    { title: "Bridgerton", author: "Julia Quinn", genre: "Romantic", price: 349, rating: 4.5, image: "/images/bridgerton.jpg", description: "The ton's most eligible bachelor meets his match in this Regency romance." },
    { title: "Ugly Love", author: "Colleen Hoover", genre: "Romantic", price: 279, rating: 4.6, image: "/images/uglylove.jpg", description: "A story of love with no strings attached — until feelings get in the way." },
    { title: "November 9", author: "Colleen Hoover", genre: "Romantic", price: 269, rating: 4.6, image: "/images/november9.jpg", description: "Two people meet on November 9th every year and fall in love." },
    { title: "Verity", author: "Colleen Hoover", genre: "Romantic", price: 299, rating: 4.7, image: "/images/verity.jpg", description: "A dark romantic thriller that will keep you guessing till the end." },

    // ===== SPIRITUAL =====
    { title: "Bhagavad Gita", author: "Vyasa", genre: "Spiritual", price: 199, rating: 4.9, image: "/images/gita.jpg", description: "Ancient wisdom and teachings on life, duty and spirituality." },
    { title: "The Power of Now", author: "Eckhart Tolle", genre: "Spiritual", price: 299, rating: 4.6, image: "/images/power.png", description: "A guide to spiritual enlightenment and living in the present." },
    { title: "Autobiography of a Yogi", author: "Paramahansa Yogananda", genre: "Spiritual", price: 349, rating: 4.8, image: "/images/yogi.jpg", description: "A spiritual journey of self-discovery and enlightenment." },
    { title: "The Celestine Prophecy", author: "James Redfield", genre: "Spiritual", price: 279, rating: 4.4, image: "/images/celestine.jpg", description: "A spiritual adventure about discovering nine insights of life." },
    { title: "The Seat of the Soul", author: "Gary Zukav", genre: "Spiritual", price: 299, rating: 4.5, image: "/images/seatofsoul.jpg", description: "A guide to spiritual growth and the evolution of the soul." },
    { title: "Many Lives Many Masters", author: "Brian Weiss", genre: "Spiritual", price: 249, rating: 4.7, image: "/images/manylives.jpg", description: "A psychiatrist's journey into past life regression and healing." },
    { title: "Conversations with God", author: "Neale Donald Walsch", genre: "Spiritual", price: 279, rating: 4.6, image: "/images/conversations.jpg", description: "An extraordinary dialogue with God about life and existence." },
    { title: "The Miracle Morning", author: "Hal Elrod", genre: "Spiritual", price: 249, rating: 4.6, image: "/images/miraclemorning.jpg", description: "Transform your life before 8AM with powerful morning rituals." },
    { title: "The Untethered Soul", author: "Michael A. Singer", genre: "Spiritual", price: 299, rating: 4.7, image: "/images/untethered.jpg", description: "A journey beyond yourself to find true inner freedom." },
    { title: "The Power of Positive Thinking", author: "Norman Vincent Peale", genre: "Spiritual", price: 229, rating: 4.5, image: "/images/positivepower.jpg", description: "How positive thinking can transform your life and bring success." },

    // ===== KRISHNA =====
    { title: "Bhagavad Gita As It Is", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 249, rating: 4.9, image: "/images/gita2.jpg", description: "The most widely read edition of the Bhagavad Gita with detailed commentary." },
    { title: "Srimad Bhagavatam", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 599, rating: 4.9, image: "/images/srimad.jpg", description: "The complete science of God and devotional service to Krishna." },
    { title: "Krishna Book", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 349, rating: 4.8, image: "/images/krishna.jpg", description: "The fascinating pastimes and teachings of Lord Krishna." },
    { title: "Nectar of Devotion", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 299, rating: 4.9, image: "/images/nectordevotion.jpg", description: "The complete science of bhakti yoga and devotional service." },
    { title: "Teachings of Lord Chaitanya", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 279, rating: 4.8, image: "/images/chaitanya.jpg", description: "The teachings of Lord Chaitanya on love of God." },
    { title: "Beyond Birth and Death", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 149, rating: 4.8, image: "/images/beyondbirth.jpg", description: "Understanding the eternal nature of the soul beyond birth and death." },
    { title: "Sri Isopanishad", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 129, rating: 4.8, image: "/images/isopanishad.jpg", description: "One of the principal Upanishads with Vedic wisdom." },
    { title: "Easy Journey to Other Planets", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 129, rating: 4.7, image: "/images/easyjourney.jpg", description: "Vedic perspective on travel to higher planetary systems." },
    { title: "The Higher Taste", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 149, rating: 4.7, image: "/images/highertaste.jpg", description: "A guide to gourmet vegetarian cooking and a higher consciousness." },
    { title: "The Matchless Gift", author: "A.C. Bhaktivedanta Swami Prabhupada", genre: "Krishna", price: 149, rating: 4.8, image: "/images/matchlessgift.jpg", description: "The greatest gift one can receive — Krishna consciousness." },

    // ===== SRILA PRABHUPADA =====
    { title: "Perfect Questions Perfect Answers", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 149, rating: 4.8, image: "/images/perfect.jpg", description: "A conversation between Srila Prabhupada and a young American seeker." },
    { title: "Raja Vidya", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 199, rating: 4.7, image: "/images/Raja.jpg", description: "The king of knowledge — understanding the supreme truth." },
    { title: "Coming Back", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 179, rating: 4.7, image: "/images/comingback.jpg", description: "The science of reincarnation and the soul's journey." },
    { title: "Light of the Bhagavat", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 199, rating: 4.8, image: "/images/lightbhagavat.jpg", description: "Seasonal poems with spiritual purport from the Srimad Bhagavatam." },
    { title: "Message of Godhead", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 149, rating: 4.7, image: "/images/messagegodhead.jpg", description: "The message of God as found in the Vedic scriptures." },
    { title: "Path of Perfection", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 179, rating: 4.8, image: "/images/pathperfection.jpg", description: "Yoga for the modern age based on the Bhagavad Gita." },
    { title: "Science of Self Realization", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 199, rating: 4.8, image: "/images/scienceself.jpg", description: "Conversations and essays on self-realization and God consciousness." },
    { title: "Back to Godhead", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 149, rating: 4.7, image: "/images/backtogodhead.jpg", description: "The magazine of the Hare Krishna movement." },
    { title: "Life Comes From Life", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 149, rating: 4.7, image: "/images/lifecomes.jpg", description: "Morning walks with Srila Prabhupada on science and philosophy." },
    { title: "The Perfection of Yoga", author: "Srila Prabhupada", genre: "Srila Prabhupada", price: 149, rating: 4.8, image: "/images/perfectionyoga.jpg", description: "Understanding the true meaning and goal of yoga." },

    // ===== SHIVA =====
    { title: "Shiva Purana", author: "Sage Vyasa", genre: "Shiva", price: 299, rating: 4.7, image: "/images/shiva.jpg", description: "Ancient scriptures describing the glory and pastimes of Lord Shiva." },
    { title: "The Shiva Trilogy", author: "Amish Tripathi", genre: "Shiva", price: 499, rating: 4.6, image: "/images/trilogy.jpg", description: "A fictional retelling of Lord Shiva as a mortal hero." },
    { title: "The Immortals of Meluha", author: "Amish Tripathi", genre: "Shiva", price: 299, rating: 4.6, image: "/images/meluha.jpg", description: "Shiva — a man on a mission to save a dying civilization." },
    { title: "The Secret of the Nagas", author: "Amish Tripathi", genre: "Shiva", price: 299, rating: 4.5, image: "/images/nagas.jpg", description: "Shiva continues his quest and unravels the secret of the Nagas." },
    { title: "The Oath of the Vayuputras", author: "Amish Tripathi", genre: "Shiva", price: 299, rating: 4.5, image: "/images/vayuputras.jpg", description: "The epic conclusion of Shiva's journey to destroy evil." },
    { title: "108 Names of Shiva", author: "Dr. P.V. Nath", genre: "Shiva", price: 199, rating: 4.6, image: "/images/108shiva.jpg", description: "The 108 divine names of Lord Shiva with their meanings." },
    { title: "Stories of Shiva", author: "Bulbul Sharma", genre: "Shiva", price: 249, rating: 4.5, image: "/images/storiesshiva.jpg", description: "Beautiful stories of Lord Shiva from the Puranas." },
    { title: "Mahadev", author: "Priya Kumar", genre: "Shiva", price: 279, rating: 4.4, image: "/images/mahadev.jpg", description: "The story of the great god Shiva — Mahadev." },
    { title: "Shiva Mahapurana", author: "Sage Vyasa", genre: "Shiva", price: 349, rating: 4.7, image: "/images/shivamaha.jpg", description: "The great Purana dedicated to Lord Shiva." },
    { title: "Om Namah Shivaya", author: "Swami Sivananda", genre: "Shiva", price: 199, rating: 4.6, image: "/images/omshiva.jpg", description: "The meaning and power of the Panchakshara mantra." },

    // ===== GANESHA =====
    { title: "Ganesha Purana", author: "Sage Vyasa", genre: "Ganesha", price: 249, rating: 4.6, image: "/images/ganesha.jpg", description: "Sacred texts devoted to Lord Ganesha, the remover of obstacles." },
    { title: "Stories of Ganesha", author: "Sudha Murty", genre: "Ganesha", price: 199, rating: 4.7, image: "/images/ganeshastories.jpg", description: "Beautiful stories of Lord Ganesha told by Sudha Murty." },
    { title: "Ganesha Speaks", author: "Ashok Banker", genre: "Ganesha", price: 229, rating: 4.5, image: "/images/ganeshaspeaks.jpg", description: "Lord Ganesha narrates his own stories in first person." },
    { title: "Om Ganesha", author: "Dr. Nanditha Krishna", genre: "Ganesha", price: 249, rating: 4.5, image: "/images/omganesha.jpg", description: "The life and times of Lord Ganesha — history and mythology." },
    { title: "Ganesha Wisdom", author: "Rohit Arya", genre: "Ganesha", price: 199, rating: 4.4, image: "/images/ganeshawisdom.jpg", description: "Ancient wisdom from Lord Ganesha for modern life." },
    { title: "Vinayaka Stories", author: "Kamala Subramaniam", genre: "Ganesha", price: 179, rating: 4.5, image: "/images/vinayaka.jpg", description: "Stories of Vinayaka — another name for Lord Ganesha." },
    { title: "Ganesha Mantras", author: "Swami Sivananda", genre: "Ganesha", price: 149, rating: 4.6, image: "/images/ganeshamantras.jpg", description: "Powerful mantras dedicated to Lord Ganesha with meanings." },
    { title: "Ekdanta", author: "Devdutt Pattanaik", genre: "Ganesha", price: 249, rating: 4.6, image: "/images/ekdanta.jpg", description: "The one-tusked god — stories and symbolism of Ganesha." },
    { title: "Ganesha Blessings", author: "Uma Krishnaswami", genre: "Ganesha", price: 179, rating: 4.4, image: "/images/ganeshblessings.jpg", description: "Seek the blessings of Lord Ganesha for a prosperous life." },
    { title: "Ganpati Bappa Stories", author: "Sudha Murty", genre: "Ganesha", price: 199, rating: 4.7, image: "/images/ganpati.jpg", description: "Charming stories of Ganpati Bappa for all ages." },

    // ===== FINANCE =====
    { title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", genre: "Finance", price: 299, rating: 4.7, image: "/images/richdad.jpg", description: "What the rich teach their kids about money that the poor do not." },
    { title: "Think and Grow Rich", author: "Napoleon Hill", genre: "Finance", price: 249, rating: 4.6, image: "/images/think.jpg", description: "The classic guide to financial success and wealth mindset." },
    { title: "Psychology of Money", author: "Morgan Housel", genre: "Finance", price: 319, rating: 4.8, image: "/images/money.jpg", description: "Timeless lessons on wealth, greed, and happiness." },
    { title: "Total Money Makeover", author: "Dave Ramsey", genre: "Finance", price: 299, rating: 4.6, image: "/images/totalmoney.jpg", description: "A proven plan for financial fitness and freedom." },
    { title: "The Intelligent Investor", author: "Benjamin Graham", genre: "Finance", price: 399, rating: 4.8, image: "/images/intelligent.png", description: "The definitive book on value investing by Benjamin Graham." },
    { title: "Zero to One", author: "Peter Thiel", genre: "Finance", price: 349, rating: 4.7, image: "/images/zerotoone.jpg", description: "Notes on startups and how to build the future." },
    { title: "The Millionaire Next Door", author: "Thomas J. Stanley", genre: "Finance", price: 299, rating: 4.5, image: "/images/millionaire.jpg", description: "The surprising secrets of America's wealthy." },
    { title: "Money Master the Game", author: "Tony Robbins", genre: "Finance", price: 449, rating: 4.6, image: "/images/moneymaster.jpg", description: "7 simple steps to financial freedom." },
    { title: "Financial Freedom", author: "Grant Sabatier", genre: "Finance", price: 349, rating: 4.5, image: "/images/financialfreedom.jpg", description: "A proven path to all the money you will ever need." },
    { title: "The Barefoot Investor", author: "Scott Pape", genre: "Finance", price: 299, rating: 4.6, image: "/images/barefoot.jpg", description: "The only money guide you'll ever need." },

    // ===== SELF HELP =====
    { title: "Atomic Habits", author: "James Clear", genre: "Self Help", price: 349, rating: 4.9, image: "/images/atomic.jpg", description: "Tiny changes that lead to remarkable results in life." },
    { title: "Ikigai", author: "Héctor García", genre: "Self Help", price: 249, rating: 4.7, image: "/images/ikigai.jpg", description: "The Japanese secret to a long and happy life." },
    { title: "Deep Work", author: "Cal Newport", genre: "Self Help", price: 299, rating: 4.6, image: "/images/Deep.jpg", description: "Rules for focused success in a distracted world." },
    { title: "7 Habits of Highly Effective People", author: "Stephen Covey", genre: "Self Help", price: 349, rating: 4.8, image: "/images/7habits.jpg", description: "Powerful lessons in personal change for effectiveness." },
    { title: "The Subtle Art of Not Giving a F", author: "Mark Manson", genre: "Self Help", price: 299, rating: 4.6, image: "/images/subtleart.png", description: "A counterintuitive approach to living a good life." },
    { title: "Can't Hurt Me", author: "David Goggins", genre: "Self Help", price: 349, rating: 4.8, image: "/images/canthurtme.jpg", description: "Master your mind and defy the odds." },
    { title: "Mindset", author: "Carol S. Dweck", genre: "Self Help", price: 299, rating: 4.7, image: "/images/mindset.jpg", description: "The new psychology of success through growth mindset." },
    { title: "Grit", author: "Angela Duckworth", genre: "Self Help", price: 299, rating: 4.6, image: "/images/grit.jpg", description: "The power of passion and perseverance." },
    { title: "The Power of Habit", author: "Charles Duhigg", genre: "Self Help", price: 319, rating: 4.7, image: "/images/powerhabit.png", description: "Why we do what we do in life and business." },
    { title: "Man's Search for Meaning", author: "Viktor Frankl", genre: "Self Help", price: 249, rating: 4.8, image: "/images/mansearch.jpg", description: "A Holocaust survivor's account of finding purpose in suffering." },

    // ===== NOVEL =====
    { title: "The Alchemist", author: "Paulo Coelho", genre: "Novel", price: 279, rating: 4.8, image: "/images/alchemist.jpg", description: "A magical story about following your dreams and destiny." },
    { title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Novel", price: 259, rating: 4.7, image: "/images/mockingbird.jpg", description: "A powerful story about justice, morality and racial inequality." },
    { title: "1984", author: "George Orwell", genre: "Novel", price: 229, rating: 4.8, image: "/images/1984.png", description: "A dystopian masterpiece about totalitarianism and surveillance." },
    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Novel", price: 229, rating: 4.6, image: "/images/gatsby.jpg", description: "A story of wealth, love and the American Dream in the 1920s." },
    { title: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Novel", price: 219, rating: 4.5, image: "/images/catcher.jpg", description: "A teenage boy's journey through alienation and identity." },
    { title: "Brave New World", author: "Aldous Huxley", genre: "Novel", price: 229, rating: 4.6, image: "/images/bravenew.jpg", description: "A futuristic society controlled by technology and conditioning." },
    { title: "The Old Man and the Sea", author: "Ernest Hemingway", genre: "Novel", price: 199, rating: 4.5, image: "/images/oldman.jpg", description: "An old fisherman's epic struggle with a giant marlin." },
    { title: "Catch-22", author: "Joseph Heller", genre: "Novel", price: 249, rating: 4.5, image: "/images/catch22.jpg", description: "A satirical novel about the absurdity of war and bureaucracy." },
    { title: "Lord of the Flies", author: "William Golding", genre: "Novel", price: 219, rating: 4.6, image: "/images/lordflies.jpg", description: "Boys stranded on an island descend into savagery." },
    { title: "The Grapes of Wrath", author: "John Steinbeck", genre: "Novel", price: 249, rating: 4.6, image: "/images/graperwrath.jpg", description: "A family's struggle during the Great Depression." },

    // ===== PSYCHOLOGY =====
    { title: "Thinking Fast and Slow", author: "Daniel Kahneman", genre: "Psychology", price: 349, rating: 4.7, image: "/images/fast.jpg", description: "How two systems of thinking shape our judgments and decisions." },
    { title: "Man's Search for Meaning", author: "Viktor Frankl", genre: "Psychology", price: 249, rating: 4.8, image: "/images/search.jpg", description: "A Holocaust survivor's account of finding purpose in suffering." },
    { title: "The Body Keeps the Score", author: "Bessel van der Kolk", genre: "Psychology", price: 399, rating: 4.7, image: "/images/score.jpg", description: "How trauma affects the body and mind and paths to recovery." },
    { title: "Influence", author: "Robert Cialdini", genre: "Psychology", price: 349, rating: 4.7, image: "/images/influence.jpg", description: "The psychology of persuasion and why people say yes." },
    { title: "Predictably Irrational", author: "Dan Ariely", genre: "Psychology", price: 299, rating: 4.6, image: "/images/predictably.jpg", description: "The hidden forces that shape our decisions." },
    { title: "Emotional Intelligence", author: "Daniel Goleman", genre: "Psychology", price: 319, rating: 4.7, image: "/images/emotionaliq.jpg", description: "Why emotional intelligence matters more than IQ." },
    { title: "Flow", author: "Mihaly Csikszentmihalyi", genre: "Psychology", price: 299, rating: 4.6, image: "/images/flow.jpg", description: "The psychology of optimal experience and happiness." },
    { title: "Willpower", author: "Roy Baumeister", genre: "Psychology", price: 279, rating: 4.5, image: "/images/willpower.jpg", description: "Rediscovering the greatest human strength." },
    { title: "The Social Animal", author: "Elliot Aronson", genre: "Psychology", price: 349, rating: 4.6, image: "/images/socialanimal.jpg", description: "Introduction to social psychology and human behavior." },

    // ===== MYSTERY =====
    { title: "Sherlock Holmes", author: "Arthur Conan Doyle", genre: "Mystery", price: 299, rating: 4.8, image: "/images/sherlock.jpg", description: "The complete adventures of the world's greatest detective." },
    { title: "Gone Girl", author: "Gillian Flynn", genre: "Mystery", price: 349, rating: 4.5, image: "/images/girl.jpg", description: "A dark psychological thriller about a marriage gone terribly wrong." },
    { title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson", genre: "Mystery", price: 379, rating: 4.6, image: "/images/tattoo.jpg", description: "A gripping mystery involving a journalist and a hacker." },
    { title: "The Da Vinci Code", author: "Dan Brown", genre: "Mystery", price: 349, rating: 4.6, image: "/images/davinci.jpg", description: "A Harvard professor unravels a centuries-old conspiracy." },
    { title: "The Girl on the Train", author: "Paula Hawkins", genre: "Mystery", price: 299, rating: 4.4, image: "/images/girltrain.jpg", description: "A psychological thriller about obsession and unreliable memory." },
    { title: "Big Little Lies", author: "Liane Moriarty", genre: "Mystery", price: 319, rating: 4.5, image: "/images/biglittle.jpg", description: "Three women's lives unravel to the point of murder." },
    { title: "Sharp Objects", author: "Gillian Flynn", genre: "Mystery", price: 299, rating: 4.4, image: "/images/sharpobjects.jpg", description: "A journalist returns home and uncovers dark family secrets." },
    { title: "Murder on the Orient Express", author: "Agatha Christie", genre: "Mystery", price: 249, rating: 4.7, image: "/images/orientexpress.jpg", description: "Hercule Poirot solves a murder on a snowbound train." },
    { title: "And Then There Were None", author: "Agatha Christie", genre: "Mystery", price: 229, rating: 4.8, image: "/images/andthennone.jpg", description: "Ten strangers are lured to an island and murdered one by one." },
    { title: "The Silent Patient", author: "Alex Michaelides", genre: "Mystery", price: 319, rating: 4.6, image: "/images/silentpatient.jpg", description: "A woman shoots her husband and never speaks another word." },

    // ===== INDIAN AUTHORS =====
    { title: "Two States", author: "Chetan Bhagat", genre: "Indian", price: 199, rating: 4.4, image: "/images/states.jpg", description: "A funny and touching story of an inter-cultural Indian marriage." },
    { title: "The Room on the Roof", author: "Ruskin Bond", genre: "Indian", price: 179, rating: 4.5, image: "/images/room.jpg", description: "A young Anglo-Indian boy's journey to find his place in India." },
    { title: "Five Point Someone", author: "Chetan Bhagat", genre: "Indian", price: 179, rating: 4.3, image: "/images/fivepoint.jpg", description: "Three friends struggle through IIT and learn life's real lessons." },
    { title: "The Guide", author: "R.K. Narayan", genre: "Indian", price: 199, rating: 4.5, image: "/images/guide.jpg", description: "A tourist guide becomes a spiritual guide in this classic Indian novel." },
    { title: "Midnight's Children", author: "Salman Rushdie", genre: "Indian", price: 349, rating: 4.4, image: "/images/midnight.jpg", description: "Children born at midnight of India's independence have special powers." },
    { title: "The God of Small Things", author: "Arundhati Roy", genre: "Indian", price: 279, rating: 4.5, image: "/images/godsmall.jpg", description: "A story of forbidden love and its devastating consequences in Kerala." },
    { title: "The White Tiger", author: "Aravind Adiga", genre: "Indian", price: 249, rating: 4.4, image: "/images/whitetiger.jpg", description: "A dark tale of class struggle and entrepreneurship in modern India." },
    { title: "Train to Pakistan", author: "Khushwant Singh", genre: "Indian", price: 199, rating: 4.5, image: "/images/trainpakistan.jpg", description: "A village on the India-Pakistan border during the 1947 partition." },
    { title: "A Suitable Boy", author: "Vikram Seth", genre: "Indian", price: 499, rating: 4.4, image: "/images/suitableboy.jpg", description: "A mother searches for the perfect husband for her daughter in 1950s India." },
    { title: "Interpreter of Maladies", author: "Jhumpa Lahiri", genre: "Indian", price: 249, rating: 4.5, image: "/images/interpreter.jpg", description: "Stories of Indian and Indian-American characters searching for love." },

    // ===== BIOGRAPHY =====
    { title: "Wings of Fire", author: "A.P.J. Abdul Kalam", genre: "Biography", price: 249, rating: 4.9, image: "/images/fire.jpg", description: "The inspiring autobiography of India's missile man and former president." },
    { title: "The Diary of a Young Girl", author: "Anne Frank", genre: "Biography", price: 199, rating: 4.8, image: "/images/diary.jpg", description: "The moving diary of a Jewish girl hiding during World War II." },
    { title: "Steve Jobs", author: "Walter Isaacson", genre: "Biography", price: 499, rating: 4.7, image: "/images/Steve.jpg", description: "The exclusive biography of Apple's visionary co-founder." },
    { title: "Long Walk to Freedom", author: "Nelson Mandela", genre: "Biography", price: 399, rating: 4.8, image: "/images/longwalk.jpg", description: "Nelson Mandela's autobiography and struggle against apartheid." },
    { title: "Elon Musk", author: "Walter Isaacson", genre: "Biography", price: 499, rating: 4.6, image: "/images/elonmusk.jpg", description: "The biography of the world's most daring entrepreneur." },
    { title: "Becoming", author: "Michelle Obama", genre: "Biography", price: 399, rating: 4.8, image: "/images/becoming.jpg", description: "The memoir of former First Lady Michelle Obama." },
    { title: "Einstein His Life", author: "Walter Isaacson", genre: "Biography", price: 449, rating: 4.7, image: "/images/einstein.jpg", description: "The life of the world's most famous scientist." },
    { title: "Gandhi Autobiography", author: "Mahatma Gandhi", genre: "Biography", price: 199, rating: 4.8, image: "/images/gandhi.jpg", description: "The story of my experiments with truth by Mahatma Gandhi." },
    { title: "Shoe Dog", author: "Phil Knight", genre: "Biography", price: 349, rating: 4.8, image: "/images/shoedog.jpg", description: "A memoir by the creator of Nike." },

    // ===== SCIENCE =====
    { title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science", price: 299, rating: 4.7, image: "/images/history.jpg", description: "A landmark exploration of cosmology and the universe." },
    { title: "Sapiens", author: "Yuval Noah Harari", genre: "Science", price: 399, rating: 4.8, image: "/images/Sapiens.jpg", description: "A brief history of humankind from Stone Age to present." },
    { title: "Cosmos", author: "Carl Sagan", genre: "Science", price: 349, rating: 4.8, image: "/images/cosmos.jpg", description: "A personal voyage through the universe by Carl Sagan." },
    { title: "The Selfish Gene", author: "Richard Dawkins", genre: "Science", price: 299, rating: 4.6, image: "/images/selfishgene.jpg", description: "How genes shape our behavior and evolution." },
    { title: "Astrophysics for People in a Hurry", author: "Neil deGrasse Tyson", genre: "Science", price: 249, rating: 4.7, image: "/images/astrophysics.jpg", description: "The universe made simple for busy people." },
    { title: "A Short History of Nearly Everything", author: "Bill Bryson", genre: "Science", price: 349, rating: 4.7, image: "/images/shorthistory.jpg", description: "A journey through science and the history of scientific discovery." },
    { title: "Quantum Theory", author: "John Polkinghorne", genre: "Science", price: 279, rating: 4.5, image: "/images/quantum.jpg", description: "A very short introduction to quantum theory." },
    { title: "The Elegant Universe", author: "Brian Greene", genre: "Science", price: 349, rating: 4.6, image: "/images/elegant.jpg", description: "Superstrings, hidden dimensions and the quest for the ultimate theory." },
    { title: "The Gene", author: "Siddhartha Mukherjee", genre: "Science", price: 399, rating: 4.7, image: "/images/gene.jpg", description: "An intimate history of genetics and its impact on humanity." },
    { title: "The Double Helix", author: "James D. Watson", genre: "Science", price: 249, rating: 4.5, image: "/images/doublehelix.jpg", description: "The discovery of the structure of DNA." },

    // ===== CLASSICS =====
    { title: "Pride and Prejudice", author: "Jane Austen", genre: "Classics", price: 199, rating: 4.7, image: "/images/pride.jpg", description: "A timeless romantic novel about love, class and society in England." },
    { title: "Crime and Punishment", author: "Fyodor Dostoevsky", genre: "Classics", price: 249, rating: 4.6, image: "/images/crime.jpg", description: "A psychological novel about guilt, morality and redemption." },
    { title: "Romeo and Juliet", author: "William Shakespeare", genre: "Classics", price: 179, rating: 4.6, image: "/images/romeo.jpg", description: "The timeless tragedy of two young lovers from rival families." },
    { title: "Jane Eyre", author: "Charlotte Bronte", genre: "Classics", price: 199, rating: 4.6, image: "/images/janeeyre.jpg", description: "An orphan girl's journey to independence and love." },
    { title: "Wuthering Heights", author: "Emily Bronte", genre: "Classics", price: 199, rating: 4.5, image: "/images/wuthering.jpg", description: "A passionate and tragic love story set on the Yorkshire moors." },
    { title: "Oliver Twist", author: "Charles Dickens", genre: "Classics", price: 189, rating: 4.5, image: "/images/olivertwist.jpg", description: "An orphan boy's adventures in the criminal underworld of London." },
    { title: "A Tale of Two Cities", author: "Charles Dickens", genre: "Classics", price: 199, rating: 4.6, image: "/images/taletwocities.jpg", description: "A story of love and sacrifice set during the French Revolution." },
    { title: "The Count of Monte Cristo", author: "Alexandre Dumas", genre: "Classics", price: 299, rating: 4.8, image: "/images/montecristo.jpg", description: "A man wrongly imprisoned seeks elaborate revenge." },
    { title: "Les Misérables", author: "Victor Hugo", genre: "Classics", price: 299, rating: 4.7, image: "/images/lesmis.jpg", description: "An ex-convict's journey towards redemption in 19th century France." },
    { title: "Don Quixote", author: "Miguel de Cervantes", genre: "Classics", price: 249, rating: 4.5, image: "/images/donquixote.jpg", description: "A man who believes himself to be a knight goes on adventures." },

  ]);
  res.json({ message: "✅ All books seeded successfully!" });
});

// =====================
// AI CHATBOT ROUTE
// =====================
const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.post("/ai-chat", async (req, res) => {
  try {
    const { message } = req.body;

    const completion = await groq.chat.completions.create({
      model:"llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `You are BookGenie, a helpful book recommendation assistant. 
          You help users find books based on their interests, mood, or favorite authors.
          We have books in these genres: Fantasy, Romantic, Spiritual, Krishna, Srila Prabhupada, 
          Shiva, Ganesha, Finance, Self Help, Novel, Psychology, Mystery, Indian Authors, 
          Biography, Science, Classics.
          Keep responses short, friendly and helpful. Suggest 2-3 books maximum.`
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 300,
    });

    res.json({ reply: completion.choices[0].message.content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: "Sorry, AI is not available right now!" });
  }
});

// Trending Books — top 8 highest rated
app.get("/trending", async (req, res) => {
  const books = await Book.find().sort({ rating: -1 }).limit(8);
  res.json(books);
});

// =====================
// REVIEW ROUTES
// =====================

// Add Review
app.post("/reviews", verifyToken, async (req, res) => {
  try {
    const { bookId, rating, review } = req.body;

    // Check karo kya user ne pehle review diya hai
    const existing = await Review.findOne({ bookId, userId: req.user.id });
    if (existing) {
      return res.status(400).json({ message: "You have already reviewed this book!" });
    }

    const newReview = new Review({
      bookId,
      userId: req.user.id,
      userName: req.user.name,
      rating,
      review
    });
    await newReview.save();

    res.json({ message: "✅ Review added successfully!", review: newReview });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
});

// Get Reviews for a book
app.get("/reviews/:bookId", async (req, res) => {
  try {
    const reviews = await Review.find({ bookId: req.params.bookId })
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
});

// =====================
// ADMIN ROUTES
// =====================

// Admin middleware
const verifyAdmin = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "No token provided" });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });
    if (decoded.email !== "admin@bookgenie.com") {
      return res.status(403).json({ message: "Access denied! Admins only." });
    }
    req.user = decoded;
    next();
  });
};

// Get all books
app.get("/admin/books", verifyAdmin, async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

// Add new book
app.post("/admin/books", verifyAdmin, async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.json({ message: "✅ Book added!", book });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
});

// Delete book
app.delete("/admin/books/:id", verifyAdmin, async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "✅ Book deleted!" });
  } catch (err) {
    res.status(500).json({ message: "Server error!" });
  }
});

// Get all users
app.get("/admin/users", verifyAdmin, async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// Get all reviews
app.get("/admin/reviews", verifyAdmin, async (req, res) => {
  const reviews = await Review.find();
  res.json(reviews);
});

// Get stats
app.get("/admin/stats", verifyAdmin, async (req, res) => {
  const totalBooks = await Book.countDocuments();
  const totalUsers = await User.countDocuments();
  const totalReviews = await Review.countDocuments();
  res.json({ totalBooks, totalUsers, totalReviews });
});

app.get("/seed-reviews", async (req, res) => {
  try {
    await Review.deleteMany();
    const books = await Book.find();
    const bookMap = {};
    books.forEach(b => { bookMap[b.title] = b._id; });

    const reviewTemplates = [
      { userName: "Priya Sharma", rating: 5, review: "Absolutely amazing book! Highly recommended to everyone. This book changed my perspective completely." },
      { userName: "Rahul Verma", rating: 5, review: "One of the best books I have ever read. The author has done a brilliant job. Must read for everyone!" },
      { userName: "Ananya Singh", rating: 4, review: "Very well written and engaging. I could not put this book down. Great read for all age groups." },
      { userName: "Vikram Patel", rating: 5, review: "This book completely changed how I think. Simple yet powerful message. A must read!" },
      { userName: "Sneha Gupta", rating: 4, review: "Loved every page of this book. The writing style is beautiful and the content is very insightful." },
      { userName: "Arjun Mehta", rating: 5, review: "Brilliant book! Every chapter has something new to learn. I have already recommended this to all my friends." },
      { userName: "Sunita Devi", rating: 5, review: "A masterpiece! The depth of knowledge in this book is incredible. Reading this was a life changing experience." },
      { userName: "Rajesh Kumar", rating: 4, review: "Very informative and well researched. The author explains everything so clearly. Thoroughly enjoyed reading it." },
      { userName: "Meera Joshi", rating: 5, review: "This book answered so many of my questions. The clarity it brings is unparalleled. Truly a wonderful read." },
      { userName: "Kavya Reddy", rating: 5, review: "Inspiring and motivating from start to finish. This book made me want to become a better person." },
      { userName: "Aditya Nair", rating: 4, review: "Excellent book with great insights. The examples given are very relatable. Will definitely read again!" },
      { userName: "Pooja Iyer", rating: 5, review: "Every student should read this book. It teaches so many important life lessons that school never taught us." },
      { userName: "Saurabh Tiwari", rating: 5, review: "This book opened my eyes to a whole new world. The concepts are explained beautifully. Absolutely loved it!" },
      { userName: "Deepika Sharma", rating: 4, review: "Changed my perspective completely. I wish I had read this earlier. A life changing book for sure!" },
      { userName: "Nikhil Agarwal", rating: 5, review: "Explains everything in such a simple way. Very practical and actionable advice. Highly recommended to all!" },
      { userName: "Ishaan Kapoor", rating: 5, review: "A beautiful and inspiring story. You feel every emotion as you read this. Cannot recommend enough!" },
      { userName: "Riya Malhotra", rating: 4, review: "Powerful message delivered in a simple way. This book will stay with me forever. Brilliant writing!" },
      { userName: "Karan Chopra", rating: 5, review: "Short but very powerful. Teaches us to never give up on our dreams. One of my all time favourites!" },
      { userName: "Tanvi Mishra", rating: 5, review: "This book taught me how to find purpose in life. Changed my entire outlook completely. Must read!" },
      { userName: "Rohit Saxena", rating: 4, review: "A wonderful book with a beautiful message. Simple to read but very deep. Perfect for everyone." },
    ];

    const reviews = [];
    books.forEach((book, bookIndex) => {
      // Har book ke liye 3 reviews add karo
      for (let i = 0; i < 3; i++) {
        const template = reviewTemplates[(bookIndex * 3 + i) % reviewTemplates.length];
        reviews.push({
          bookId: book._id,
          userId: new mongoose.Types.ObjectId(),
          userName: template.userName,
          rating: template.rating,
          review: template.review,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
        });
      }
    });

    await Review.insertMany(reviews);
    res.json({ message: `✅ ${reviews.length} reviews seeded for ${books.length} books!` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error seeding reviews!" });
  }
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));