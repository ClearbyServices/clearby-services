export type IndustryIdea = {
  format: string;
  title: string;
  description: string;
};

export type Industry = {
  id: string;
  name: string;
  icon: string;
  image: string;
  summary: string;
  audience: string;
  ideas: IndustryIdea[];
};

export const industries: Industry[] = [
  {
    id: 'jewellery',
    name: 'Jewellery designers',
    icon: 'gem',
    image: '/1-rupee-plan/jewellery.png',
    summary: 'Collections, craftsmanship, bridal and festive edits',
    audience: 'Ideal for family jewellers, bridal boutiques, and designer studios across Pune, Mumbai, Kolhapur, and Nashik.',
    ideas: [
      { format: 'Reel Idea', title: 'Karigari & Craftsmanship Close-Up', description: 'Behind-the-scenes look at intricate gold/diamond detailing to build high-ticket trust.' },
      { format: 'Carousel Idea', title: 'Gudi Padwa & Akshaya Tritiya Bridal Edit', description: 'Curated festive lookbook with direct WhatsApp appointment CTA.' },
      { format: 'Post + Story', title: 'Gold Care & Purity Buyer Guide', description: 'Educational carousel answering hallmarking and exchange questions.' }
    ]
  },
  {
    id: 'hotels',
    name: 'Hotels and tourism',
    icon: 'building',
    image: '/1-rupee-plan/hotels.png',
    summary: 'Packages, destinations, guest experiences',
    audience: 'Tailored for city business hotels, heritage stays, and Maharashtra tour operators.',
    ideas: [
      { format: 'Reel Idea', title: '48-Hour Local Destination Itinerary', description: 'Quick visual tour of nearby attractions and comfortable room highlights.' },
      { format: 'Carousel Idea', title: 'Seasonal Family & Corporate Stay Packages', description: 'Clear breakdown of inclusions with direct booking enquiry prompt.' },
      { format: 'Post + Story', title: 'Verified Guest Experience Spotlight', description: 'Turning real guest reviews and dining moments into social proof.' }
    ]
  },
  {
    id: 'resorts',
    name: 'Resorts',
    icon: 'trees',
    image: '/1-rupee-plan/resorts.png',
    summary: 'Weekend getaways, events, amenities',
    audience: 'Built for Lonavala, Mahabaleshwar, Alibaug, Igatpuri, and Konkan getaway properties.',
    ideas: [
      { format: 'Reel Idea', title: 'Monsoon & Weekend Escape Walkthrough', description: 'POV tour from Mumbai/Pune highway drive to poolside relaxation.' },
      { format: 'Carousel Idea', title: 'Destination Weddings & Offsite Venues', description: 'Highlighting lawn capacity, catering, and group stay packages.' },
      { format: 'Post + Story', title: 'Early-Bird Long Weekend Availability Alert', description: 'Urgency-driven story templates to fill upcoming Friday–Sunday slots.' }
    ]
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    icon: 'medical',
    image: '/1-rupee-plan/healthcare.png',
    summary: 'Health awareness, services, doctor introductions',
    audience: 'Designed for clinics, dental practices, diagnostics, and specialty hospitals with ethical messaging.',
    ideas: [
      { format: 'Reel Idea', title: 'Meet the Specialist: 60-Sec FAQ', description: 'Doctor addressing common patient myths in simple Marathi/English.' },
      { format: 'Carousel Idea', title: 'Preventive Health Checkup Awareness', description: 'Easy-to-read symptom checklist encouraging timely clinic visits.' },
      { format: 'Post + Story', title: 'Modern Facility & Hygiene Walkthrough', description: 'Reassuring first-time patients with transparent clinic tour posts.' }
    ]
  },
  {
    id: 'salons',
    name: 'Salons',
    icon: 'scissors',
    image: '/1-rupee-plan/salons.png',
    summary: 'Transformations, seasonal offers, grooming tips',
    audience: 'Crafted for unisex salons, skin/hair studios, and bridal makeup artists.',
    ideas: [
      { format: 'Reel Idea', title: 'Before & After Makeover Reveal', description: 'High-retention hair colour, keratin, or bridal transformation clip.' },
      { format: 'Carousel Idea', title: 'Pre-Wedding & Festive Grooming Combos', description: 'Service menu breakdown with weekday slot booking incentives.' },
      { format: 'Post + Story', title: 'Monsoon Hair & Skin Care Routine', description: 'Quick expert tips recommending in-salon treatments naturally.' }
    ]
  },
  {
    id: 'realestate',
    name: 'Real estate',
    icon: 'home',
    image: '/1-rupee-plan/real-estate.png',
    summary: 'Project highlights, site walkthroughs, buyer guides',
    audience: 'Structured for residential developers, plotted layouts, and channel partners (MahaRERA compliant).',
    ideas: [
      { format: 'Reel Idea', title: 'Sample Flat & Connectivity Walkthrough', description: 'Highlighting proximity to IT parks, schools, and metro/highway hubs.' },
      { format: 'Carousel Idea', title: 'First-Time Homebuyer Checklist', description: 'Practical guide on carpet area, home loans, and site visit booking.' },
      { format: 'Post + Story', title: 'Construction Milestone & Amenity Update', description: 'Building buyer confidence with transparent progress snapshots.' }
    ]
  },
  {
    id: 'education',
    name: 'Education',
    icon: 'education',
    image: '/1-rupee-plan/education.png',
    summary: 'Admissions, courses, student activities',
    audience: 'Tailored for schools, coaching classes, skill institutes, and colleges across Maharashtra.',
    ideas: [
      { format: 'Reel Idea', title: 'Campus Life & Practical Lab Glimpse', description: 'Showing real student projects, faculty mentorship, and classrooms.' },
      { format: 'Carousel Idea', title: 'Course Roadmap & Career Outcomes', description: 'Clear overview of syllabus, batch timings, and admission deadlines.' },
      { format: 'Post + Story', title: 'Student & Parent Testimonial Feature', description: 'Authentic stories that build credibility during admission season.' }
    ]
  }
];
