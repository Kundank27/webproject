/* ROOH: saara content yahan se badlo. */
window.ROOH = {
  whatsapp: "",   // client ka number, jaise "919812345678"
  // last page: where the live bottle stands in img/hall.webp and img/m/hall.webp [top, base, width, height]
  throne: { land: [0.3505, 0.7424, 3840, 2160], port: [0.3341, 0.6116, 1440, 2880] },
  perfumes: [
    { id: "oud", name: "Shahi Oud", split: ["SHAHI", "OUD"], tags: ["Oud", "Amber", "Smoke"], price: "", text: "Old oud burnt slowly on coal, then rounded with warm amber. Deep, quiet and long lasting.", notes: [["First", "Smoked wood, saffron"], ["Heart", "Aged oud"], ["Stays", "Amber, leather"]] },
    { id: "gulab", name: "Gulab-e-Kannauj", split: ["GULAB", "KANNAUJ"], tags: ["Rose", "Floral", "Elegance"], price: "", text: "A full, honeyed rose in the Kannauj style. Rich in the evening, fresh again by morning.", notes: [["First", "Fresh rose petal"], ["Heart", "Damask rose"], ["Stays", "Honey, soft musk"]] },
    { id: "kesar", name: "Kesar Chandan", split: ["KESAR", "CHANDAN"], tags: ["Saffron", "Sandalwood", "Warmth"], price: "", text: "Saffron strands steeped in creamy sandalwood. Golden, festive and close to the skin.", notes: [["First", "Saffron, cardamom"], ["Heart", "Sandalwood"], ["Stays", "Vanilla, warm resin"]] },
    { id: "neel", name: "Neelkamal", split: ["NEEL", "KAMAL"], tags: ["Blue lotus", "Night air", "Royal"], price: "", text: "Blue lotus opening on still water after dark. Cool, regal and a little mysterious.", notes: [["First", "Lotus leaf, cold water"], ["Heart", "Blue lotus"], ["Stays", "Vetiver, white musk"]] },
    { id: "mitti", name: "Mitti", split: ["MIT", "TI"], tags: ["Earth", "Rain", "Calm"], price: "", text: "The first monsoon rain on dry Rajasthan soil. Cool, green and very calm.", notes: [["First", "Wet leaf, rain"], ["Heart", "Baked earth"], ["Stays", "Vetiver, stone"]] }
  ],
  parts: [["The jewel", "A cut stone in the colour of your attar"], ["The dome", "Gold filigree, like a palace jharokha"], ["The collar", "Two rows of beads, one carved band"], ["The spray", "A fine gold pump, hidden under the cap"], ["The glass", "Eight sides, cut to throw light"]],
  // scroll ke saath jalne wali line
  story: "Rooh means soul. Attar is the soul of a flower: petals, wood and spice, steamed over a low fire and caught in sandalwood oil. No alcohol. One soft spray on the wrist is enough.",
  // bottle ke close-up
  details: [
    { img: "d-dome", name: "The dome", text: "Gold filigree, drawn from a palace jharokha.", alt: "Close view of the gold filigree dome" },
    { img: "d-plate", name: "The plate", text: "Dark enamel in a cusped gold frame.", alt: "Close view of the ROOH plate on the glass" },
    { img: "d-foot", name: "The cut", text: "Eight sides, so the colour moves as you turn it.", alt: "Close view of the cut glass foot of the bottle" }
  ],
  // do attar milane par naam. Key: dono id alphabetical order me
  blends: { "gulab+oud": "Shahi Gulab", "kesar+oud": "Kesariya Oud", "neel+oud": "Neel Dhuan", "mitti+oud": "Registan", "gulab+kesar": "Gulkesar", "gulab+neel": "Chandni Bagh", "gulab+mitti": "Barish Gulab", "kesar+neel": "Sham-e-Kesar", "kesar+mitti": "Sona Mitti", "mitti+neel": "Saawan" },
  moods: [["mitti", "Calm"], ["gulab", "Romantic"], ["kesar", "Festive"], ["neel", "Royal"], ["oud", "Powerful"]],
  faq: [
    ["What makes attar different from perfume?", "Attar is an oil. There is no alcohol in it, so it does not rush out. It comes as a fine mist, warms up on your skin and stays close to you."],
    ["Where should I wear it?", "On the wrists, behind the ears and at the base of the throat. One light spray on each is enough. Let it sit, do not rub."],
    ["Can I wear two attars together?", "Yes. Put the deeper one on first, wait a minute, then add the lighter one on top. The blend table above shows you what to expect."],
    ["How do I store it?", "Keep the bottle closed, upright and away from sunlight. Attar oils often get rounder with time."],
    ["Will it stain my clothes?", "It is an oil, so it can mark light fabric. Wear it on skin, or touch it to the inside of a dupatta or collar."]
  ],
  sampleReviews: true, // asli reviews daalne ke baad false karo
  reviews: [{ text: "An exquisite blend of tradition and modern luxury.", by: "Aditi Sharma" }, { text: "The rose was still on my wrist the next morning.", by: "Rohan Mehta" }],
  social: { Instagram: "https://www.instagram.com/", YouTube: "https://www.youtube.com/", Pinterest: "https://www.pinterest.com/", Facebook: "https://www.facebook.com/" }
};
