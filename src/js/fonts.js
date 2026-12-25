window.PPPFonts = (() => {
  const CATEGORIES = [
    'All',
    'Imported',
    'Designer',
    'Hindi / Marathi',
    'Sans-Serif',
    'Serif',
    'Slab Serif',
    'Display',
    'Script',
    'Monospace'
  ];

  // Curated signature typefaces across Designer Studios, Hindi/Marathi (Devanagari), Figma UI, Adobe & CorelDRAW packs.
  // web:true fonts load on demand from Google Fonts CSS2 API when online; system equivalents render locally.
  const CATALOG = [
    // === DESIGNER STUDIO & EDITORIAL PICKS ===
    { family: 'Instrument Serif', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Instrument Sans', category: 'Designer', tag: 'Studio', web: true },
    { family: 'Bricolage Grotesque', category: 'Designer', tag: 'Avant-Garde', web: true },
    { family: 'Geist', category: 'Designer', tag: 'Modern UI', web: true },
    { family: 'Geist Mono', category: 'Designer', tag: 'Studio Mono', web: true },
    { family: 'Mona Sans', category: 'Designer', tag: 'Studio', web: true },
    { family: 'Inter Tight', category: 'Designer', tag: 'Swiss UI', web: true },
    { family: 'Rethink Sans', category: 'Designer', tag: 'Branding', web: true },
    { family: 'Schibsted Grotesk', category: 'Designer', tag: 'Swiss', web: true },
    { family: 'Hanken Grotesk', category: 'Designer', tag: 'Geometric', web: true },
    { family: 'Host Grotesk', category: 'Designer', tag: 'Neo-Grotesk', web: true },
    { family: 'Darker Grotesque', category: 'Designer', tag: 'Poster', web: true },
    { family: 'Familjen Grotesk', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Epilogue', category: 'Designer', tag: 'Branding', web: true },
    { family: 'Gabarito', category: 'Designer', tag: 'Display Sans', web: true },
    { family: 'Geologica', category: 'Designer', tag: 'Geometric', web: true },
    { family: 'Golos Text', category: 'Designer', tag: 'UI / Web', web: true },
    { family: 'Alexandria', category: 'Designer', tag: 'Geometric', web: true },
    { family: 'Commissioner', category: 'Designer', tag: 'Humanist', web: true },
    { family: 'Young Serif', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Yeseva One', category: 'Designer', tag: 'Luxury', web: true },
    { family: 'Cormorant', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Cormorant SC', category: 'Designer', tag: 'Small Caps', web: true },
    { family: 'Italiana', category: 'Designer', tag: 'Fashion', web: true },
    { family: 'Cinzel Decorative', category: 'Designer', tag: 'Luxury', web: true },
    { family: 'Gilda Display', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Lustria', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Marcellus', category: 'Designer', tag: 'Classic', web: true },
    { family: 'Philosopher', category: 'Designer', tag: 'Art Deco', web: true },
    { family: 'Poiret One', category: 'Designer', tag: 'Art Deco', web: true },
    { family: 'Tenor Sans', category: 'Designer', tag: 'Luxury Sans', web: true },
    { family: 'Vollkorn', category: 'Designer', tag: 'Book Serif', web: true },
    { family: 'Rufina', category: 'Designer', tag: 'High-Contrast', web: true },
    { family: 'Vidaloka', category: 'Designer', tag: 'Didone', web: true },
    { family: 'Piazzolla', category: 'Designer', tag: 'Magazine', web: true },
    { family: 'Bona Nova', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Playfair', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Libre Caslon Display', category: 'Designer', tag: 'Classic', web: true },
    { family: 'Imbue', category: 'Designer', tag: 'Condensed', web: true },
    { family: 'Inria Serif', category: 'Designer', tag: 'Humanist', web: true },
    { family: 'IBM Plex Serif', category: 'Designer', tag: 'Editorial', web: true },
    { family: 'Big Shoulders Display', category: 'Designer', tag: 'Poster', web: true },
    { family: 'Barlow Condensed', category: 'Designer', tag: 'Condensed', web: true },
    { family: 'League Gothic', category: 'Designer', tag: 'Condensed', web: true },
    { family: 'League Spartan', category: 'Designer', tag: 'Geometric', web: true },
    { family: 'Six Caps', category: 'Designer', tag: 'Tall Poster', web: true },
    { family: 'Antonio', category: 'Designer', tag: 'Headline', web: true },
    { family: 'Fjalla One', category: 'Designer', tag: 'Poster', web: true },
    { family: 'Saira Condensed', category: 'Designer', tag: 'Sports / Tech', web: true },
    { family: 'Krona One', category: 'Designer', tag: 'Wide', web: true },
    { family: 'Michroma', category: 'Designer', tag: 'Sci-Fi', web: true },
    { family: 'Zen Dots', category: 'Designer', tag: 'Futuristic', web: true },
    { family: 'Climate Crisis', category: 'Designer', tag: 'Brutalist', web: true },
    { family: 'Dela Gothic One', category: 'Designer', tag: 'Ultra Bold', web: true },
    { family: 'Notable', category: 'Designer', tag: 'Wide Display', web: true },
    { family: 'Unica One', category: 'Designer', tag: 'Condensed', web: true },
    { family: 'Megrim', category: 'Designer', tag: 'Experimental', web: true },
    { family: 'Monoton', category: 'Designer', tag: 'Retro Neon', web: true },
    { family: 'Limelight', category: 'Designer', tag: 'Art Deco', web: true },
    { family: 'Major Mono Display', category: 'Designer', tag: 'Geometric', web: true },
    { family: 'MuseoModerno', category: 'Designer', tag: 'Rounded', web: true },
    { family: 'Staatliches', category: 'Designer', tag: 'Poster', web: true },
    { family: 'Suez One', category: 'Designer', tag: 'Bold Serif', web: true },
    { family: 'Ultra', category: 'Designer', tag: 'Fat Slab', web: true },
    { family: 'Pirata One', category: 'Designer', tag: 'Blackletter', web: true },
    { family: 'Lavishly Yours', category: 'Designer', tag: 'Signature', web: true },
    { family: 'Reem Kufi', category: 'Designer', tag: 'Geometric', web: true },
    { family: 'Comfortaa', category: 'Designer', tag: 'Rounded', web: true },
    { family: 'Encode Sans', category: 'Designer', tag: 'Branding', web: true },
    { family: 'Exo 2', category: 'Designer', tag: 'Tech', web: true },
    { family: 'Jura', category: 'Designer', tag: 'Sci-Fi', web: true },
    { family: 'Questrial', category: 'Designer', tag: 'Geometric', web: true },
    { family: 'Sofia Sans', category: 'Designer', tag: 'Branding', web: true },
    { family: 'Sen', category: 'Designer', tag: 'Minimal', web: true },
    { family: 'Varela Round', category: 'Designer', tag: 'Soft UI', web: true },
    { family: 'Special Elite', category: 'Designer', tag: 'Typewriter', web: true },

    // === HINDI & MARATHI (DEVANAGARI) ===
    { family: 'Noto Sans Devanagari', category: 'Hindi / Marathi', tag: 'Clean UI', web: true, devanagari: true },
    { family: 'Noto Serif Devanagari', category: 'Hindi / Marathi', tag: 'Editorial', web: true, devanagari: true },
    { family: 'Anek Devanagari', category: 'Hindi / Marathi', tag: 'Ek Type / UI', web: true, devanagari: true },
    { family: 'Tiro Devanagari Marathi', category: 'Hindi / Marathi', tag: 'Marathi Book', web: true, devanagari: true },
    { family: 'Tiro Devanagari Hindi', category: 'Hindi / Marathi', tag: 'Hindi Book', web: true, devanagari: true },
    { family: 'Tiro Devanagari Sanskrit', category: 'Hindi / Marathi', tag: 'Classical', web: true, devanagari: true },
    { family: 'Baloo 2', category: 'Hindi / Marathi', tag: 'Rounded', web: true, devanagari: true },
    { family: 'Mukta', category: 'Hindi / Marathi', tag: 'Ek Type / UI', web: true, devanagari: true },
    { family: 'Hind', category: 'Hindi / Marathi', tag: 'Clean Sans', web: true, devanagari: true },
    { family: 'Khand', category: 'Hindi / Marathi', tag: 'Poster', web: true, devanagari: true },
    { family: 'Rajdhani', category: 'Hindi / Marathi', tag: 'Tech Display', web: true, devanagari: true },
    { family: 'Rozha One', category: 'Hindi / Marathi', tag: 'Display Serif', web: true, devanagari: true },
    { family: 'Modak', category: 'Hindi / Marathi', tag: 'Fat Poster', web: true, devanagari: true },
    { family: 'Yatra One', category: 'Hindi / Marathi', tag: 'Signboard', web: true, devanagari: true },
    { family: 'Kalam', category: 'Hindi / Marathi', tag: 'Handwritten', web: true, devanagari: true },
    { family: 'Gotu', category: 'Hindi / Marathi', tag: 'Calligraphic', web: true, devanagari: true },
    { family: 'Eczar', category: 'Hindi / Marathi', tag: 'Expressive', web: true, devanagari: true },
    { family: 'Karma', category: 'Hindi / Marathi', tag: 'Newspaper', web: true, devanagari: true },
    { family: 'Halant', category: 'Hindi / Marathi', tag: 'Book Serif', web: true, devanagari: true },
    { family: 'Martel', category: 'Hindi / Marathi', tag: 'Serif', web: true, devanagari: true },
    { family: 'Martel Sans', category: 'Hindi / Marathi', tag: 'Sans', web: true, devanagari: true },
    { family: 'Vesper Libre', category: 'Hindi / Marathi', tag: 'Editorial', web: true, devanagari: true },
    { family: 'Laila', category: 'Hindi / Marathi', tag: 'Warm Display', web: true, devanagari: true },
    { family: 'Amita', category: 'Hindi / Marathi', tag: 'Calligraphy', web: true, devanagari: true },
    { family: 'Tillana', category: 'Hindi / Marathi', tag: 'Brush Script', web: true, devanagari: true },
    { family: 'Arya', category: 'Hindi / Marathi', tag: 'Bold Poster', web: true, devanagari: true },
    { family: 'Asar', category: 'Hindi / Marathi', tag: 'Editorial', web: true, devanagari: true },
    { family: 'Biryani', category: 'Hindi / Marathi', tag: 'Geometric', web: true, devanagari: true },
    { family: 'Cambay', category: 'Hindi / Marathi', tag: 'Clean Sans', web: true, devanagari: true },
    { family: 'Dekko', category: 'Hindi / Marathi', tag: 'Comic / Hand', web: true, devanagari: true },
    { family: 'Glegoo', category: 'Hindi / Marathi', tag: 'Slab Serif', web: true, devanagari: true },
    { family: 'Jaldi', category: 'Hindi / Marathi', tag: 'Clean Sans', web: true, devanagari: true },
    { family: 'Kadwa', category: 'Hindi / Marathi', tag: 'Editorial', web: true, devanagari: true },
    { family: 'Kurale', category: 'Hindi / Marathi', tag: 'Artistic', web: true, devanagari: true },
    { family: 'Pragati Narrow', category: 'Hindi / Marathi', tag: 'Condensed', web: true, devanagari: true },
    { family: 'Rhodium Libre', category: 'Hindi / Marathi', tag: 'Book Serif', web: true, devanagari: true },
    { family: 'Sahitya', category: 'Hindi / Marathi', tag: 'Literary', web: true, devanagari: true },
    { family: 'Sarala', category: 'Hindi / Marathi', tag: 'UI Sans', web: true, devanagari: true },
    { family: 'Sumana', category: 'Hindi / Marathi', tag: 'Book Serif', web: true, devanagari: true },
    { family: 'Sura', category: 'Hindi / Marathi', tag: 'Serif', web: true, devanagari: true },
    { family: 'Yantramanav', category: 'Hindi / Marathi', tag: 'Modern Sans', web: true, devanagari: true },
    { family: 'Palanquin', category: 'Hindi / Marathi', tag: 'Sans', web: true, devanagari: true },
    { family: 'Palanquin Dark', category: 'Hindi / Marathi', tag: 'Bold Display', web: true, devanagari: true },
    { family: 'Inknut Antiqua', category: 'Hindi / Marathi', tag: 'Display Serif', web: true, devanagari: true },
    { family: 'Akshar', category: 'Hindi / Marathi', tag: 'Modern Sans', web: true, devanagari: true },
    { family: 'Nirmala UI', category: 'Hindi / Marathi', tag: 'System', web: false, devanagari: true },
    { family: 'Mangal', category: 'Hindi / Marathi', tag: 'System', web: false, devanagari: true },

    // === SANS-SERIF (UI, Geometric, Humanist, Neo-Grotesque) ===
    { family: 'Inter', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Roboto', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Plus Jakarta Sans', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'DM Sans', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Space Grotesk', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Poppins', category: 'Sans-Serif', tag: 'Figma / Hindi', web: true, devanagari: true },
    { family: 'Montserrat', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Open Sans', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Lato', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Nunito', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Work Sans', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Outfit', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Manrope', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Figtree', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Urbanist', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Syne', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Source Sans 3', category: 'Sans-Serif', tag: 'Adobe', web: true },
    { family: 'IBM Plex Sans', category: 'Sans-Serif', tag: 'Adobe', web: true },
    { family: 'Jost', category: 'Sans-Serif', tag: 'Corel / Futura', web: true },
    { family: 'Raleway', category: 'Sans-Serif', tag: 'Web', web: true },
    { family: 'Barlow', category: 'Sans-Serif', tag: 'Web', web: true },
    { family: 'Josefin Sans', category: 'Sans-Serif', tag: 'Adobe', web: true },
    { family: 'Quicksand', category: 'Sans-Serif', tag: 'Web', web: true },
    { family: 'Mulish', category: 'Sans-Serif', tag: 'Web', web: true },
    { family: 'Karla', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Rubik', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Sora', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Albert Sans', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Red Hat Display', category: 'Sans-Serif', tag: 'Adobe', web: true },
    { family: 'Archivo', category: 'Sans-Serif', tag: 'Web', web: true },
    { family: 'Lexend', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Onest', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Public Sans', category: 'Sans-Serif', tag: 'Figma', web: true },
    { family: 'Arial', category: 'Sans-Serif', tag: 'System', web: false },
    { family: 'Segoe UI', category: 'Sans-Serif', tag: 'System', web: false },
    { family: 'Calibri', category: 'Sans-Serif', tag: 'System', web: false },
    { family: 'Verdana', category: 'Sans-Serif', tag: 'System', web: false },
    { family: 'Trebuchet MS', category: 'Sans-Serif', tag: 'Corel', web: false },
    { family: 'Century Gothic', category: 'Sans-Serif', tag: 'Corel', web: false },
    { family: 'Franklin Gothic Medium', category: 'Sans-Serif', tag: 'Corel / Adobe', web: false },
    { family: 'Tahoma', category: 'Sans-Serif', tag: 'System', web: false },

    // === SERIF (Editorial, Garamond, Didone, Book) ===
    { family: 'Playfair Display', category: 'Serif', tag: 'Figma / Adobe', web: true },
    { family: 'Source Serif 4', category: 'Serif', tag: 'Adobe', web: true },
    { family: 'Cormorant Garamond', category: 'Serif', tag: 'Adobe / Corel', web: true },
    { family: 'EB Garamond', category: 'Serif', tag: 'Adobe', web: true },
    { family: 'Merriweather', category: 'Serif', tag: 'Figma', web: true },
    { family: 'Lora', category: 'Serif', tag: 'Figma', web: true },
    { family: 'Libre Baskerville', category: 'Serif', tag: 'Adobe', web: true },
    { family: 'Bodoni Moda', category: 'Serif', tag: 'Corel / Bodoni', web: true },
    { family: 'DM Serif Display', category: 'Serif', tag: 'Figma', web: true },
    { family: 'Fraunces', category: 'Serif', tag: 'Figma', web: true },
    { family: 'Crimson Pro', category: 'Serif', tag: 'Adobe', web: true },
    { family: 'PT Serif', category: 'Serif', tag: 'Web', web: true },
    { family: 'Spectral', category: 'Serif', tag: 'Figma', web: true },
    { family: 'Cinzel', category: 'Serif', tag: 'Adobe / Trajan', web: true },
    { family: 'Baskervville', category: 'Serif', tag: 'Adobe', web: true },
    { family: 'Newsreader', category: 'Serif', tag: 'Figma', web: true },
    { family: 'Cardo', category: 'Serif', tag: 'Corel', web: true },
    { family: 'Prata', category: 'Serif', tag: 'Adobe', web: true },
    { family: 'Noto Serif', category: 'Serif', tag: 'Web', web: true },
    { family: 'Times New Roman', category: 'Serif', tag: 'Corel', web: false },
    { family: 'Georgia', category: 'Serif', tag: 'Corel', web: false },
    { family: 'Garamond', category: 'Serif', tag: 'Adobe / Corel', web: false },
    { family: 'Palatino Linotype', category: 'Serif', tag: 'Adobe', web: false },
    { family: 'Book Antiqua', category: 'Serif', tag: 'Corel', web: false },
    { family: 'Cambria', category: 'Serif', tag: 'System', web: false },

    // === SLAB SERIF ===
    { family: 'Roboto Slab', category: 'Slab Serif', tag: 'Figma', web: true },
    { family: 'Arvo', category: 'Slab Serif', tag: 'Figma', web: true },
    { family: 'Bitter', category: 'Slab Serif', tag: 'Adobe', web: true },
    { family: 'Zilla Slab', category: 'Slab Serif', tag: 'Figma', web: true },
    { family: 'Alfa Slab One', category: 'Slab Serif', tag: 'Corel / Poster', web: true },
    { family: 'Rokkitt', category: 'Slab Serif', tag: 'Adobe', web: true },
    { family: 'Sanchez', category: 'Slab Serif', tag: 'Corel / Rockwell', web: true },
    { family: 'Crete Round', category: 'Slab Serif', tag: 'Adobe', web: true },
    { family: 'Patua One', category: 'Slab Serif', tag: 'Web', web: true },
    { family: 'Slabo 27px', category: 'Slab Serif', tag: 'Web', web: true },
    { family: 'Antic Slab', category: 'Slab Serif', tag: 'Web', web: true },
    { family: 'Josefin Slab', category: 'Slab Serif', tag: 'Adobe', web: true },
    { family: 'Courier Prime', category: 'Slab Serif', tag: 'Adobe', web: true },
    { family: 'Rockwell', category: 'Slab Serif', tag: 'Corel / Adobe', web: false },

    // === DISPLAY & POSTER ===
    { family: 'Oswald', category: 'Display', tag: 'Figma / Corel', web: true },
    { family: 'Bebas Neue', category: 'Display', tag: 'Adobe / Poster', web: true },
    { family: 'Anton', category: 'Display', tag: 'Corel / Impact', web: true },
    { family: 'Archivo Black', category: 'Display', tag: 'Figma', web: true },
    { family: 'Righteous', category: 'Display', tag: 'Corel', web: true },
    { family: 'Russo One', category: 'Display', tag: 'Corel', web: true },
    { family: 'Abril Fatface', category: 'Display', tag: 'Adobe', web: true },
    { family: 'Bungee', category: 'Display', tag: 'Figma', web: true },
    { family: 'Titan One', category: 'Display', tag: 'Corel', web: true },
    { family: 'Teko', category: 'Display', tag: 'Corel / Hindi', web: true, devanagari: true },
    { family: 'Black Ops One', category: 'Display', tag: 'Corel', web: true },
    { family: 'Audiowide', category: 'Display', tag: 'Corel / Tech', web: true },
    { family: 'Orbitron', category: 'Display', tag: 'Figma / Sci-Fi', web: true },
    { family: 'Chakra Petch', category: 'Display', tag: 'Figma', web: true },
    { family: 'Syncopate', category: 'Display', tag: 'Adobe', web: true },
    { family: 'Unbounded', category: 'Display', tag: 'Figma', web: true },
    { family: 'Passion One', category: 'Display', tag: 'Poster', web: true },
    { family: 'Luckiest Guy', category: 'Display', tag: 'Corel', web: true },
    { family: 'Bangers', category: 'Display', tag: 'Comic / Corel', web: true },
    { family: 'Fredoka', category: 'Display', tag: 'Figma', web: true },
    { family: 'Press Start 2P', category: 'Display', tag: 'Pixel', web: true },
    { family: 'Silkscreen', category: 'Display', tag: 'Pixel', web: true },
    { family: 'Impact', category: 'Display', tag: 'Corel', web: false },
    { family: 'Copperplate Gothic Bold', category: 'Display', tag: 'Corel', web: false },

    // === SCRIPT & HANDWRITING ===
    { family: 'Pacifico', category: 'Script', tag: 'Corel / Brush', web: true },
    { family: 'Lobster', category: 'Script', tag: 'Corel / Adobe', web: true },
    { family: 'Dancing Script', category: 'Script', tag: 'Figma', web: true },
    { family: 'Great Vibes', category: 'Script', tag: 'Corel / Wedding', web: true },
    { family: 'Sacramento', category: 'Script', tag: 'Adobe', web: true },
    { family: 'Caveat', category: 'Script', tag: 'Figma', web: true },
    { family: 'Satisfy', category: 'Script', tag: 'Corel', web: true },
    { family: 'Kaushan Script', category: 'Script', tag: 'Corel / Brush', web: true },
    { family: 'Permanent Marker', category: 'Script', tag: 'Corel / Marker', web: true },
    { family: 'Yellowtail', category: 'Script', tag: 'Adobe', web: true },
    { family: 'Courgette', category: 'Script', tag: 'Web', web: true },
    { family: 'Allura', category: 'Script', tag: 'Corel / Adobe', web: true },
    { family: 'Alex Brush', category: 'Script', tag: 'Corel', web: true },
    { family: 'Amatic SC', category: 'Script', tag: 'Handwritten', web: true },
    { family: 'Indie Flower', category: 'Script', tag: 'Handwritten', web: true },
    { family: 'Shadows Into Light', category: 'Script', tag: 'Handwritten', web: true },
    { family: 'Patrick Hand', category: 'Script', tag: 'Figma', web: true },
    { family: 'Pinyon Script', category: 'Script', tag: 'Corel', web: true },
    { family: 'Tangerine', category: 'Script', tag: 'Corel', web: true },
    { family: 'Cookie', category: 'Script', tag: 'Web', web: true },
    { family: 'Homemade Apple', category: 'Script', tag: 'Signature', web: true },
    { family: 'Marck Script', category: 'Script', tag: 'Brush', web: true },
    { family: 'Brush Script MT', category: 'Script', tag: 'Corel', web: false },
    { family: 'Comic Sans MS', category: 'Script', tag: 'System', web: false },

    // === MONOSPACE & CODE ===
    { family: 'JetBrains Mono', category: 'Monospace', tag: 'Figma / Dev', web: true },
    { family: 'Fira Code', category: 'Monospace', tag: 'Figma / Dev', web: true },
    { family: 'Source Code Pro', category: 'Monospace', tag: 'Adobe', web: true },
    { family: 'IBM Plex Mono', category: 'Monospace', tag: 'Adobe', web: true },
    { family: 'Roboto Mono', category: 'Monospace', tag: 'Figma', web: true },
    { family: 'Space Mono', category: 'Monospace', tag: 'Figma', web: true },
    { family: 'Inconsolata', category: 'Monospace', tag: 'Web', web: true },
    { family: 'Overpass Mono', category: 'Monospace', tag: 'Web', web: true },
    { family: 'Ubuntu Mono', category: 'Monospace', tag: 'Web', web: true },
    { family: 'DM Mono', category: 'Monospace', tag: 'Figma', web: true },
    { family: 'Anonymous Pro', category: 'Monospace', tag: 'Web', web: true },
    { family: 'Azeret Mono', category: 'Monospace', tag: 'Figma', web: true },
    { family: 'Cousine', category: 'Monospace', tag: 'Web', web: true },
    { family: 'Consolas', category: 'Monospace', tag: 'System', web: false },
    { family: 'Courier New', category: 'Monospace', tag: 'Corel', web: false }
  ];

  const loadedWebFonts = new Set();
  const loadedCssFonts = new Set();
  const cssPromises = new Map();
  const loadingPromises = new Map();
  const importedFontsMap = new Map(); // family -> { family, category, tag, path }

  function classifyFamily(familyName) {
    const known = CATALOG.find((c) => c.family.toLowerCase() === String(familyName || '').toLowerCase());
    if (known) return known.category;
    const f = String(familyName || '').toLowerCase();
    if (/\b(devanagari|hindi|marathi|nirmala|mangal|aparajita|kokila|utsaah|kruti|devlys|shivaji|shusha|chanakya|lohit|samyak|gargi|sanskrit)\b/.test(f)) return 'Hindi / Marathi';
    if (/\b(mono|code|console|consolas|courier|typewriter|terminal|fixedsys)\b/.test(f)) return 'Monospace';
    if (/\b(slab|rockwell|arvo|bitter|clarendon|egyptian)\b/.test(f)) return 'Slab Serif';
    if (/\b(script|brush|hand|cursive|callig|vibes|pacifico|lobster|comic|signature|chalk|marker|mistral|lucidacalligraphy)\b/.test(f)) return 'Script';
    if (/\b(display|poster|stencil|impact|black|heavy|gothic|pixel|arcade|copperplate|showcard|chiller|jokerman|ravie|snap|wide)\b/.test(f)) return 'Display';
    if (/\b(serif|times|georgia|garamond|palatino|cambria|baskerville|bodoni|century|book|antiqua|didot|caslon|constantia|sylfaen)\b/.test(f)) return 'Serif';
    return 'Sans-Serif';
  }

  function isWebFont(family) {
    const entry = CATALOG.find((c) => c.family.toLowerCase() === String(family || '').toLowerCase());
    return !!(entry && entry.web);
  }

  function buildGoogleCssUrl(families) {
    const params = families
      .map((fam) => `family=${encodeURIComponent(fam).replace(/%20/g, '+')}:ital,wght@0,400;0,700;1,400;1,700`)
      .join('&');
    return `https://fonts.googleapis.com/css2?${params}&display=swap`;
  }

  function loadGoogleCss(families) {
    const needed = families.filter((f) => isWebFont(f) && !loadedCssFonts.has(f));
    if (!needed.length) return Promise.resolve(true);
    const pendingKey = needed.join('|');
    if (cssPromises.has(pendingKey)) return cssPromises.get(pendingKey);

    const p = new Promise((resolve) => {
      try {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = buildGoogleCssUrl(needed);
        const timer = setTimeout(() => resolve(false), 4500);
        link.onload = () => {
          clearTimeout(timer);
          needed.forEach((f) => loadedCssFonts.add(f));
          resolve(true);
        };
        link.onerror = () => {
          clearTimeout(timer);
          resolve(false);
        };
        document.head.appendChild(link);
      } catch (_) {
        resolve(false);
      }
    });
    needed.forEach((f) => cssPromises.set(f, p));
    return p;
  }

  async function ensureFontLoaded(family) {
    const fam = String(family || '').trim();
    if (!fam) return false;
    if (!isWebFont(fam)) return true;
    if (loadedWebFonts.has(fam)) return true;
    if (loadingPromises.has(fam)) return loadingPromises.get(fam);

    const p = (async () => {
      try {
        if (!loadedCssFonts.has(fam)) {
          await (cssPromises.get(fam) || loadGoogleCss([fam]));
        }
        if (document.fonts?.load) {
          await Promise.race([
            Promise.all([
              document.fonts.load(`16px "${fam}"`),
              document.fonts.load(`bold 16px "${fam}"`).catch(() => {})
            ]),
            new Promise((r) => setTimeout(r, 2500))
          ]);
        }
        loadedWebFonts.add(fam);
        if (window.paper?.view) window.paper.view.update();
        return true;
      } catch (_) {
        return false;
      }
    })();

    loadingPromises.set(fam, p);
    return p;
  }

  async function preloadBatch(families) {
    const pending = families.filter((f) => isWebFont(f) && !loadedCssFonts.has(f) && !cssPromises.has(f)).slice(0, 18);
    if (!pending.length) return;
    try {
      const ok = await loadGoogleCss(pending);
      if (ok && document.fonts?.load) {
        pending.forEach((f) => {
          document.fonts.load(`14px "${f}"`).catch(() => {});
        });
      }
    } catch (_) {}
  }

  async function registerFontFaceFromBase64(family, base64, ext = 'ttf') {
    if (!family || !base64) return false;
    try {
      const cleanB64 = base64.replace(/^data:[^;]+;base64,/, '');
      const bin = atob(cleanB64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const face = new FontFace(family, bytes.buffer);
      const loaded = await face.load();
      document.fonts.add(loaded);
      importedFontsMap.set(family.toLowerCase(), {
        family,
        category: classifyFamily(family),
        tag: 'Imported',
        imported: true,
        web: false
      });
      if (window.paper?.view) window.paper.view.update();
      return true;
    } catch (_) {
      return false;
    }
  }

  function registerImportedMeta(entry) {
    if (!entry || !entry.family) return;
    importedFontsMap.set(entry.family.toLowerCase(), {
      family: entry.family,
      category: classifyFamily(entry.family),
      tag: 'Imported',
      imported: true,
      web: false,
      path: entry.path || null
    });
  }

  function getMergedCatalog(systemFonts = []) {
    const map = new Map();
    const put = (item) => {
      const key = item.family.toLowerCase();
      if (!map.has(key)) {
        map.set(key, item);
      } else {
        const cur = map.get(key);
        if (item.imported) cur.imported = true;
        if (item.tag === 'Imported') cur.tag = 'Imported';
        if (item.devanagari) cur.devanagari = true;
      }
    };

    for (const imp of importedFontsMap.values()) {
      put({ ...imp });
    }
    for (const c of CATALOG) {
      put({ ...c, imported: false });
    }
    for (const sf of systemFonts) {
      const fam = sf.family;
      if (!fam) continue;
      if (sf.imported) {
        registerImportedMeta({ family: fam, path: sf.styles?.[0]?.path });
      }
      const cat = classifyFamily(fam);
      put({
        family: fam,
        category: cat,
        tag: sf.imported ? 'Imported' : 'System',
        imported: !!sf.imported,
        web: false,
        devanagari: cat === 'Hindi / Marathi'
      });
    }
    return Array.from(map.values());
  }

  function getExportFontStyleTag(items = []) {
    const usedWeb = new Set();
    const walk = (it) => {
      if (!it) return;
      if (it.className === 'PointText' && it.fontFamily && isWebFont(it.fontFamily)) {
        usedWeb.add(it.fontFamily);
      }
      if (it.children) it.children.forEach(walk);
    };
    items.forEach(walk);
    if (!usedWeb.size) return '';
    return `@import url('${buildGoogleCssUrl(Array.from(usedWeb))}');`;
  }

  return {
    CATEGORIES,
    CATALOG,
    classifyFamily,
    isWebFont,
    ensureFontLoaded,
    preloadBatch,
    registerFontFaceFromBase64,
    registerImportedMeta,
    getMergedCatalog,
    getExportFontStyleTag
  };
})();
