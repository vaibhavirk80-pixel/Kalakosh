require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const ArtisanProfile = require('./models/ArtisanProfile');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Enquiry = require('./models/Enquiry');

const categoriesData = [
  { name: 'Pottery & Terracotta', description: 'Hand-thrown clay vessels, lamps, and kiln-fired earthenware.', icon: '🏺' },
  { name: 'Handloom & Textiles', description: 'Traditional handwoven silks, cottons, block prints, and shawls.', icon: '🧵' },
  { name: 'Wooden Toys & Crafts', description: 'Lacquerware, rosewood inlays, and hand-carved wooden heritage toys.', icon: '🪵' },
  { name: 'Metalwork & Bronze', description: 'Lost-wax cast bronze idols, brass diyas, and hammered copperware.', icon: '🔔' },
  { name: 'Jewellery', description: 'Filigree silver, terracotta beads, and handcrafted tribal ornaments.', icon: '💍' },
  { name: 'Painting & Folk Art', description: 'Madhubani, Warli, Gond, and Mysore traditional canvas works.', icon: '🎨' },
  { name: 'Bamboo & Cane', description: 'Eco-friendly handwoven baskets, lanterns, and cane decor.', icon: '🎋' },
  { name: 'Stone Carving', description: 'Intricately sculpted soapstone, sandstone, and granite artifacts.', icon: '🗿' },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      ArtisanProfile.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Enquiry.deleteMany({}),
    ]);

    console.log('Cleared existing collections.');

    // 1. Seed Users (1 Admin, 3 Artisans, 2 Customers)
    const admin = await User.create({
      name: 'Meera Kulkarni',
      email: 'admin@kalakosh.in',
      password: 'Password123',
      role: 'admin',
      phone: '+91 98450 11000',
    });

    const [artisan1, artisan2, artisan3] = await User.create([
      {
        name: 'Raghavendra Gowda',
        email: 'raghav@kalakosh.in',
        password: 'Password123',
        role: 'artisan',
        phone: '+91 98451 22334',
      },
      {
        name: 'Amina Khatoon',
        email: 'amina@kalakosh.in',
        password: 'Password123',
        role: 'artisan',
        phone: '+91 98290 44556',
      },
      {
        name: 'Devika Nair',
        email: 'devika@kalakosh.in',
        password: 'Password123',
        role: 'artisan',
        phone: '+91 98950 77889',
      },
    ]);

    const [customer1, customer2] = await User.create([
      {
        name: 'Arjun Deshmukh',
        email: 'arjun@example.com',
        password: 'Password123',
        role: 'customer',
        phone: '+91 97400 88991',
      },
      {
        name: 'Priya Menon',
        email: 'priya@example.com',
        password: 'Password123',
        role: 'customer',
        phone: '+91 97401 33442',
      },
    ]);

    // 2. Seed Artisan Profiles
    await ArtisanProfile.create([
      {
        user: artisan1._id,
        craftSpecialty: 'Channapatna Lacquerware & Terracotta',
        bio: 'Third-generation woodturner and potter from Channapatna, Karnataka. Every piece is crafted from sustainably sourced ivory wood and dyed with natural turmeric, indigo, and lac.',
        location: 'Channapatna, Karnataka',
        experienceYears: 18,
        profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
        socialLinks: {
          instagram: 'https://instagram.com/raghav_crafts',
          website: 'https://kalakosh.in/raghav',
        },
      },
      {
        user: artisan2._id,
        craftSpecialty: 'Bagru Handblock Textiles & Silver Jewellery',
        bio: 'Master block printer and heritage textile weaver from Jaipur. Leading a cooperative of 14 women artisans reviving natural indigo and madder root dyeing techniques.',
        location: 'Jaipur, Rajasthan',
        experienceYears: 14,
        profilePhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
        socialLinks: {
          instagram: 'https://instagram.com/amina_handloom',
          facebook: 'https://facebook.com/aminahandloom',
        },
      },
      {
        user: artisan3._id,
        craftSpecialty: 'Dhokra Bronze, Folk Art & Bamboo Lighting',
        bio: 'Visual storyteller blending ancient lost-wax metal casting, mural painting, and handwoven cane lamps inspired by South Indian temple heritage.',
        location: 'Kochi, Kerala',
        experienceYears: 11,
        profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
        socialLinks: {
          instagram: 'https://instagram.com/devika_atelier',
          website: 'https://kalakosh.in/devika',
        },
      },
    ]);

    // 3. Seed Categories
    const categories = await Category.create(categoriesData);
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.name] = c._id;
    });

    // 4. Seed 12 Sample Products
    const products = await Product.create([
      {
        artisan: artisan1._id,
        category: catMap['Pottery & Terracotta'],
        name: 'Moonlit Terracotta Amphora Vase',
        description: 'Hand-thrown black-burnished terracotta vase cured in a traditional pit kiln. Subtle geometric etchings celebrate nocturnal harvest festivals.',
        price: 1850,
        images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 8,
        materials: 'Riverbed Terracotta Clay, Natural Mineral Slip',
        tags: ['pottery', 'vase', 'decor', 'terracotta'],
      },
      {
        artisan: artisan1._id,
        category: catMap['Wooden Toys & Crafts'],
        name: 'Channapatna Royal Elephant Pair',
        description: 'Hand-turned ivory wood elephants finished with child-safe natural vegetable lacquer in saffron and peacock teal accents.',
        price: 1290,
        images: ['https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 15,
        materials: 'Wrightia Tinctoria (Ivory Wood), Vegetable Lac',
        tags: ['channapatna', 'wooden', 'toys', 'eco-friendly'],
      },
      {
        artisan: artisan1._id,
        category: catMap['Stone Carving'],
        name: 'Hoysala Carved Soapstone Lantern',
        description: 'Intricately jali-carved soapstone tea-light lantern that casts mandala shadows across any room at dusk.',
        price: 3400,
        images: ['https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=900&q=80'],
        availability: 'made_to_order',
        stockQuantity: 3,
        materials: 'Mysuru Natural Soapstone',
        tags: ['stone', 'lantern', 'carving', 'jali'],
      },
      {
        artisan: artisan1._id,
        category: catMap['Pottery & Terracotta'],
        name: 'Handcrafted Clay Chai Kulhad Set (6 pcs)',
        description: 'Earthy, unglazed terracotta chai cups fired for durability, infusing evening masala tea with petrichor aroma.',
        price: 680,
        images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 24,
        materials: 'Fine Red Earthenware Clay',
        tags: ['kulhad', 'tea', 'pottery', 'kitchen'],
      },
      {
        artisan: artisan2._id,
        category: catMap['Handloom & Textiles'],
        name: 'Midnight Indigo Bagru Block-Print Stole',
        description: 'Feather-light Chanderi silk-cotton stole hand-stamped with carved teakwood blocks and dipped in fermented indigo vats.',
        price: 2450,
        images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 12,
        materials: 'Chanderi Silk-Cotton, Natural Indigo Dye',
        tags: ['handloom', 'indigo', 'stole', 'blockprint'],
      },
      {
        artisan: artisan2._id,
        category: catMap['Jewellery'],
        name: 'Kundan & Oxidized Silver Jhumka Earrings',
        description: 'Hand-beaten 92.5 sterling silver bell jhumkas adorned with tiny ghungroo drops and antique temple motifs.',
        price: 3200,
        images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 6,
        materials: '92.5 Sterling Silver, Glass Kundan',
        tags: ['jewellery', 'silver', 'jhumka', 'festive'],
      },
      {
        artisan: artisan2._id,
        category: catMap['Handloom & Textiles'],
        name: 'Saffron Ikat Handwoven Table Runner',
        description: 'Double-ikat weave crafted over 6 days on a pit loom, featuring glowing saffron and terracotta diamond motifs.',
        price: 1950,
        images: ['https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=80'],
        availability: 'made_to_order',
        stockQuantity: 4,
        materials: '100% Unbleached Handspun Cotton',
        tags: ['ikat', 'handloom', 'dining', 'runner'],
      },
      {
        artisan: artisan2._id,
        category: catMap['Jewellery'],
        name: 'Banjara Brass & Turquoise Statement Cuff',
        description: 'Bold nomadic-inspired hand-forged cuff inlaid with reconstituted turquoise beads and etched desert patterns.',
        price: 1650,
        images: ['https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80'],
        availability: 'out_of_stock',
        stockQuantity: 0,
        materials: 'Antique Brass, Turquoise Stone',
        tags: ['cuff', 'brass', 'tribal', 'jewellery'],
      },
      {
        artisan: artisan3._id,
        category: catMap['Metalwork & Bronze'],
        name: 'Dhokra Lost-Wax Dancing Peacock Figurine',
        description: 'One-of-a-kind non-ferrous metal sculpture cast using the 4,000-year-old cire-perdue lost-wax method.',
        price: 4100,
        images: ['https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 3,
        materials: 'Recycled Brass & Bronze Alloy, Beeswax',
        tags: ['dhokra', 'bronze', 'sculpture', 'peacock'],
      },
      {
        artisan: artisan3._id,
        category: catMap['Painting & Folk Art'],
        name: 'Golden Forest Madhubani Hand-Painted Canvas',
        description: 'Fine nib-and-bamboo-pen Madhubani painting depicting the Tree of Life in ochre, indigo, and vermilion natural pigments.',
        price: 5600,
        images: ['https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80'],
        availability: 'made_to_order',
        stockQuantity: 2,
        materials: 'Handmade Cotton Paper, Mineral Pigments',
        tags: ['madhubani', 'folkart', 'painting', 'wallart'],
      },
      {
        artisan: artisan3._id,
        category: catMap['Bamboo & Cane'],
        name: 'Midnight Bazaar Woven Bamboo Pendant Lamp',
        description: 'Hand-split Assam bamboo strips woven into an airy lantern shade that diffuses a warm golden amber glow.',
        price: 2750,
        images: ['https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 9,
        materials: 'Seasoned Assam Bamboo, Cotton Cord',
        tags: ['bamboo', 'lamp', 'lighting', 'sustainable'],
      },
      {
        artisan: artisan3._id,
        category: catMap['Wooden Toys & Crafts'],
        name: 'Rosewood & Brass Inlay Keepsake Box',
        description: 'Velvet-lined jewellery and heirloom box featuring traditional Mysuru geometric wood inlay work.',
        price: 3850,
        images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80'],
        availability: 'in_stock',
        stockQuantity: 5,
        materials: 'Seasoned Rosewood, Brass Filigree',
        tags: ['rosewood', 'inlay', 'keepsake', 'box'],
      },
    ]);

    // 5. Seed Sample Enquiries
    await Enquiry.create([
      {
        product: products[0]._id,
        customer: customer1._id,
        artisan: artisan1._id,
        message: 'Namaste Raghavendra! Can you craft a taller 18-inch version of this terracotta amphora for our living room foyer?',
        status: 'responded',
        response: 'Namaste Arjun! Yes, I can throw an 18-inch custom amphora in 10 days. The custom firing cost would be ₹2,600.',
        respondedAt: new Date(Date.now() - 86400000),
      },
      {
        product: products[4]._id,
        customer: customer2._id,
        artisan: artisan2._id,
        message: 'Hello Amina, do you offer gift wrapping and bulk pricing if I order 8 indigo stoles for a family wedding?',
        status: 'pending',
      },
      {
        product: products[9]._id,
        customer: customer1._id,
        artisan: artisan3._id,
        message: 'Does the Golden Forest Madhubani painting come framed, and what are its exact dimensions in inches?',
        status: 'closed',
        response: 'It measures 18x24 inches and ships rolled in a protective tube or framed in teakwood on request.',
        respondedAt: new Date(Date.now() - 172800000),
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('--- Seeded Credentials (Password: Password123) ---');
    console.log(`Admin:    ${admin.email}`);
    console.log(`Artisans: ${artisan1.email}, ${artisan2.email}, ${artisan3.email}`);
    console.log(`Customers:${customer1.email}, ${customer2.email}`);
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();