import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Curated high-resolution Egypt photography (Unsplash)
const IMG = {
  pyramids: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1400&q=80',
  pyramids2: 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1400&q=80',
  cairo: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1400&q=80',
  museum: 'https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1400&q=80',
  luxor: 'https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?auto=format&fit=crop&w=1400&q=80',
  karnak: 'https://images.unsplash.com/photo-1553913861-c0fddf2619ee?auto=format&fit=crop&w=1400&q=80',
  aswan: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1400&q=80',
  abusimbel: 'https://images.unsplash.com/photo-1608546043931-6c9678ea9feb?auto=format&fit=crop&w=1400&q=80',
  nile: 'https://images.unsplash.com/photo-1562679299-266edbefd6d7?auto=format&fit=crop&w=1400&q=80',
  alexandria: 'https://images.unsplash.com/photo-1594299099733-539604a33658?auto=format&fit=crop&w=1400&q=80',
  siwa: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=80',
  redsea: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=80',
  beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',
  desert: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&w=1400&q=80',
  balloon: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=1400&q=80',
};

// Configurable demo dates relative to current year
function demoDates(offsetDaysList) {
  const base = new Date();
  return offsetDaysList.map((days) => {
    const d = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
}

async function main() {
  console.log('Seeding Sawahel Masr | سواحل مصر database...');

  // 1. Admin Account
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@sawahelmasr.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeThisStrongPassword!2026';
  const adminName = process.env.ADMIN_NAME || 'Sawahel Masr Admin';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { name: adminName },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
  console.log(`Admin ready: ${adminEmail}`);

  // 2. Website Settings
  await prisma.websiteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteNameEn: 'Sawahel Masr',
      siteNameAr: 'سواحل مصر',
      taglineEn: "Curated Journeys Across Egypt's Coasts & Wonders",
      taglineAr: 'رحلات استثنائية عبر سواحل مصر ومعالمها الخالدة',
      email: 'bookings@sawahelmasr.com',
      phone: '+20 2 2735 0000',
      whatsapp: '+201000000000',
      addressEn: '18 Hassan Sabry Street, Zamalek, Cairo, Egypt',
      addressAr: '١٨ شارع حسن صبري، الزمالك، القاهرة، مصر',
      defaultCurrency: 'USD',
      googleMapsEmbedUrl: process.env.GOOGLE_MAPS_EMBED_URL || '',
      instagramUrl: 'https://instagram.com/sawahelmasr',
      facebookUrl: 'https://facebook.com/sawahelmasr',
      tiktokUrl: 'https://tiktok.com/@sawahelmasr',
      youtubeUrl: 'https://youtube.com/@sawahelmasr',
      heroTitleEn: 'Discover Egypt Beyond the Horizon',
      heroTitleAr: 'اكتشف مصر بأسلوب استثنائي لا يُنسى',
      heroSubtitleEn:
        'From the golden Mediterranean coast and emerald Red Sea lagoons to timeless Nile temples and serene desert oases — thoughtfully designed journeys by Sawahel Masr.',
      heroSubtitleAr:
        'من سواحل المتوسط الذهبية وشواطئ البحر الأحمر الفيروزية إلى معابد النيل الخالدة وواحات الصحراء الهادئة — رحلات مصممة بعناية من سواحل مصر.',
      heroImageUrl: IMG.pyramids2,
      aboutStoryEn:
        'Sawahel Masr is an independent Egyptian travel agency dedicated to crafting refined, deeply authentic journeys across Egypt. Founded on a passion for both coastal serenity and living heritage, our specialists curate private cultural itineraries, Nile cruises, desert retreats, and Red Sea escapes tailored around every traveler.',
      aboutStoryAr:
        'سواحل مصر هي وكالة سفر مصرية مستقلة متخصصة في تصميم رحلات راقية وأصيلة في قلب مصر. انطلاقاً من شغفنا بجمال السواحل المصرية وتراثها الحي، يصمم خبراؤنا برامج ثقافية خاصة ورحلات نيلية ومغامرات صحراوية وإجازات البحر الأحمر بما يناسب كل مسافر.',
      aboutMissionEn:
        'To present Egypt with elegance, integrity, and local insight — connecting discerning travelers to iconic monuments, pristine coastlines, and warm Egyptian hospitality.',
      aboutMissionAr:
        'تقديم مصر بأناقة ومصداقية ورؤية محلية عميقة، وربط المسافرين بأعظم المعالم التاريخية وأجمل السواحل وكرم الضيافة المصرية.',
      aboutVisionEn:
        'To become the most trusted independent boutique travel house celebrating Egypt’s coasts, Nile valley, and living culture.',
      aboutVisionAr:
        'أن نكون الوكالة المصرية المستقلة الأكثر ثقة وتميزاً في الاحتفاء بسواحل مصر ووادي النيل وثقافتها الأصيلة.',
      seoTitleEn: 'Sawahel Masr | سواحل مصر — Premium Egyptian Travel Agency',
      seoTitleAr: 'سواحل مصر | Sawahel Masr — وكالة سفر مصرية فاخرة',
      seoDescEn:
        'Book curated Egyptian travel experiences with Sawahel Masr. Cairo & Giza Pyramids, Luxor, Aswan, Nile Cruises, Alexandria, Siwa Oasis, and Red Sea tours.',
      seoDescAr:
        'احجز رحلاتك المميزة في مصر مع سواحل مصر. الأهرامات، القاهرة، الأقصر، أسوان، الرحلات النيلية، الإسكندرية، واحة سيوة والبحر الأحمر.',
      copyrightEn: '© 2026 Sawahel Masr. All rights reserved.',
      copyrightAr: '© 2026 سواحل مصر. جميع الحقوق محفوظة.',
    },
  });

  // 3. Tour Categories (7)
  const categoriesData = [
    { slug: 'historical-tours', nameEn: 'Historical Tours', nameAr: 'جولات تاريخية', icon: 'bi-bank', sortOrder: 1 },
    { slug: 'cultural-experiences', nameEn: 'Cultural Experiences', nameAr: 'تجارب ثقافية', icon: 'bi-compass', sortOrder: 2 },
    { slug: 'adventure-tours', nameEn: 'Adventure Tours', nameAr: 'رحلات مغامرة', icon: 'bi-water', sortOrder: 3 },
    { slug: 'private-tours', nameEn: 'Private Tours', nameAr: 'جولات خاصة', icon: 'bi-gem', sortOrder: 4 },
    { slug: 'day-trips', nameEn: 'Day Trips', nameAr: 'رحلات اليوم الواحد', icon: 'bi-sun', sortOrder: 5 },
    { slug: 'nile-cruises', nameEn: 'Nile Cruises', nameAr: 'رحلات نيلية', icon: 'bi-tsunami', sortOrder: 6 },
    { slug: 'desert-safaris', nameEn: 'Desert Safaris', nameAr: 'سفاري الصحراء', icon: 'bi-brightness-alt-high', sortOrder: 7 },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    categories[cat.slug] = await prisma.tourCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  // 4. Destinations (8)
  const destinationsData = [
    {
      slug: 'cairo-giza',
      nameEn: 'Cairo & Giza',
      nameAr: 'القاهرة والجيزة',
      regionEn: 'Lower Egypt',
      regionAr: 'مصر السفلى',
      taglineEn: 'Where ancient wonders meet a vibrant modern capital',
      taglineAr: 'حيث تلتقي عجائب الحضارة القديمة بنبض العاصمة الحديثة',
      descriptionEn:
        'Home to the Great Pyramids of Giza, the Sphinx, historic Islamic Cairo, and the landmark Grand Egyptian Museum, Cairo is the timeless gateway to every Egyptian journey.',
      descriptionAr:
        'تضم القاهرة والجيزة أهرامات الجيزة الخالدة وأبو الهول والقاهرة التاريخية والمتحف المصري الكبير، لتكون البوابة المثالية لكل رحلة في مصر.',
      featuredImage: IMG.pyramids,
      bestSeasonEn: 'October – April',
      bestSeasonAr: 'أكتوبر – أبريل',
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: 'luxor',
      nameEn: 'Luxor',
      nameAr: 'الأقصر',
      regionEn: 'Upper Egypt',
      regionAr: 'صعيد مصر',
      taglineEn: 'The world’s greatest open-air museum on the Nile',
      taglineAr: 'أعظم متحف مفتوح في العالم على ضفاف النيل',
      descriptionEn:
        'Ancient Thebes rises across both banks of the Nile, uniting Karnak Temple, Luxor Temple, the Valley of the Kings, and serene sunrise hot air balloon vistas.',
      descriptionAr:
        'تمتد طيبة القديمة على ضفتي النيل لتجمع بين معبد الكرنك ومعبد الأقصر ووادي الملوك ورحلات المنطاد الساحرة عند شروق الشمس.',
      featuredImage: IMG.karnak,
      bestSeasonEn: 'October – March',
      bestSeasonAr: 'أكتوبر – مارس',
      isFeatured: true,
      sortOrder: 2,
    },
    {
      slug: 'aswan',
      nameEn: 'Aswan & Abu Simbel',
      nameAr: 'أسوان وأبو سمبل',
      regionEn: 'Nubia & Upper Egypt',
      regionAr: 'النوبة وصعيد مصر',
      taglineEn: 'Tranquil granite islands, Nubian warmth & monumental temples',
      taglineAr: 'جزر الجرانيت الهادئة ودفء النوبة ومعابد التاريخ العظيم',
      descriptionEn:
        'Savor felucca sails around Elephantine Island, visit Philae Temple on the water, experience colorful Nubian villages, and journey south to the majestic temples of Abu Simbel.',
      descriptionAr:
        'استمتع بالإبحار بالفلوكة حول جزيرة إلفنتين وزيارة معبد فيلة والقرى النوبية الملونة والرحلة إلى معبدي أبو سمبل المهيبين.',
      featuredImage: IMG.abusimbel,
      bestSeasonEn: 'October – April',
      bestSeasonAr: 'أكتوبر – أبريل',
      isFeatured: true,
      sortOrder: 3,
    },
    {
      slug: 'nile-valley',
      nameEn: 'Nile River',
      nameAr: 'نهر النيل',
      regionEn: 'Upper Egypt',
      regionAr: 'صعيد مصر',
      taglineEn: 'Timeless voyages drifting between Luxor and Aswan',
      taglineAr: 'رحلات خالدة تبحر بين الأقصر وأسوان',
      descriptionEn:
        'Glide through Egypt’s emerald lifeline aboard refined Nile cruisers, pausing at Edfu, Kom Ombo, and quiet riverbanks lined with palms.',
      descriptionAr:
        'أبحر عبر شريان الحياة المصري على متن مراكب نيلية راقية مع توقفات مميزة في معبدي إدفو وكوم أمبو.',
      featuredImage: IMG.nile,
      bestSeasonEn: 'October – April',
      bestSeasonAr: 'أكتوبر – أبريل',
      isFeatured: true,
      sortOrder: 4,
    },
    {
      slug: 'alexandria',
      nameEn: 'Alexandria',
      nameAr: 'الإسكندرية',
      regionEn: 'Mediterranean Coast',
      regionAr: 'ساحل المتوسط',
      taglineEn: 'Egypt’s luminous Mediterranean pearl of heritage and sea breeze',
      taglineAr: 'لؤلؤة البحر المتوسط المصرية وتاريخها العريق',
      descriptionEn:
        'Walk along the sweeping Corniche from Qaitbay Citadel to the Bibliotheca Alexandrina, enjoying fresh seafood, classical architecture, and coastal calm.',
      descriptionAr:
        'تنزه على الكورنيش الممتد من قلعة قايتباي إلى مكتبة الإسكندرية مع أجواء البحر المنعشة والمأكولات البحرية الطازجة.',
      featuredImage: IMG.alexandria,
      bestSeasonEn: 'April – November',
      bestSeasonAr: 'أبريل – نوفمبر',
      isFeatured: true,
      sortOrder: 5,
    },
    {
      slug: 'siwa-oasis',
      nameEn: 'Siwa Oasis',
      nameAr: 'واحة سيوة',
      regionEn: 'Western Desert',
      regionAr: 'الصحراء الغربية',
      taglineEn: 'Salt lakes, date palms, and serene desert starlight',
      taglineAr: 'بحيرات الملح وبساتين النخيل وسماء الصحراء المرصعة بالنجوم',
      descriptionEn:
        'An enchanting desert sanctuary near Egypt’s western frontier, known for turquoise salt pools, the Oracle Temple, Shali Fortress, and sweeping Great Sand Sea dunes.',
      descriptionAr:
        'ملاذ صحراوي ساحر يتميز ببحيرات الملح الفيروزية ومعبد الوحي وقلعة شالي وكثبان بحر الرمال الأعظم.',
      featuredImage: IMG.siwa,
      bestSeasonEn: 'October – April',
      bestSeasonAr: 'أكتوبر – أبريل',
      isFeatured: true,
      sortOrder: 6,
    },
    {
      slug: 'red-sea-hurghada',
      nameEn: 'Red Sea & Hurghada',
      nameAr: 'البحر الأحمر والغردقة',
      regionEn: 'Red Sea Coast',
      regionAr: 'ساحل البحر الأحمر',
      taglineEn: 'Crystal coral reefs, island sandbars & year-round sunshine',
      taglineAr: 'شعاب مرجانية ساحرة وجزر رملية وشمس مشرقة طوال العام',
      descriptionEn:
        'Discover world-class snorkeling reefs, private island boat escapes around Giftun, turquoise lagoons, and vibrant coastal resorts along Egypt’s Red Sea.',
      descriptionAr:
        'اكتشف أروع مواقع الغوص والسنوركلينج والرحلات البحرية إلى جزيرة الجفتون والمياه الصافية على ساحل البحر الأحمر.',
      featuredImage: IMG.redsea,
      bestSeasonEn: 'Year-round',
      bestSeasonAr: 'طوال العام',
      isFeatured: false,
      sortOrder: 7,
    },
  ];

  const destinations = {};
  for (const dest of destinationsData) {
    destinations[dest.slug] = await prisma.destination.upsert({
      where: { slug: dest.slug },
      update: dest,
      create: dest,
    });
  }

  // 5. Twelve (12) Realistic Bilingual Egypt Tours
  const toursData = [
    {
      slug: 'giza-pyramids-sphinx-grand-egyptian-museum-private-day',
      titleEn: 'Giza Pyramids, Sphinx & Grand Egyptian Museum Private Day',
      titleAr: 'يوم خاص: أهرامات الجيزة وأبو الهول والمتحف المصري الكبير',
      destinationSlug: 'cairo-giza',
      categorySlug: 'private-tours',
      shortDescEn:
        'Explore the Great Pyramids, the Sphinx, and the Grand Egyptian Museum with a dedicated Egyptologist and private chauffeured vehicle.',
      shortDescAr:
        'استكشف أهرامات الجيزة وأبو الهول والمتحف المصري الكبير برفقة مرشد مصريات متخصص وسيارة خاصة.',
      fullDescEn:
        'Step into five millennia of living history on this thoughtfully paced private tour crafted by Sawahel Masr. Begin at the Giza Plateau as morning light illuminates Khufu, Khafre, and Menkaure, pause at the panoramic viewpoint, and stand before the Great Sphinx. After a curated Egyptian lunch, continue to the monumental Grand Egyptian Museum overlooking the pyramids.',
      fullDescAr:
        'عش خمسة آلاف عام من التاريخ في جولة خاصة متأنية من تصميم سواحل مصر. تبدأ الرحلة من هضبة الجيزة ومشاهدة الأهرامات الثلاثة وتمثال أبو الهول، ثم استراحة غداء مصري فاخر، قبل الانتقال إلى المتحف المصري الكبير المطل على الأهرامات.',
      featuredImage: IMG.pyramids,
      gallery: [IMG.pyramids2, IMG.museum, IMG.cairo],
      durationDays: 1,
      durationLabelEn: '1 Day (8–9 Hours)',
      durationLabelAr: 'يوم واحد (٨–٩ ساعات)',
      price: 165,
      salePrice: 139,
      maxGuests: 8,
      isFeatured: true,
      includedEn: [
        'Private air-conditioned vehicle with professional driver',
        'Licensed English/Arabic-speaking Egyptologist guide',
        'Hotel pickup and drop-off within Cairo or Giza',
        'Bottled water throughout the journey',
      ],
      includedAr: [
        'سيارة خاصة مكيفة مع سائق محترف',
        'مرشد سياحي متخصص في الآثار المصرية',
        'التوصيل من وإلى الفندق داخل القاهرة أو الجيزة',
        'مياه معدنية طوال اليوم',
      ],
      excludedEn: ['Entrance tickets (available to add upon confirmation)', 'Personal expenses & gratuities', 'Optional camel ride or pyramid interior access'],
      excludedAr: ['تذاكر الدخول (يمكن إضافتها عند التأكيد)', 'المصاريف الشخصية والإكراميات', 'ركوب الجمل أو دخول الهرم من الداخل (اختياري)'],
      meetingPointEn: 'Your hotel lobby in Cairo or Giza',
      meetingPointAr: 'بهو الفندق الخاص بك في القاهرة أو الجيزة',
      itinerary: [
        { dayNumber: 1, titleEn: 'Pyramids, Sphinx & GEM', titleAr: 'الأهرامات وأبو الهول والمتحف المصري الكبير', descriptionEn: 'Morning pickup, guided exploration of the Giza Plateau & Great Sphinx, lunch break, and afternoon visit to the Grand Egyptian Museum.', descriptionAr: 'الاستقبال صباحاً وزيارة هضبة الجيزة وأبو الهول، تليها استراحة غداء ثم زيارة المتحف المصري الكبير والعودة للفندق.', mealsEn: 'Optional Lunch', mealsAr: 'غداء اختياري' },
      ],
    },
    {
      slug: 'grand-egyptian-museum-old-cairo-cultural-walk',
      titleEn: 'Grand Egyptian Museum & Historic Cairo Cultural Journey',
      titleAr: 'رحلة ثقافية: المتحف المصري الكبير والقاهرة التاريخية',
      destinationSlug: 'cairo-giza',
      categorySlug: 'cultural-experiences',
      shortDescEn:
        'Unite Egypt’s flagship contemporary museum with the timeless alleys of Khan El-Khalili, Al-Muizz Street, and the Citadel.',
      shortDescAr:
        'اجمع بين روعة المتحف المصري الكبير وعبق القاهرة التاريخية في شارع المعز وخان الخليلي والقلعة.',
      fullDescEn:
        'Designed for travelers who love art, architecture, and storytelling. Begin inside the Grand Egyptian Museum galleries before crossing Cairo toward Saladin Citadel and the atmospheric lanes of Al-Muizz Street, ending with mint tea in historic Khan El-Khalili.',
      fullDescAr:
        'رحلة مصممة لعشاق الفن والعمارة والتاريخ. نبدأ بالمتحف المصري الكبير ثم نتوجه إلى قلعة صلاح الدين وشارع المعز لدين الله الفاطمي ونختتم بجلسة شاي بالنعناع في خان الخليلي.',
      featuredImage: IMG.cairo,
      gallery: [IMG.museum, IMG.pyramids],
      durationDays: 1,
      durationLabelEn: '1 Day (8 Hours)',
      durationLabelAr: 'يوم واحد (٨ ساعات)',
      price: 125,
      salePrice: null,
      maxGuests: 10,
      isFeatured: false,
      includedEn: ['Private transport', 'Egyptologist & cultural specialist', 'Hotel transfers', 'Refreshments'],
      includedAr: ['مواصلات خاصة', 'مرشد ثقافي وأثري متخصص', 'توصيل من وإلى الفندق', 'مشروبات منعشة'],
      excludedEn: ['Museum & Citadel entry fees', 'Meals & personal shopping'],
      excludedAr: ['رسوم دخول المتحف والقلعة', 'الوجبات والمشتريات الشخصية'],
      meetingPointEn: 'Cairo or Giza hotel pickup',
      meetingPointAr: 'الاستقبال من الفندق بالقاهرة أو الجيزة',
      itinerary: [
        { dayNumber: 1, titleEn: 'Museum Galleries to Old Cairo', titleAr: 'من قاعات المتحف إلى القاهرة القديمة', descriptionEn: 'Morning museum tour followed by Citadel viewpoint, Al-Muizz heritage walk, and Khan El-Khalili bazaar.', descriptionAr: 'جولة صباحية بالمتحف يليها منظر القلعة البانورامي وجولة شارع المعز وخان الخليلي.', mealsEn: 'Tea Break', mealsAr: 'استراحة شاي' },
      ],
    },
    {
      slug: 'luxor-west-east-bank-signature-day',
      titleEn: 'Luxor Highlights: Karnak, Luxor Temple & Valley of the Kings',
      titleAr: 'روائع الأقصر: معبد الكرنك ومعبد الأقصر ووادي الملوك',
      destinationSlug: 'luxor',
      categorySlug: 'historical-tours',
      shortDescEn:
        'Cross both banks of ancient Thebes in one seamless day covering Karnak, Hatshepsut Temple, Colossi of Memnon, and royal tombs.',
      shortDescAr:
        'اكتشف ضفتي طيبة القديمة في يوم متكامل يشمل الكرنك ومعبد حتشبسوت وتمثالي ممنون ومقابر وادي الملوك.',
      fullDescEn:
        'Experience Luxor’s monumental heart with unhurried guidance. Start on the West Bank walking into the painted royal chambers of the Valley of the Kings and the terraced beauty of Hatshepsut Temple. After a Nile-side lunch, explore the colossal hypostyle hall of Karnak and the golden evening columns of Luxor Temple.',
      fullDescAr:
        'استمتع بأعظم آثار الأقصر برفقة مرشد خبير. نبدأ بالبر الغربي في وادي الملوك ومعبد حتشبسوت، ثم غداء مطل على النيل قبل استكشاف صالة الأعمدة الكبرى بمعبد الكرنك ومعبد الأقصر.',
      featuredImage: IMG.luxor,
      gallery: [IMG.karnak, IMG.balloon, IMG.nile],
      durationDays: 1,
      durationLabelEn: '1 Day (8 Hours)',
      durationLabelAr: 'يوم واحد (٨ ساعات)',
      price: 155,
      salePrice: 129,
      maxGuests: 10,
      isFeatured: true,
      includedEn: ['Private AC vehicle', 'Expert Egyptologist guide', 'Hotel or Nile cruise pickup', 'Bottled water'],
      includedAr: ['سيارة مكيفة خاصة', 'مرشد مصريات خبير', 'الاستقبال من الفندق أو الباخرة النيلية', 'مياه معدنية'],
      excludedEn: ['Site tickets & special tomb passes', 'Lunch & gratuities'],
      excludedAr: ['تذاكر المواقع الأثرية والمقابر الإضافية', 'الغداء والإكراميات'],
      meetingPointEn: 'Luxor hotel, airport, or cruise dock',
      meetingPointAr: 'فندق الأقصر أو المطار أو مرسى الباخرة',
      itinerary: [
        { dayNumber: 1, titleEn: 'Ancient Thebes East & West', titleAr: 'البر الشرقي والغربي للأقصر', descriptionEn: 'West Bank royal tombs & Hatshepsut Temple, Nile lunch break, East Bank Karnak & Luxor Temples.', descriptionAr: 'مقابر البر الغربي ومعبد حتشبسوت ثم استراحة غداء وبعدها معبدا الكرنك والأقصر.', mealsEn: 'Optional Lunch', mealsAr: 'غداء اختياري' },
      ],
    },
    {
      slug: 'luxor-sunrise-balloon-and-karnak-escape',
      titleEn: 'Luxor Sunrise Hot Air Balloon & Karnak Private Escape',
      titleAr: 'رحلة منطاد الفجر في الأقصر وجولة معبد الكرنك الخاصة',
      destinationSlug: 'luxor',
      categorySlug: 'adventure-tours',
      shortDescEn:
        'Drift quietly above the Nile Valley and West Bank temples at dawn, followed by an exclusive morning visit to Karnak.',
      shortDescAr:
        'حلّق فوق وادي النيل ومعابد البر الغربي عند الشروق، ثم استمتع بجولة صباحية خاصة في معبد الكرنك.',
      fullDescEn:
        'Watch the sunrise paint the Theban hills gold from above before landing for a relaxed Egyptian breakfast and continuing to Karnak Temple before the midday crowds arrive.',
      fullDescAr:
        'شاهد شروق الشمس يلوّن جبال طيبة بالذهب من الأعلى، تليها وجبة إفطار مصرية هادئة وزيارة خاصة لمعبد الكرنك.',
      featuredImage: IMG.balloon,
      gallery: [IMG.karnak, IMG.luxor],
      durationDays: 1,
      durationLabelEn: 'Half Day (5–6 Hours)',
      durationLabelAr: 'نصف يوم (٥–٦ ساعات)',
      price: 185,
      salePrice: null,
      maxGuests: 12,
      isFeatured: false,
      includedEn: ['Pre-dawn hotel transfers', 'Shared sunrise balloon flight', 'Private Egyptologist at Karnak', 'Light breakfast refreshments'],
      includedAr: ['انتقالات الفجر من الفندق', 'رحلة منطاد جماعية عند الشروق', 'مرشد خاص في معبد الكرنك', 'إفطار خفيف ومشروبات'],
      excludedEn: ['Karnak entrance ticket', 'Gratuities'],
      excludedAr: ['تذكرة دخول الكرنك', 'الإكراميات'],
      meetingPointEn: 'Luxor East or West Bank hotels',
      meetingPointAr: 'فنادق البر الشرقي أو الغربي بالأقصر',
      itinerary: [
        { dayNumber: 1, titleEn: 'Dawn Flight & Temple Morning', titleAr: 'تحليق الفجر وصباح المعابد', descriptionEn: 'Early river crossing, 45–60 min balloon flight (weather permitting), breakfast, and Karnak visit.', descriptionAr: 'عبور النيل صباحاً ورحلة منطاد لمدة ٤٥–٦٠ دقيقة (حسب الأحوال الجوية) ثم إفطار وزيارة الكرنك.', mealsEn: 'Light Breakfast', mealsAr: 'إفطار خفيف' },
      ],
    },
    {
      slug: 'classic-nile-cruise-luxor-to-aswan-4-nights',
      titleEn: 'Signature Nile Cruise: Luxor to Aswan (5 Days / 4 Nights)',
      titleAr: 'رحلة نيلية فاخرة: من الأقصر إلى أسوان (٥ أيام / ٤ ليالي)',
      destinationSlug: 'nile-valley',
      categorySlug: 'nile-cruises',
      shortDescEn:
        'Sail gracefully between Luxor, Edfu, Kom Ombo, and Aswan with full-board dining and private guided temple excursions.',
      shortDescAr:
        'أبحر بأناقة بين الأقصر وإدفو وكوم أمبو وأسوان مع إقامة كاملة وجولات أثرية بصحبة مرشد متخصص.',
      fullDescEn:
        'Our signature five-day voyage pairs serene Nile deck views with Egypt’s grandest river temples. Visit Karnak, Valley of the Kings, Horus Temple in Edfu, the twin sanctuary of Kom Ombo, and Aswan’s enchanting Philae Temple while enjoying full-board comfort.',
      fullDescAr:
        'رحلتنا النيلية المميزة تجمع بين الهدوء الساحر على سطح المركب وأعظم معابد مصر النيلية: الكرنك، وادي الملوك، إدفو، كوم أمبو، ومعبد فيلة في أسوان.',
      featuredImage: IMG.nile,
      gallery: [IMG.karnak, IMG.aswan, IMG.luxor],
      durationDays: 5,
      durationLabelEn: '5 Days / 4 Nights',
      durationLabelAr: '٥ أيام / ٤ ليالي',
      price: 890,
      salePrice: 760,
      maxGuests: 16,
      isFeatured: true,
      includedEn: [
        '4 nights aboard a 5-star Nile cruise (full-board basis)',
        'Guided excursions in Luxor, Edfu, Kom Ombo & Aswan',
        'Private transfers from Luxor airport/hotel and to Aswan airport/hotel',
        'Dedicated Sawahel Masr local assistance',
      ],
      includedAr: [
        'إقامة ٤ ليالي على مركب نيلي ٥ نجوم (إقامة كاملة)',
        'جولات إرشادية في الأقصر وإدفو وكوم أمبو وأسوان',
        'انتقالات خاصة من وإلى المطار أو الفندق',
        'متابعة ودعم محلي متواصل من فريق سواحل مصر',
      ],
      excludedEn: ['Domestic flights to/from Luxor & Aswan', 'Optional Abu Simbel excursion', 'Temple entry tickets & beverages'],
      excludedAr: ['الطيران الداخلي من وإلى الأقصر وأسوان', 'رحلة أبو سمبل الاختيارية', 'تذاكر المعابد والمشروبات'],
      meetingPointEn: 'Luxor Airport, train station, or hotel',
      meetingPointAr: 'مطار الأقصر أو محطة القطار أو الفندق',
      itinerary: [
        { dayNumber: 1, titleEn: 'Embarkation & East Bank', titleAr: 'الصعود للمركب والبر الشرقي', descriptionEn: 'Board your Nile cruiser in Luxor, lunch on board, and afternoon visit to Karnak and Luxor Temples.', descriptionAr: 'الصعود إلى المركب النيلي في الأقصر وتناول الغداء ثم زيارة معبدي الكرنك والأقصر.', mealsEn: 'Lunch & Dinner', mealsAr: 'غداء وعشاء' },
        { dayNumber: 2, titleEn: 'West Bank & Sail to Edfu', titleAr: 'البر الغربي والإبحار إلى إدفو', descriptionEn: 'Explore Valley of the Kings, Hatshepsut Temple & Colossi of Memnon before sailing via Esna Lock.', descriptionAr: 'زيارة وادي الملوك ومعبد حتشبسوت وتمثالي ممنون ثم الإبحار نحو إدفو.', mealsEn: 'All Meals', mealsAr: 'إفطار وغداء وعشاء' },
        { dayNumber: 3, titleEn: 'Edfu & Kom Ombo Temples', titleAr: 'معبد إدفو وكوم أمبو', descriptionEn: 'Morning visit to the Temple of Horus in Edfu, leisurely sail south, and sunset tour at Kom Ombo.', descriptionAr: 'زيارة معبد حورس في إدفو صباحاً والإبحار جنوباً وزيارة معبد كوم أمبو عند الغروب.', mealsEn: 'All Meals', mealsAr: 'إفطار وغداء وعشاء' },
        { dayNumber: 4, titleEn: 'Aswan, High Dam & Philae', titleAr: 'أسوان والسد العالي ومعبد فيلة', descriptionEn: 'Discover the High Dam, Unfinished Obelisk, and boat ride to Philae Temple on Agilkia Island.', descriptionAr: 'استكشاف السد العالي والمسلة الناقصة وركوب قارب إلى معبد فيلة الساحر.', mealsEn: 'All Meals', mealsAr: 'إفطار وغداء وعشاء' },
        { dayNumber: 5, titleEn: 'Disembarkation', titleAr: 'المغادرة', descriptionEn: 'Final breakfast on board and private transfer to Aswan Airport or hotel.', descriptionAr: 'إفطار الوداع على المركب والتوصيل الخاص إلى مطار أسوان أو الفندق.', mealsEn: 'Breakfast', mealsAr: 'إفطار' },
      ],
    },
    {
      slug: 'abu-simbel-private-sunrise-expedition',
      titleEn: 'Abu Simbel Private Day Trip from Aswan',
      titleAr: 'رحلة خاصة إلى معبدي أبو سمبل من أسوان',
      destinationSlug: 'aswan',
      categorySlug: 'historical-tours',
      shortDescEn:
        'Journey across the serene Nubian desert to stand before Ramesses II’s colossal cliffside temples overlooking Lake Nasser.',
      shortDescAr:
        'انطلق عبر صحراء النوبة الهادئة لتقف أمام معبدي رمسيس الثاني المهيبين المطلين على بحيرة ناصر.',
      fullDescEn:
        'Depart Aswan in a comfortable private vehicle to reach Abu Simbel while the desert air is cool and tranquil. Your Egyptologist brings to life the remarkable story of Ramesses II, Queen Nefertari, and the UNESCO relocation.',
      fullDescAr:
        'تنطلق الرحلة من أسوان في سيارة خاصة مريحة للوصول إلى أبو سمبل في أجواء هادئة، حيث يروي لك مرشد المصريات قصة رمسيس الثاني والملكة نفرتاري وعملية الإنقاذ التاريخية للمعبدين.',
      featuredImage: IMG.abusimbel,
      gallery: [IMG.aswan, IMG.nile],
      durationDays: 1,
      durationLabelEn: '1 Day (8–9 Hours)',
      durationLabelAr: 'يوم واحد (٨–٩ ساعات)',
      price: 170,
      salePrice: 145,
      maxGuests: 8,
      isFeatured: true,
      includedEn: ['Private round-trip vehicle from Aswan', 'Licensed Egyptologist guide', 'Hotel/cruise pickup & drop-off', 'Bottled water'],
      includedAr: ['سيارة خاصة ذهاباً وإياباً من أسوان', 'مرشد مصريات مرخص', 'توصيل من وإلى الفندق أو المركب', 'مياه معدنية'],
      excludedEn: ['Abu Simbel entry tickets', 'Meals & gratuities'],
      excludedAr: ['تذاكر دخول أبو سمبل', 'الوجبات والإكراميات'],
      meetingPointEn: 'Your hotel or Nile cruise in Aswan',
      meetingPointAr: 'فندقك أو المركب النيلي في أسوان',
      itinerary: [
        { dayNumber: 1, titleEn: 'Lake Nasser & Twin Temples', titleAr: 'بحيرة ناصر والمعبدان', descriptionEn: 'Early morning drive south, guided tour of both Abu Simbel temples, and comfortable return to Aswan by early afternoon.', descriptionAr: 'تحرك صباحي مبكر، جولة إرشادية في معبدي أبو سمبل، ثم العودة المريحة إلى أسوان.', mealsEn: 'Self-arranged', mealsAr: 'غير مشمولة' },
      ],
    },
    {
      slug: 'aswan-felucca-sail-and-nubian-village-experience',
      titleEn: 'Aswan Felucca Sail, Philae Temple & Nubian Village',
      titleAr: 'إبحار بالفلوكة ومعبد فيلة والقرية النوبية في أسوان',
      destinationSlug: 'aswan',
      categorySlug: 'cultural-experiences',
      shortDescEn:
        'Glide past golden granite islands by traditional felucca, explore Philae Temple, and share mint tea in a colorful Nubian home.',
      shortDescAr:
        'أبحر بالفلوكة التقليدية بين جزر الجرانيت الذهبية وزر معبد فيلة واستمتع بالشاي في بيت نوبي أصيل.',
      fullDescEn:
        'Capture the soulful rhythm of southern Egypt in a single relaxed day combining ancient island sanctuaries, timeless wooden sailboats, and warm Nubian hospitality.',
      fullDescAr:
        'استمتع بإيقاع جنوب مصر الساحر في يوم هادئ يجمع بين قدسية معبد فيلة وسحر الفلوكة وكرم الضيافة النوبية.',
      featuredImage: IMG.aswan,
      gallery: [IMG.nile, IMG.abusimbel],
      durationDays: 1,
      durationLabelEn: '1 Day (6–7 Hours)',
      durationLabelAr: 'يوم واحد (٦–٧ ساعات)',
      price: 115,
      salePrice: null,
      maxGuests: 10,
      isFeatured: false,
      includedEn: ['Private guide & transfers', 'Traditional felucca & motorboat transfers', 'Nubian hospitality tea break'],
      includedAr: ['مرشد وانتقالات خاصة', 'رحلة فلوكة تقليدية وقارب نهري', 'ضيافة شاي في بيت نوبي'],
      excludedEn: ['Philae Temple ticket', 'Optional lunch'],
      excludedAr: ['تذكرة معبد فيلة', 'الغداء الاختياري'],
      meetingPointEn: 'Aswan hotel or cruise dock',
      meetingPointAr: 'فندق أسوان أو مرسى المركب',
      itinerary: [
        { dayNumber: 1, titleEn: 'Philae, River Islands & Nubia', titleAr: 'فيلة والجزر النيلية والنوبة', descriptionEn: 'Morning Philae visit, relaxing afternoon felucca sail, and sunset tea in the Nubian village.', descriptionAr: 'زيارة معبد فيلة صباحاً ثم إبحار بالفلوكة وجلسة شاي عند الغروب في القرية النوبية.', mealsEn: 'Tea Break', mealsAr: 'استراحة شاي' },
      ],
    },
    {
      slug: 'alexandria-mediterranean-heritage-day-from-cairo',
      titleEn: 'Alexandria Mediterranean Heritage Day Trip from Cairo',
      titleAr: 'رحلة الإسكندرية التراثية على المتوسط من القاهرة',
      destinationSlug: 'alexandria',
      categorySlug: 'day-trips',
      shortDescEn:
        'Trade Cairo’s desert skyline for sea breezes, Qaitbay Citadel, the Bibliotheca Alexandrina, and fresh coastal seafood.',
      shortDescAr:
        'بدّل أجواء القاهرة بنسيم البحر في الإسكندرية مع قلعة قايتباي ومكتبة الإسكندرية ومأكولات بحرية طازجة.',
      fullDescEn:
        'Travel north in private comfort along the desert highway to Egypt’s storied Mediterranean capital. Discover the Catacombs of Kom el-Shoqafa, Qaitbay Citadel standing where the ancient Lighthouse once rose, and the sweeping modern Bibliotheca Alexandrina.',
      fullDescAr:
        'رحلة خاصة مريحة إلى عروس البحر المتوسط لزيارة مقابر كوم الشقافة وقلعة قايتباي ومكتبة الإسكندرية الحديثة والاستمتاع بنسيم البحر.',
      featuredImage: IMG.alexandria,
      gallery: [IMG.beach, IMG.cairo],
      durationDays: 1,
      durationLabelEn: '1 Day (10–11 Hours)',
      durationLabelAr: 'يوم واحد (١٠–١١ ساعة)',
      price: 145,
      salePrice: 120,
      maxGuests: 8,
      isFeatured: true,
      includedEn: ['Private round-trip transport from Cairo', 'Dedicated Egyptologist guide', 'Bottled water & coastal stop'],
      includedAr: ['مواصلات خاصة ذهاباً وإياباً من القاهرة', 'مرشد أثري متخصص', 'مياه معدنية وجولة كورنيش'],
      excludedEn: ['Site admission tickets', 'Seafood lunch & personal expenses'],
      excludedAr: ['تذاكر دخول المزارات', 'غداء المأكولات البحرية والمصاريف الشخصية'],
      meetingPointEn: 'Cairo or Giza hotel pickup',
      meetingPointAr: 'الاستقبال من الفندق بالقاهرة أو الجيزة',
      itinerary: [
        { dayNumber: 1, titleEn: 'Coastal Landmarks of Alexandria', titleAr: 'معالم الإسكندرية الساحلية', descriptionEn: 'Catacombs, Pompey’s Pillar viewpoint, Qaitbay Citadel, seaside lunch, Bibliotheca Alexandrina, and return to Cairo.', descriptionAr: 'مقابر كوم الشقافة وقلعة قايتباي وغداء بحري ومكتبة الإسكندرية ثم العودة إلى القاهرة.', mealsEn: 'Optional Seafood Lunch', mealsAr: 'غداء بحري اختياري' },
      ],
    },
    {
      slug: 'siwa-oasis-salt-lakes-desert-retreat-3-days',
      titleEn: 'Siwa Oasis Salt Lakes & Desert Safari (3 Days / 2 Nights)',
      titleAr: 'واحة سيوة وبحيرات الملح وسفاري الصحراء (٣ أيام / ليلتان)',
      destinationSlug: 'siwa-oasis',
      categorySlug: 'desert-safaris',
      shortDescEn:
        'Unplug in Egypt’s tranquil Western Desert oasis with emerald salt pools, Shali Fortress, 4x4 dunes, and starlit dining.',
      shortDescAr:
        'استرخِ في واحة سيوة الساحرة مع بحيرات الملح الفيروزية وقلعة شالي وسفاري الدفع الرباعي وعشاء تحت النجوم.',
      fullDescEn:
        'A rejuvenating three-day escape to Siwa Oasis. Float effortlessly in crystal salt lakes, explore the Oracle Temple and mud-brick ruins of Shali Fortress, ride 4x4 vehicles across the Great Sand Sea, and watch sunset melt into golden horizons.',
      fullDescAr:
        'رحلة تجدد روحك لمدة ثلاثة أيام في واحة سيوة: الطفو في بحيرات الملح، زيارة معبد الوحي وقلعة شالي، ومغامرة الدفع الرباعي في بحر الرمال الأعظم.',
      featuredImage: IMG.siwa,
      gallery: [IMG.desert],
      durationDays: 3,
      durationLabelEn: '3 Days / 2 Nights',
      durationLabelAr: '٣ أيام / ليلتان',
      price: 490,
      salePrice: 435,
      maxGuests: 10,
      isFeatured: true,
      includedEn: [
        '2 nights eco-lodge accommodation in Siwa',
        'Private Cairo–Siwa transfers (4x4 desert excursions included)',
        'Daily breakfast & one Bedouin desert dinner',
        'Local Siwan guide',
      ],
      includedAr: [
        'إقامة ليلتين في نزل بيئي مميز بسيوة',
        'انتقالات خاصة من القاهرة إلى سيوة وسفاري دفع رباعي',
        'إفطار يومي وعشاء بدوي في الصحراء',
        'مرشد محلي من أبناء الواحة',
      ],
      excludedEn: ['Lunches & extra beverages', 'Personal expenses & gratuities'],
      excludedAr: ['وجبات الغداء والمشروبات الإضافية', 'المصاريف الشخصية والإكراميات'],
      meetingPointEn: 'Cairo hotel pickup (customizable)',
      meetingPointAr: 'الاستقبال من الفندق بالقاهرة',
      itinerary: [
        { dayNumber: 1, titleEn: 'Journey to Siwa & Shali Sunset', titleAr: 'الوصول إلى سيوة وغروب شالي', descriptionEn: 'Scenic drive west, eco-lodge check-in, and golden hour views above Shali Fortress.', descriptionAr: 'رحلة برية مريحة إلى الواحة، التسكين بالنزل البيئي، ومشاهدة الغروب من قلعة شالي.', mealsEn: 'Dinner', mealsAr: 'عشاء' },
        { dayNumber: 2, titleEn: 'Salt Lakes & Great Sand Sea', titleAr: 'بحيرات الملح وبحر الرمال الأعظم', descriptionEn: 'Morning float in turquoise salt pools, Cleopatra’s Spring, 4x4 dune bashing, and starlit desert camp dinner.', descriptionAr: 'الاستمتاع ببحيرات الملح وعين كليوباترا ومغامرة الكثبان الرملية وعشاء تحت النجوم.', mealsEn: 'Breakfast & Dinner', mealsAr: 'إفطار وعشاء' },
        { dayNumber: 3, titleEn: 'Oracle Temple & Return', titleAr: 'معبد الوحي والعودة', descriptionEn: 'Visit the Temple of the Oracle and date markets before the return journey to Cairo.', descriptionAr: 'زيارة معبد الوحي وأسواق التمور والزيتون ثم العودة إلى القاهرة.', mealsEn: 'Breakfast', mealsAr: 'إفطار' },
      ],
    },
    {
      slug: 'hurghada-giftun-island-coral-reef-snorkeling',
      titleEn: 'Red Sea Escape: Giftun Island & Coral Reef Snorkeling',
      titleAr: 'رحلة البحر الأحمر: جزيرة الجفتون والشعاب المرجانية',
      destinationSlug: 'red-sea-hurghada',
      categorySlug: 'adventure-tours',
      shortDescEn:
        'Spend a radiant day sailing across turquoise Red Sea waters to coral gardens and the white-sand beaches of Giftun Island.',
      shortDescAr:
        'اقضِ يوماً مشرقاً بالإبحار في مياه البحر الأحمر الفيروزية والسنوركلينج عند الشعاب المرجانية وشاطئ جزيرة الجفتون.',
      fullDescEn:
        'A breezy coastal escape tailored for lovers of clear water and marine life. Enjoy two guided snorkeling stops at thriving Red Sea reefs, a freshly prepared onboard lunch, and unhurried beach time on Giftun Island’s powdery shoreline.',
      fullDescAr:
        'يوم ساحلي منعش لعشاق المياه الصافية والحياة البحرية. يتضمن وقفتين للسنوركلينج عند أجمل الشعاب المرجانية، غداء طازج على المركب، ووقت استرخاء على رمال جزيرة الجفتون البيضاء.',
      featuredImage: IMG.redsea,
      gallery: [IMG.beach],
      durationDays: 1,
      durationLabelEn: '1 Day (7 Hours)',
      durationLabelAr: 'يوم واحد (٧ ساعات)',
      price: 85,
      salePrice: 69,
      maxGuests: 18,
      isFeatured: false,
      includedEn: ['Round-trip Hurghada hotel transfers', 'Boat cruise with lunch & soft drinks', 'Snorkeling gear (mask, snorkel, fins)', 'Experienced marine guide'],
      includedAr: ['انتقالات من وإلى الفندق بالغردقة', 'رحلة بحرية شاملة الغداء والمشروبات', 'معدات السنوركلينج', 'مرشد بحري متخصص'],
      excludedEn: ['Marine park conservation fee', 'Underwater photos & towels'],
      excludedAr: ['رسوم المحمية البحرية', 'التصوير تحت الماء والمناشف'],
      meetingPointEn: 'Hurghada marina or hotel pickup',
      meetingPointAr: 'مارينا الغردقة أو الفندق',
      itinerary: [
        { dayNumber: 1, titleEn: 'Reefs & Giftun Shoreline', titleAr: 'الشعاب المرجانية وشاطئ الجفتون', descriptionEn: 'Morning departure, two reef snorkeling stops, onboard lunch, Giftun beach break, and afternoon marina return.', descriptionAr: 'الإبحار صباحاً مع وقفتين للسنوركلينج وغداء على المركب واستراحة على جزيرة الجفتون ثم العودة.', mealsEn: 'Lunch & Drinks', mealsAr: 'غداء ومشروبات' },
      ],
    },
    {
      slug: 'hurghada-red-sea-desert-sunset-safari',
      titleEn: 'Red Sea Coastal Desert Sunset Safari & Stargazing',
      titleAr: 'سفاري غروب الصحراء الشرقية وتأمل النجوم بالغردقة',
      destinationSlug: 'red-sea-hurghada',
      categorySlug: 'desert-safaris',
      shortDescEn:
        'Venture inland from Hurghada’s coast for a 4x4 mountain desert crossing, Bedouin tea, sunset dunes, and stargazing dinner.',
      shortDescAr:
        'انطلق من ساحل الغردقة إلى قلب جبال الصحراء الشرقية لرحلة دفع رباعي وشاي بدوي وعشاء تحت النجوم.',
      fullDescEn:
        'Balance your Red Sea beach stay with an atmospheric evening among the sculpted mountain valleys behind Hurghada. Meet local Bedouin hosts, watch the sky turn amber, and dine under crystal-clear desert stars.',
      fullDescAr:
        'أضف لمسة مغامرة لإجازتك البحرية في الغردقة بزيارة وديان الجبال الساحرة خلف الساحل مع ضيافة بدوية أصيلة ومشاهدة النجوم.',
      featuredImage: IMG.desert,
      gallery: [IMG.redsea, IMG.siwa],
      durationDays: 1,
      durationLabelEn: 'Half Day (5–6 Hours)',
      durationLabelAr: 'نصف يوم (٥–٦ ساعات)',
      price: 75,
      salePrice: null,
      maxGuests: 14,
      isFeatured: false,
      includedEn: ['4x4 jeep transfers from Hurghada hotels', 'Bedouin village visit & tea', 'BBQ dinner under the stars', 'English/Arabic guide'],
      includedAr: ['انتقالات جيب دفع رباعي من فنادق الغردقة', 'زيارة قرية بدوية وشاي', 'عشاء مشويات تحت النجوم', 'مرشد سياحي'],
      excludedEn: ['Desert scarf & sunglasses', 'Personal expenses'],
      excludedAr: ['الوشاح والنظارات الشمسية', 'المصاريف الشخصية'],
      meetingPointEn: 'Hurghada resort pickup',
      meetingPointAr: 'الاستقبال من منتجعات الغردقة',
      itinerary: [
        { dayNumber: 1, titleEn: 'Mountains, Sunset & Stars', titleAr: 'الجبال والغروب والنجوم', descriptionEn: 'Afternoon departure, off-road crossing, sunset ridge stop, Bedouin dinner, and stargazing.', descriptionAr: 'تحرك بعد الظهر، مسار صحراوي جبلي، وقفة غروب، عشاء بدوي، ومراقبة النجوم.', mealsEn: 'Dinner', mealsAr: 'عشاء' },
      ],
    },
    {
      slug: 'grand-egypt-signature-10-day-private-journey',
      titleEn: 'Grand Egypt Signature Journey: Cairo, Nile & Red Sea (10 Days)',
      titleAr: 'الرحلة الملكية الكبرى: القاهرة والنيل والبحر الأحمر (١٠ أيام)',
      destinationSlug: 'cairo-giza',
      categorySlug: 'private-tours',
      shortDescEn:
        'A seamless ten-day private itinerary uniting the Pyramids, Grand Egyptian Museum, Luxor & Aswan Nile Cruise, and Red Sea relaxation.',
      shortDescAr:
        'برنامج خاص متكامل لمدة ١٠ أيام يجمع بين الأهرامات والمتحف المصري الكبير ورحلة نيلية فاخرة واسترخاء البحر الأحمر.',
      fullDescEn:
        'Created as the ultimate introduction to Egypt by Sawahel Masr. Begin among Cairo’s icons, sail between Luxor and Aswan aboard a curated Nile cruiser, and unwind beside the turquoise Red Sea before returning home refreshed.',
      fullDescAr:
        'التجربة الأرقى لاستكشاف مصر مع سواحل مصر: نبدأ بمعالم القاهرة والجيزة، ثم إبحار نيلي فاخر بين الأقصر وأسوان، ونختتم بالاستجمام على ساحل البحر الأحمر.',
      featuredImage: IMG.pyramids2,
      gallery: [IMG.nile, IMG.redsea, IMG.karnak, IMG.abusimbel],
      durationDays: 10,
      durationLabelEn: '10 Days / 9 Nights',
      durationLabelAr: '١٠ أيام / ٩ ليالي',
      price: 2150,
      salePrice: 1890,
      maxGuests: 10,
      isFeatured: true,
      includedEn: [
        '3 nights boutique Cairo hotel (B&B)',
        '4 nights 5-star Nile cruise (full-board)',
        '2 nights Red Sea coastal resort (half-board)',
        'All private ground transfers & expert Egyptologists',
      ],
      includedAr: [
        '٣ ليالي فندق فاخر بالقاهرة (بالإفطار)',
        '٤ ليالي مركب نيلي ٥ نجوم (إقامة كاملة)',
        'ليلتان منتجع على البحر الأحمر (نصف إقامة)',
        'جميع الانتقالات الخاصة ومرشدي المصريات المتخصصين',
      ],
      excludedEn: ['International & domestic flights', 'Visa & entrance tickets (can be bundled)', 'Travel insurance & gratuities'],
      excludedAr: ['تذاكر الطيران الدولي والداخلي', 'التأشيرة وتذاكر الدخول (يمكن إضافتها)', 'تأمين السفر والإكراميات'],
      meetingPointEn: 'Cairo International Airport meet & greet',
      meetingPointAr: 'الاستقبال في مطار القاهرة الدولي',
      itinerary: [
        { dayNumber: 1, titleEn: 'Arrival in Cairo', titleAr: 'الوصول إلى القاهرة', descriptionEn: 'Warm airport welcome and private transfer to your Zamalek/Giza hotel.', descriptionAr: 'استقبال خاص في المطار وتوصيل إلى الفندق.', mealsEn: 'Self-arranged', mealsAr: 'غير مشمولة' },
        { dayNumber: 2, titleEn: 'Pyramids & Grand Egyptian Museum', titleAr: 'الأهرامات والمتحف المصري الكبير', descriptionEn: 'Full private exploration of Giza Plateau, Sphinx, and GEM.', descriptionAr: 'جولة خاصة متكاملة لهضبة الجيزة وأبو الهول والمتحف المصري الكبير.', mealsEn: 'Breakfast', mealsAr: 'إفطار' },
        { dayNumber: 3, titleEn: 'Historic Cairo', titleAr: 'القاهرة التاريخية', descriptionEn: 'Citadel, Al-Muizz Street, and Khan El-Khalili heritage walk.', descriptionAr: 'القلعة وشارع المعز وخان الخليلي.', mealsEn: 'Breakfast', mealsAr: 'إفطار' },
        { dayNumber: 4, titleEn: 'Fly to Luxor & Board Nile Cruise', titleAr: 'السفر للأقصر والصعود للمركب النيلي', descriptionEn: 'Board cruiser and visit Karnak and Luxor Temples.', descriptionAr: 'الصعود إلى المركب النيلي وزيارة الكرنك ومعبد الأقصر.', mealsEn: 'All Meals', mealsAr: 'إفطار وغداء وعشاء' },
        { dayNumber: 5, titleEn: 'Luxor West Bank & Sail', titleAr: 'البر الغربي للأقصر والإبحار', descriptionEn: 'Valley of the Kings & Hatshepsut Temple, then cruise south.', descriptionAr: 'وادي الملوك ومعبد حتشبسوت ثم الإبحار جنوباً.', mealsEn: 'All Meals', mealsAr: 'إفطار وغداء وعشاء' },
        { dayNumber: 6, titleEn: 'Edfu & Kom Ombo', titleAr: 'إدفو وكوم أمبو', descriptionEn: 'Guided river temple visits with panoramic deck relaxation.', descriptionAr: 'زيارة معبدي إدفو وكوم أمبو والاسترخاء على سطح المركب.', mealsEn: 'All Meals', mealsAr: 'إفطار وغداء وعشاء' },
        { dayNumber: 7, titleEn: 'Aswan & Philae Temple', titleAr: 'أسوان ومعبد فيلة', descriptionEn: 'Philae Temple, High Dam & optional Nubian village sail.', descriptionAr: 'معبد فيلة والسد العالي وجولة اختيارية في القرية النوبية.', mealsEn: 'All Meals', mealsAr: 'إفطار وغداء وعشاء' },
        { dayNumber: 8, titleEn: 'Transfer to the Red Sea', titleAr: 'الانتقال إلى البحر الأحمر', descriptionEn: 'Coastal transfer to Hurghada resort for beach serenity.', descriptionAr: 'الانتقال إلى منتجع البحر الأحمر بالغردقة للاستجمام.', mealsEn: 'Breakfast & Dinner', mealsAr: 'إفطار وعشاء' },
        { dayNumber: 9, titleEn: 'Red Sea Leisure / Reef Day', titleAr: 'يوم البحر الأحمر والشعاب المرجانية', descriptionEn: 'Relax by the sea or enjoy optional snorkeling excursion.', descriptionAr: 'استرخاء على الشاطئ أو رحلة سنوركلينج اختيارية.', mealsEn: 'Breakfast & Dinner', mealsAr: 'إفطار وعشاء' },
        { dayNumber: 10, titleEn: 'Farewell & Departure', titleAr: 'الوداع والمغادرة', descriptionEn: 'Breakfast and private airport transfer.', descriptionAr: 'إفطار الصباح وتوصيل خاص إلى المطار.', mealsEn: 'Breakfast', mealsAr: 'إفطار' },
      ],
    },
  ];

  const createdTours = [];
  for (const t of toursData) {
    const dest = destinations[t.destinationSlug];
    const cat = categories[t.categorySlug];
    const { destinationSlug, categorySlug, gallery, itinerary, ...rest } = t;

    const existing = await prisma.tour.findUnique({ where: { slug: t.slug } });
    if (existing) {
      createdTours.push(existing);
      continue;
    }

    const tour = await prisma.tour.create({
      data: {
        ...rest,
        destinationId: dest.id,
        categoryId: cat.id,
        availableDates: demoDates([7, 14, 21, 28, 35, 42, 56, 70]),
        isDemoAvailability: true,
        status: 'PUBLISHED',
        seoTitleEn: `${t.titleEn} | Sawahel Masr`,
        seoTitleAr: `${t.titleAr} | سواحل مصر`,
        seoDescEn: t.shortDescEn,
        seoDescAr: t.shortDescAr,
        images: {
          create: (gallery || []).map((url, i) => ({
            url,
            altEn: t.titleEn,
            altAr: t.titleAr,
            sortOrder: i,
          })),
        },
        itinerary: {
          create: itinerary || [],
        },
      },
    });
    createdTours.push(tour);
  }
  console.log(`Tours ready: ${createdTours.length}`);

  // 6. Seed Sample Featured Reviews (clearly marked as demo content)
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0 && createdTours.length >= 3) {
    await prisma.review.createMany({
      data: [
        {
          tourId: createdTours[0].id,
          authorName: 'Claire Bennett (Demo)',
          authorCountry: 'United Kingdom — Demo Sample',
          rating: 5,
          commentEn:
            '[Demo Review] Sawahel Masr arranged every detail effortlessly. Visiting the Pyramids and Grand Egyptian Museum with our private Egyptologist felt personal, calm, and unforgettable.',
          commentAr:
            '[تقييم تجريبي] رتب فريق سواحل مصر كل تفصيلة باحترافية عالية. زيارة الأهرامات والمتحف المصري الكبير مع المرشد الخاص كانت تجربة لا تُنسى.',
          status: 'APPROVED',
          isFeatured: true,
        },
        {
          tourId: createdTours[4].id,
          authorName: 'Tariq Al-Mansoor (Demo)',
          authorCountry: 'United Arab Emirates — Demo Sample',
          rating: 5,
          commentEn:
            '[Demo Review] The Luxor to Aswan Nile cruise exceeded every expectation. Warm hospitality, immaculate timing, and deeply knowledgeable guides at every temple.',
          commentAr:
            '[تقييم تجريبي] رحلة النيل من الأقصر إلى أسوان فاقت كل التوقعات. ضيافة راقية ومواعيد دقيقة ومرشدون على أعلى مستوى من المعرفة.',
          status: 'APPROVED',
          isFeatured: true,
        },
        {
          tourId: createdTours[8].id,
          authorName: 'Nadia El-Shazly (Demo)',
          authorCountry: 'Egypt — Demo Sample',
          rating: 5,
          commentEn:
            '[Demo Review] Our Siwa Oasis escape with Sawahel Masr was pure magic—floating in the salt lakes at sunrise and dining under the stars in the Great Sand Sea.',
          commentAr:
            '[تقييم تجريبي] رحلتنا إلى واحة سيوة مع سواحل مصر كانت ساحرة بكل معنى الكلمة، من بحيرات الملح إلى العشاء تحت نجوم الصحراء.',
          status: 'APPROVED',
          isFeatured: true,
        },
      ],
    });
  }

  // 7. Blog Posts (3 bilingual articles)
  const blogData = [
    {
      slug: 'best-time-to-visit-egypt-coasts-and-nile',
      titleEn: 'When to Visit Egypt: Balancing Nile Heritage & Coastal Escapes',
      titleAr: 'أفضل وقت لزيارة مصر: بين تراث النيل وسحر السواحل',
      excerptEn:
        'A seasonal guide from Sawahel Masr specialists on pairing mild winters in Luxor and Aswan with year-round sunshine along the Red Sea.',
      excerptAr:
        'دليل موسمي من خبراء سواحل مصر للجمع بين اعتدال شتاء الأقصر وأسوان وشمس البحر الأحمر الدافئة طوال العام.',
      contentEn:
        'Egypt welcomes travelers in every season, yet timing shapes the experience beautifully.\n\nFrom October through April, Cairo, Luxor, Aswan, and Siwa Oasis offer crisp mornings and golden afternoons ideal for exploring outdoor temples and desert dunes.\n\nMeanwhile, the Red Sea around Hurghada shines nearly all year, making winter sea escapes and autumn diving trips effortless to combine with a Nile cruise.\n\nSawahel Masr designs multi-region itineraries that follow the mildest light across the country.',
      contentAr:
        'ترحب مصر بزوارها في كل الفصول، لكن اختيار التوقيت المثالي يمنحك تجربة أكثر راحة وجمالاً.\n\nمن أكتوبر وحتى أبريل، تنعم القاهرة والأقصر وأسوان وواحة سيوة بأجواء مثالية لاستكشاف المعابد والمغامرات الصحراوية.\n\nأما البحر الأحمر والغردقة فيسطعان بالدفء والشمس طوال العام تقريباً، ما يجعل الدمج بين الرحلة النيلية والإجازة الساحلية خياراً مثالياً مع سواحل مصر.',
      featuredImage: IMG.nile,
      categoryEn: 'Travel Planning',
      categoryAr: 'تخطيط السفر',
      authorName: 'Sawahel Masr Editorial',
      readTimeMin: 4,
      isPublished: true,
      isFeatured: true,
    },
    {
      slug: 'inside-the-grand-egyptian-museum-visitor-guide',
      titleEn: 'Planning Your Visit to the Grand Egyptian Museum',
      titleAr: 'دليلك لزيارة المتحف المصري الكبير بالقرب من الأهرامات',
      excerptEn:
        'How to pair Egypt’s landmark new museum with the Giza Plateau for a calm, unhurried architectural and historical day.',
      excerptAr:
        'كيف تجمع بين زيارة المتحف المصري الكبير وهضبة الأهرامات في يوم هادئ يجمع بين العمارة والتاريخ.',
      contentEn:
        'Rising along the plateau facing the Great Pyramids, the Grand Egyptian Museum redefines how travelers encounter ancient Egypt.\n\nAllow at least three to four hours for the monumental atrium, grand staircase, and main galleries. Pairing an early morning pyramid visit with an afternoon museum stroll gives you softer light, fewer crowds, and richer context.',
      contentAr:
        'يطل المتحف المصري الكبير مباشرة على أهرامات الجيزة ليقدم تجربة متحفية عالمية فريدة.\n\nننصح بتخصيص ٣ إلى ٤ ساعات على الأقل للاستمتاع بالبهو العظيم والدرج الكبير والقاعات الرئيسية، والدمج بين زيارة الأهرامات صباحاً والمتحف بعد الظهر.',
      featuredImage: IMG.museum,
      categoryEn: 'Culture & Heritage',
      categoryAr: 'الثقافة والتراث',
      authorName: 'Sawahel Masr Editorial',
      readTimeMin: 5,
      isPublished: true,
      isFeatured: false,
    },
    {
      slug: 'siwa-oasis-salt-lakes-quiet-escape',
      titleEn: 'Why Siwa Oasis Belongs on Your Next Egypt Itinerary',
      titleAr: 'لماذا تستحق واحة سيوة مكاناً في رحلتك القادمة إلى مصر؟',
      excerptEn:
        'From mirror-like salt pools to earthen eco-lodges and lantern-lit desert dinners, discover Egypt’s most restorative hideaway.',
      excerptAr:
        'من بحيرات الملح الصافية إلى النزل البيئية وعشاء الصحراء المضاء بالفوانيس، اكتشف أهدأ ملاذات مصر.',
      contentEn:
        'Tucked beside the Great Sand Sea, Siwa Oasis offers a serene contrast to Egypt’s bustling river cities. Travelers come for natural mineral springs, buoyant turquoise salt lakes, palm-shaded bicycles rides, and deeply peaceful nights beneath unpolluted desert skies.',
      contentAr:
        'تقع واحة سيوة بالقرب من بحر الرمال الأعظم لتقدم تناقضاً ساحراً مع صخب المدن الكبرى. يقصدها المسافرون للاستمتاع ببحيرات الملح والينابيع الطبيعية والأجواء البيئية الهادئة تحت سماء الصحراء الصافية.',
      featuredImage: IMG.siwa,
      categoryEn: 'Hidden Gems',
      categoryAr: 'وجهات مميزة',
      authorName: 'Sawahel Masr Editorial',
      readTimeMin: 4,
      isPublished: true,
      isFeatured: false,
    },
  ];

  for (const post of blogData) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  // 8. FAQs (6 bilingual items)
  const faqCount = await prisma.fAQ.count();
  if (faqCount === 0) {
    await prisma.fAQ.createMany({
      data: [
        {
          categoryEn: 'Booking',
          categoryAr: 'الحجز',
          questionEn: 'How does the Sawahel Masr booking request process work?',
          questionAr: 'كيف تعمل خطوات طلب الحجز لدى سواحل مصر؟',
          answerEn:
            'Simply submit your preferred tour, travel date, and guest count using our booking form. You immediately receive a unique booking reference. Our team then verifies live availability and confirms final details with you before any payment is arranged.',
          answerAr:
            'ما عليك سوى اختيار الرحلة وتاريخ السفر وعدد المسافرين وإرسال الطلب لتحصل فوراً على رقم مرجعي للحجز. يقوم فريقنا بعد ذلك بمراجعة التوافر والتواصل معك لتأكيد التفاصيل النهائية قبل أي دفع.',
          sortOrder: 1,
        },
        {
          categoryEn: 'Booking',
          categoryAr: 'الحجز',
          questionEn: 'Do I need to create an account to submit a booking request?',
          questionAr: 'هل أحتاج لإنشاء حساب لتقديم طلب حجز؟',
          answerEn:
            'No account is required. You can send a booking request directly as a guest and receive your reference confirmation right away.',
          answerAr:
            'لا يلزم إنشاء حساب. يمكنك تقديم طلب الحجز مباشرة كضيف واستلام رقم المرجع فوراً.',
          sortOrder: 2,
        },
        {
          categoryEn: 'Payments',
          categoryAr: 'الدفع',
          questionEn: 'Am I charged immediately when I submit a tour request?',
          questionAr: 'هل يتم خصم أي مبلغ عند إرسال طلب الحجز؟',
          answerEn:
            'No. Online payment is not charged automatically upon submission. All requests are reviewed by our Sawahel Masr specialists first so we can verify availability and share transparent confirmation terms.',
          answerAr:
            'لا، لا يتم خصم أي مبالغ تلقائياً عند إرسال الطلب. تتم مراجعة الطلب أولاً من قبل فريق سواحل مصر للتأكد من التوافر وتوضيح كافة شروط التأكيد.',
          sortOrder: 3,
        },
        {
          categoryEn: 'Customization',
          categoryAr: 'تخصيص الرحلات',
          questionEn: 'Can Sawahel Masr customize private Egypt itineraries?',
          questionAr: 'هل يمكن لسواحل مصر تصميم برنامج سياحي خاص؟',
          answerEn:
            'Yes. Whether you want to combine Cairo, a Nile cruise, Siwa Oasis, and the Red Sea or travel with family, share your preferences on our Contact page or inside any tour request.',
          answerAr:
            'بالتأكيد. سواء كنت ترغب في الدمج بين القاهرة والرحلة النيلية وسيوة والبحر الأحمر، يمكنك مشاركة تفضيلاتك عبر صفحة تواصل معنا أو في خانة الطلبات الإضافية.',
          sortOrder: 4,
        },
        {
          categoryEn: 'Availability',
          categoryAr: 'التوافر',
          questionEn: 'Are the tour dates shown on the website guaranteed?',
          questionAr: 'هل التواريخ المعروضة على الموقع مؤكدة نهائياً؟',
          answerEn:
            'Displayed sample dates represent configurable demo availability until verified by our reservations desk for your specific group size and season.',
          answerAr:
            'التواريخ المعروضة حالياً هي مواعيد استرشادية قابلة للتعديل إلى أن يتم تأكيدها نهائياً من قبل قسم الحجوزات حسب عدد المسافرين والموسم.',
          sortOrder: 5,
        },
        {
          categoryEn: 'Languages',
          categoryAr: 'اللغات',
          questionEn: 'Do you provide both Arabic and English-speaking guides?',
          questionAr: 'هل توفرون مرشدين يتحدثون العربية والإنجليزية؟',
          answerEn:
            'Yes. Sawahel Masr proudly serves both Arabic- and English-speaking travelers with bilingual communication and licensed local guides.',
          answerAr:
            'نعم، تفخر سواحل مصر بخدمة المسافرين باللغتين العربية والإنجليزية عبر فريق ثنائي اللغة ومرشدين محليين مرخصين.',
          sortOrder: 6,
        },
      ],
    });
  }

  console.log('Seed completed cleanly for Sawahel Masr | سواحل مصر.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
