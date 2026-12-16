-- WaterLeaf Travel Company — starter content (generated from seed.json)
SET NAMES utf8mb4;

INSERT INTO settings (skey, svalue) VALUES
  ('site_name', 'WaterLeaf Travel Company'),
  ('tagline', 'Explore · Travel · Discover'),
  ('hero_eyebrow', 'Kashmir · Ladakh · The Himalayas'),
  ('hero_title', 'Where Every Journey Becomes a Story'),
  ('hero_subtitle', 'Handcrafted holidays across Kashmir and the Himalayas — houseboats on Dal Lake, snow at Gulmarg, meadows of Pahalgam and the high passes of Ladakh.'),
  ('hero_video', '/videos/hero-valley.mp4'),
  ('hero_poster', '/images/dal-houseboat.jpg'),
  ('offer_title', 'Winter Wonderland Offer'),
  ('offer_text', 'Book any Gulmarg snow package before 31 January and get a free Gondola Phase-1 ride plus a complimentary shikara sunset cruise.'),
  ('offer_badge', 'Save up to 20%'),
  ('offer_link', '/packages/view/?slug=gulmarg-winter-snow-adventure'),
  ('about_title', 'Born in the Valley. Built for Travellers.'),
  ('about_text', 'WaterLeaf Travel Company was founded by people who grew up between the chinar trees and the still waters of Dal Lake. We know the shikara wallahs by name, the best hour to reach Betaab Valley, and which houseboat serves the finest kahwa. That local knowledge is what we put into every itinerary.'),
  ('mission', 'To show travellers the real Kashmir — safely, warmly and beautifully — while supporting the local families who make it special.'),
  ('stat_travellers', ''),
  ('stat_years', ''),
  ('stat_rating', ''),
  ('since_year', ''),
  ('phone', '+91 70066 48325'),
  ('whatsapp', '917006648325'),
  ('email', 'fhurra35@gmail.com'),
  ('address', ''),
  ('map_embed', ''),
  ('hours', 'Mon – Sun · 9:00 AM – 8:00 PM'),
  ('instagram', ''),
  ('facebook', ''),
  ('youtube', ''),
  ('seo_home_title', 'WaterLeaf Travel Company | Kashmir & Ladakh Tour Packages'),
  ('seo_home_description', 'Custom Kashmir and Ladakh holiday packages — Srinagar houseboats, Gulmarg snow, Pahalgam, Sonamarg and Leh. Local experts, honest prices, 24/7 support.'),
  ('seo_about_title', 'About WaterLeaf Travel Company | Local Kashmir Travel Experts'),
  ('seo_about_description', 'Meet the Srinagar-based team behind WaterLeaf Travel — local expertise, trusted stays and personalised Kashmir itineraries.'),
  ('seo_packages_title', 'Kashmir Tour Packages | Honeymoon, Family & Adventure | WaterLeaf'),
  ('seo_packages_description', 'Browse Kashmir and Ladakh tour packages with itineraries, inclusions and prices. Enquire instantly on WhatsApp.'),
  ('seo_gallery_title', 'Gallery & Traveller Reviews | WaterLeaf Travel Company'),
  ('seo_gallery_description', 'Photos from Kashmir and Ladakh trips and reviews from travellers who explored with WaterLeaf.'),
  ('seo_contact_title', 'Contact WaterLeaf Travel | Plan Your Kashmir Trip'),
  ('seo_contact_description', 'Call, WhatsApp or send an enquiry to plan your Kashmir or Ladakh holiday with WaterLeaf Travel Company.');

INSERT INTO packages (id, title, slug, destination, category, duration, price, old_price, image, gallery, summary, highlights, inclusions, exclusions, itinerary, is_featured, is_seasonal, status, sort_order) VALUES
  (1, 'Kashmir Paradise Escape', 'kashmir-paradise-escape', 'Srinagar · Gulmarg · Pahalgam · Sonamarg', 'Family', '6 Nights / 7 Days', 24999, 29999, '/images/dal-houseboat.jpg', '["/images/gulmarg-gondola.jpg","/images/pahalgam-valley.jpg","/images/sonamarg-peaks.jpg"]', 'The complete Kashmir circuit — a night on a heritage houseboat, the Gulmarg gondola, Pahalgam''s valleys and the glaciers of Sonamarg.', '["Heritage houseboat stay on Dal Lake","Gulmarg Gondola ride","Betaab & Aru Valley excursion","Thajiwas Glacier at Sonamarg","Mughal Gardens tour"]', '["6 nights accommodation","Daily breakfast & dinner","Private cab for all transfers","1-hour shikara ride","Airport pick-up & drop"]', '["Flights / train tickets","Gondola & pony charges","Personal expenses"]', '[{"day":1,"title":"Arrive in Srinagar","desc":"Pick-up from the airport, check in to a houseboat and enjoy a sunset shikara ride on Dal Lake."},{"day":2,"title":"Srinagar to Gulmarg","desc":"Drive to the meadow of flowers, ride the Gondola and explore the slopes."},{"day":3,"title":"Gulmarg to Pahalgam","desc":"Scenic drive via saffron fields of Pampore and the Avantipora ruins."},{"day":4,"title":"Pahalgam Valleys","desc":"Visit Betaab Valley, Aru Valley and Chandanwari."},{"day":5,"title":"Sonamarg Day Trip","desc":"The meadow of gold — pony ride to Thajiwas Glacier."},{"day":6,"title":"Srinagar Sightseeing","desc":"Nishat, Shalimar and Chashme Shahi gardens plus the old city."},{"day":7,"title":"Departure","desc":"Drop at Srinagar airport with memories for a lifetime."}]', 1, 0, 'published', 1),
  (2, 'Dal Lake Houseboat Romance', 'dal-lake-houseboat-romance', 'Srinagar · Gulmarg', 'Honeymoon', '4 Nights / 5 Days', 18499, 21999, '/images/dal-sunset.jpg', '["/images/dal-shikara.jpg","/images/houseboats.jpg","/images/gulmarg-meadow.jpg"]', 'A honeymoon built around Dal Lake — candle-lit houseboat dinners, flower-decked shikaras and a snowy day in Gulmarg.', '["Luxury houseboat with lake view","Flower-decorated shikara ride","Candle-light dinner","Couple photoshoot in Kashmiri attire","Gulmarg day trip"]', '["4 nights stay (2 houseboat + 2 hotel)","Breakfast & dinner","Honeymoon cake & decor","Private cab","Airport transfers"]', '["Flights","Gondola tickets","Lunch"]', '[{"day":1,"title":"Welcome to Srinagar","desc":"Houseboat check-in, flower-decked shikara ride and candle-light dinner."},{"day":2,"title":"Mughal Gardens","desc":"Shalimar and Nishat Bagh, followed by Kashmiri attire photoshoot."},{"day":3,"title":"Gulmarg","desc":"Full day at Gulmarg with the gondola and snow activities."},{"day":4,"title":"Old City & Shopping","desc":"Pashmina and walnut-wood shopping, evening at leisure."},{"day":5,"title":"Departure","desc":"Airport drop."}]', 1, 0, 'published', 2),
  (3, 'Gulmarg Winter Snow Adventure', 'gulmarg-winter-snow-adventure', 'Gulmarg · Srinagar', 'Adventure', '5 Nights / 6 Days', 27999, 34999, '/images/gulmarg-ski.jpg', '["/images/gulmarg-snow.jpg","/images/gulmarg-cabin.jpg","/images/snow-horses.jpg"]', 'Asia''s favourite ski slopes — skiing lessons, snowboarding, sledging and the highest gondola in the region.', '["3 nights in a Gulmarg ski lodge","Beginner ski lessons","Gondola Phase 1 & 2","Snowmobile ride","Bonfire evening"]', '["5 nights accommodation","All meals in Gulmarg","Ski equipment for 2 days","Certified instructor","4x4 transfers"]', '["Flights","Snowmobile charges","Travel insurance"]', '[{"day":1,"title":"Arrive Srinagar","desc":"Airport pick-up and houseboat stay."},{"day":2,"title":"Up to Gulmarg","desc":"Drive through snow-laden pines to the ski lodge."},{"day":3,"title":"Ski School","desc":"Beginner lessons with certified instructors."},{"day":4,"title":"Gondola to Apharwat","desc":"Ride to 13,000 ft and enjoy the views of Nanga Parbat."},{"day":5,"title":"Back to Srinagar","desc":"Evening shopping in Lal Chowk."},{"day":6,"title":"Departure","desc":"Airport drop."}]', 1, 1, 'published', 3),
  (4, 'Pahalgam Valley Retreat', 'pahalgam-valley-retreat', 'Pahalgam · Betaab · Aru', 'Nature', '3 Nights / 4 Days', 14999, NULL, '/images/pahalgam-valley.jpg', '["/images/pahalgam-river.jpg","/images/pahalgam-sheep.jpg","/images/pahalgam-lake.jpg"]', 'A slow, riverside escape in the Valley of Shepherds with pine forests, the Lidder river and meadow picnics.', '["Riverside cottage stay","Betaab Valley picnic","Aru Valley pony trail","Trout fishing on Lidder","Baisaran meadows"]', '["3 nights stay","Breakfast & dinner","Private cab","Picnic lunch on Day 2"]', '["Pony rides","Union cab charges","Personal expenses"]', '[{"day":1,"title":"Srinagar to Pahalgam","desc":"Drive past saffron fields to a riverside cottage."},{"day":2,"title":"Betaab & Aru","desc":"Picnic at Betaab Valley and pony trail in Aru."},{"day":3,"title":"Baisaran","desc":"The mini-Switzerland of Kashmir."},{"day":4,"title":"Return","desc":"Drop at Srinagar."}]', 1, 0, 'published', 4),
  (5, 'Sonamarg Glacier Trail', 'sonamarg-glacier-trail', 'Sonamarg · Thajiwas', 'Adventure', '2 Nights / 3 Days', 11499, NULL, '/images/sonamarg-peaks.jpg', '["/images/sonamarg-horses.jpg","/images/sonamarg-trail.jpg","/images/sonamarg-forest-river.jpg"]', 'Short, sharp and spectacular — glacier walks, river rafting on the Sindh and camping under the stars.', '["Thajiwas Glacier walk","Sindh river rafting","Alpine camping night","Zojila viewpoint"]', '["1 night hotel + 1 night camp","All meals","Rafting session","Private cab"]', '["Pony charges","Flights"]', '[{"day":1,"title":"Srinagar to Sonamarg","desc":"Drive along the Sindh river, evening rafting."},{"day":2,"title":"Glacier & Camp","desc":"Thajiwas glacier walk and bonfire camp night."},{"day":3,"title":"Return","desc":"Zojila viewpoint and drive back."}]', 0, 0, 'published', 5),
  (6, 'Leh–Ladakh Highlands Expedition', 'leh-ladakh-highlands-expedition', 'Leh · Nubra · Pangong', 'Adventure', '7 Nights / 8 Days', 38999, 44999, '/images/ladakh-pangong.jpg', '["/images/ladakh-bike.jpg","/images/leh-monastery.jpg","/images/ladakh-sangam.jpg"]', 'The roof of the world — Khardung La, the dunes of Nubra, the impossible blues of Pangong and centuries-old monasteries.', '["Khardung La pass","Nubra Valley double-hump camels","Pangong Lake camp","Thiksey & Hemis monasteries","Indus–Zanskar Sangam"]', '["7 nights stay incl. 2 nights camp","Breakfast & dinner","Inner-line permits","Oxygen-equipped SUV"]', '["Flights to Leh","Bike rental","Monastery entry fees"]', '[{"day":1,"title":"Arrive Leh","desc":"Rest day to acclimatise."},{"day":2,"title":"Leh Sightseeing","desc":"Shanti Stupa, Leh Palace and the Sangam."},{"day":3,"title":"Nubra via Khardung La","desc":"Cross one of the highest motorable passes."},{"day":4,"title":"Nubra Valley","desc":"Hunder dunes and Diskit monastery."},{"day":5,"title":"Pangong Lake","desc":"Via Shyok, overnight lakeside camp."},{"day":6,"title":"Back to Leh","desc":"Via Chang La pass."},{"day":7,"title":"Monastery Trail","desc":"Thiksey, Hemis and Shey."},{"day":8,"title":"Departure","desc":"Airport drop."}]', 1, 0, 'published', 6),
  (7, 'Tulip Festival Spring Special', 'tulip-festival-spring-special', 'Srinagar · Yusmarg · Doodhpathri', 'Seasonal', '4 Nights / 5 Days', 19999, 23999, '/images/kashmir-flowers.jpg', '["/images/kashmir-meadow.jpg","/images/dal-shikara.jpg","/images/kashmir-horse.jpg"]', 'Asia''s largest tulip garden in full bloom, almond blossoms at Badamwari and the untouched meadows of Doodhpathri.', '["Indira Gandhi Tulip Garden","Badamwari almond blossoms","Doodhpathri meadows","Yusmarg day trip"]', '["4 nights stay","Breakfast & dinner","Garden entry tickets","Private cab"]', '["Flights","Pony rides"]', '[{"day":1,"title":"Arrive Srinagar","desc":"Houseboat check-in and shikara ride."},{"day":2,"title":"Tulip Garden","desc":"Morning at the tulip garden, afternoon at Badamwari."},{"day":3,"title":"Doodhpathri","desc":"Valley of milk — meadows and streams."},{"day":4,"title":"Yusmarg","desc":"Pine forests and Nilnag lake."},{"day":5,"title":"Departure","desc":"Airport drop."}]', 0, 1, 'published', 7),
  (8, 'Grand Kashmir Family Holiday', 'grand-kashmir-family-holiday', 'Srinagar · Gulmarg · Pahalgam · Sonamarg · Doodhpathri', 'Family', '8 Nights / 9 Days', 42999, 49999, '/images/gulmarg-meadow.jpg', '["/images/floating-market.jpg","/images/pahalgam-snow-river.jpg","/images/kashmir-hiker.jpg"]', 'Unhurried and complete — every great valley of Kashmir at a family-friendly pace, with kid-friendly stays.', '["Floating vegetable market at dawn","All five major valleys","Family rooms throughout","Wazwan dinner experience"]', '["8 nights stay","Breakfast & dinner","Innova Crysta for the trip","Shikara ride","Wazwan dinner"]', '["Flights","Activity charges"]', '[{"day":1,"title":"Arrive Srinagar","desc":"Houseboat stay."},{"day":2,"title":"Floating Market & Gardens","desc":"Dawn shikara to the floating market, Mughal gardens."},{"day":3,"title":"Gulmarg","desc":"Gondola and meadows."},{"day":4,"title":"Gulmarg Leisure","desc":"Explore at your pace."},{"day":5,"title":"Pahalgam","desc":"Drive via saffron fields."},{"day":6,"title":"Pahalgam Valleys","desc":"Betaab, Aru, Chandanwari."},{"day":7,"title":"Sonamarg","desc":"Thajiwas glacier."},{"day":8,"title":"Doodhpathri","desc":"Day trip and Wazwan dinner."},{"day":9,"title":"Departure","desc":"Airport drop."}]', 0, 0, 'published', 8);

INSERT INTO forms (id, slug, name, fields, confirmation_message, notify_email, is_active) VALUES
  (1, 'contact', 'Contact / Enquiry Form', '[{"name":"name","label":"Full Name","type":"text","required":true},{"name":"phone","label":"Phone / WhatsApp","type":"tel","required":true},{"name":"email","label":"Email","type":"email","required":false},{"name":"travel_date","label":"Travel Date","type":"date","required":false},{"name":"travellers","label":"No. of Travellers","type":"number","required":false},{"name":"message","label":"Tell us about your trip","type":"textarea","required":false}]', 'Thank you! Our travel expert will call you within 2 hours.', '', 1),
  (2, 'package-enquiry', 'Package Enquiry Form', '[{"name":"name","label":"Full Name","type":"text","required":true},{"name":"phone","label":"Phone / WhatsApp","type":"tel","required":true},{"name":"email","label":"Email","type":"email","required":false},{"name":"travel_date","label":"Travel Date","type":"date","required":false},{"name":"travellers","label":"Travellers","type":"number","required":false}]', 'Thanks! We''ll send you the best price for this package shortly.', '', 1),
  (3, 'quick-callback', 'Quick Callback (Homepage campaign)', '[{"name":"name","label":"Name","type":"text","required":true},{"name":"phone","label":"Phone","type":"tel","required":true}]', 'Got it! Expect a call from us very soon.', '', 1);

INSERT INTO gallery (id, image, caption, category, sort_order) VALUES
  (1, '/images/dal-houseboat.jpg', 'Houseboats on Dal Lake', 'Srinagar', 1),
  (2, '/images/gulmarg-gondola.jpg', 'Gulmarg Gondola', 'Gulmarg', 2),
  (3, '/images/pahalgam-river.jpg', 'Lidder river, Pahalgam', 'Pahalgam', 3),
  (4, '/images/ladakh-pangong.jpg', 'Pangong Tso', 'Ladakh', 4),
  (5, '/images/dal-shikara.jpg', 'Shikara ride', 'Srinagar', 5),
  (6, '/images/snow-horses.jpg', 'Pony trail in the snow', 'Gulmarg', 6),
  (7, '/images/sonamarg-horses.jpg', 'Meadows of Sonamarg', 'Sonamarg', 7),
  (8, '/images/leh-monastery.jpg', 'Monastery in Leh', 'Ladakh', 8),
  (9, '/images/floating-market.jpg', 'Floating market at dawn', 'Srinagar', 9),
  (10, '/images/kashmir-flowers.jpg', 'Spring wildflowers', 'Kashmir', 10),
  (11, '/images/gulmarg-cabin.jpg', 'Snow cabin, Gulmarg', 'Gulmarg', 11),
  (12, '/images/pahalgam-lake.jpg', 'Alpine lake near Pahalgam', 'Pahalgam', 12),
  (13, '/images/ladakh-bike.jpg', 'Riding the high passes', 'Ladakh', 13),
  (14, '/images/dal-sunset.jpg', 'Sunset on the lake', 'Srinagar', 14),
  (15, '/images/kashmir-hiker.jpg', 'Trekking the green slopes', 'Kashmir', 15),
  (16, '/images/sonamarg-trail.jpg', 'Trail to Thajiwas', 'Sonamarg', 16);

INSERT INTO testimonials (id, name, location, rating, trip, text, is_published, sort_order) VALUES
  (1, 'Ananya & Rohit Mehra', 'Mumbai', 5, 'Dal Lake Houseboat Romance', 'Our honeymoon felt like a dream. The flower-decked shikara and the candle-lit dinner on the houseboat were beyond anything we imagined. WaterLeaf took care of every detail.', 0, 1),
  (2, 'The Sharma Family', 'Delhi', 5, 'Grand Kashmir Family Holiday', 'Travelling with two kids and grandparents is never easy, but the team planned everything at the right pace. Our driver Bashir bhai became part of the family.', 0, 2),
  (3, 'Karthik Iyer', 'Bengaluru', 5, 'Gulmarg Winter Snow Adventure', 'First time skiing and I was on the slopes by day two. The instructor was brilliant and the lodge was cosy. Best winter trip of my life.', 0, 3),
  (4, 'Fatima Sheikh', 'Hyderabad', 5, 'Leh–Ladakh Highlands Expedition', 'Pangong at sunrise left me speechless. The oxygen-equipped SUV and acclimatisation day showed how much they care about safety.', 0, 4),
  (5, 'Priya Nair', 'Kochi', 4, 'Tulip Festival Spring Special', 'We timed our visit perfectly for the tulips thanks to their advice. Lovely houseboat, great food and very responsive on WhatsApp.', 0, 5);

INSERT INTO faqs (id, question, answer, sort_order) VALUES
  (1, 'What is the best time to visit Kashmir?', 'Kashmir is beautiful all year. March–May brings tulips and blossoms, June–August is perfect for meadows and Ladakh, September–November has golden chinar autumn, and December–February is the snow season in Gulmarg.', 1),
  (2, 'Is Kashmir safe for tourists?', 'Yes. Tourist areas like Srinagar, Gulmarg, Pahalgam and Sonamarg welcome lakhs of travellers every year. Our local team monitors conditions daily and stays in touch with you throughout the trip.', 2),
  (3, 'Can I customise a package?', 'Absolutely. Every itinerary can be adjusted — dates, hotels, houseboat category, activities and pace. Send us an enquiry or WhatsApp and we will tailor it for you.', 3),
  (4, 'Do prepaid SIM cards work in Kashmir?', 'Only postpaid connections from other states work in Jammu & Kashmir. We recommend carrying a postpaid SIM, or we can help arrange a local connection.', 4),
  (5, 'How do I confirm my booking?', 'Once you finalise the itinerary, a 30% advance confirms the booking. The balance is payable on arrival. You will receive a confirmation voucher for every hotel and activity.', 5),
  (6, 'Do you arrange airport pick-up?', 'Yes, all our packages include pick-up and drop from Srinagar airport or Jammu railway station in a private vehicle.', 6);

