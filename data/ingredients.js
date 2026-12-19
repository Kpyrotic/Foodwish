/* FoodWise starter content.
   Health information below is deliberately brief placeholder copy.
   Verify every health statement against current authoritative sources before publication. */
window.FOODWISE_INGREDIENTS = [
  {
    slug: "turmeric",
    name: "Turmeric",
    category: "Herbs & Spices",
    tagline: "A golden root with a long culinary history.",
    image: "./images/termeric_img.webp",
    intro: "Turmeric is a bright yellow-orange spice made from the rhizome of Curcuma longa. It is widely used in South Asian cooking and contains naturally occurring compounds called curcuminoids.",
    nutrition: [
      ["Energy", "312 kcal"],
      ["Protein", "9.7 g"],
      ["Fibre", "22.7 g"],
      ["Key compound", "Curcumin"]
    ],
    benefits: [
      ["Contains plant compounds", "Turmeric contains curcuminoids, including curcumin, which have been studied for their biological activity."],
      ["Adds flavour without much salt", "Its earthy flavour and colour can add depth to dishes as part of a varied eating pattern."],
      ["Research is ongoing", "Some clinical studies have explored curcumin for joint discomfort, but results are mixed and products vary."]
    ],
    risks: [
      ["Food amounts differ from supplements", "Concentrated curcumin supplements can deliver much higher doses than normal culinary use."],
      ["Possible medicine interactions", "Discuss supplements with a healthcare professional, especially if you take regular medication."],
      ["Liver safety signal", "Rare liver injury has been reported with some turmeric or curcumin supplements. Stop use and seek medical advice if symptoms of liver trouble occur."]
    ],
    how: "Use turmeric in dals, soups, rice, roasted vegetables or warm milk-style drinks. Culinary amounts are different from high-dose extracts; do not treat supplements as automatically safe.",
    evidence: "Human evidence for many proposed health effects remains limited or mixed. Turmeric is best treated as a flavourful ingredient, not a disease treatment.",
    sourceNote: "Starter guide. Add citations to current NIH, NCCIH, LiverTox or peer-reviewed sources after editorial review."
  },
  {
    slug: "green-tea",
    name: "Green Tea",
    category: "Drinks",
    image: "",
    tagline: "A fragrant brew rich in naturally occurring polyphenols.",
    intro: "Green tea is made from the leaves of Camellia sinensis. Unlike black tea, the leaves are not fully oxidized, giving the drink its characteristic fresh flavour.",
    nutrition: [
      ["Energy", "~2 kcal / cup"],
      ["Caffeine", "Varies by brew"],
      ["Polyphenols", "Catechins"],
      ["Added sugar", "0 g if unsweetened"]
    ],
    benefits: [
      ["Provides plant polyphenols", "Green tea contains catechins, a group of compounds studied for their antioxidant activity."],
      ["A low-calorie drink", "Plain brewed green tea can be a flavourful alternative to sweetened beverages."],
      ["Research is still developing", "Studies have explored possible effects on cardiovascular and metabolic markers, but results are not conclusive."]
    ],
    risks: [
      ["Contains caffeine", "Caffeine may affect sleep, cause jitters or worsen palpitations in sensitive people."],
      ["Extracts are not the same as tea", "Concentrated green tea extracts have been linked to rare liver problems."],
      ["Medicine interactions are possible", "Green tea can interact with certain medicines. Ask a pharmacist or clinician about your specific medication."]
    ],
    how: "Brew with hot, not necessarily boiling, water and adjust steeping time to taste. Choose unsweetened tea if you want to avoid added sugar.",
    evidence: "Evidence for specific disease-prevention claims is not strong enough to treat green tea as a medicine. Effects depend on preparation, amount and individual factors.",
    sourceNote: "Starter guide. Verify caffeine and interaction details against current authoritative sources before publication."
  },
  {
    slug: "honey",
    name: "Honey",
    category: "Sweeteners",
    tagline: "A naturally sweet food made by bees.",
    image: "https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=900&q=85",
    intro: "Honey is a sweet substance produced by honeybees from flower nectar. Its flavour, colour and texture vary depending on the plants visited by the bees.",
    nutrition: [
      ["Energy", "~64 kcal / tbsp"],
      ["Carbohydrate", "~17 g / tbsp"],
      ["Sugars", "Mostly glucose & fructose"],
      ["Fibre", "0 g"]
    ],
    benefits: [
      ["Can soothe a cough", "Some evidence suggests honey may provide short-term cough relief for certain children and adults."],
      ["Adds sweetness and flavour", "A small amount can sweeten foods and drinks, though it still counts as added/free sugar."],
      ["Contains minor plant compounds", "Composition varies by floral source; it should not be relied on as a major nutrient source."]
    ],
    risks: [
      ["Never give to babies under 12 months", "Honey can contain spores that cause infant botulism."],
      ["It is still a form of sugar", "Frequent or large amounts contribute to sugar intake and can affect dental health."],
      ["Allergy is possible", "People with reactions to honey or bee-related products should avoid it and seek advice."]
    ],
    how: "Use modest amounts in porridge, dressings or drinks. Do not give honey to infants younger than 12 months, even when it is cooked or mixed into food.",
    evidence: "Honey is not a cure-all. Evidence for cough relief is limited to symptom relief and does not replace medical assessment when needed.",
    sourceNote: "Starter guide. Verify age guidance and cough recommendations against current pediatric and public-health sources."
  },
  {
    slug: "ginger",
    name: "Ginger",
    category: "Herbs & Spices",
    tagline: "A warming, aromatic rhizome used around the world.",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=900&q=85",
    intro: "Ginger is the underground stem of Zingiber officinale. It brings a warm, peppery flavour to savoury dishes, baking and drinks.",
    nutrition: [
      ["Energy", "80 kcal / 100 g"],
      ["Carbohydrate", "17.8 g / 100 g"],
      ["Fibre", "2 g / 100 g"],
      ["Key compounds", "Gingerols"]
    ],
    benefits: [
      ["Useful culinary flavour", "Fresh or dried ginger can add flavour to meals, marinades and drinks."],
      ["Studied for nausea", "Some research suggests ginger may help certain types of nausea, although evidence and appropriate use vary."],
      ["Contains gingerols", "Ginger naturally contains pungent compounds that have been studied in laboratory and human research."]
    ],
    risks: [
      ["May cause digestive discomfort", "Larger amounts can cause heartburn, stomach upset or mouth irritation in some people."],
      ["Supplement interactions need care", "Ask a healthcare professional before using concentrated supplements, especially with medicines that affect bleeding."],
      ["Pregnancy advice should be individual", "Anyone considering ginger supplements during pregnancy should discuss them with their clinician."]
    ],
    how: "Add grated fresh ginger to soups, stir-fries, lentils or tea. Food use and concentrated supplements are not equivalent.",
    evidence: "Research on ginger is promising for some symptoms, but findings differ by condition, preparation and dose.",
    sourceNote: "Starter guide. Review pregnancy and medicine-interaction claims with current clinical sources."
  },
  {
    slug: "garlic",
    name: "Garlic",
    category: "Herbs & Spices",
    tagline: "A pungent kitchen staple with distinctive sulphur compounds.",
    image: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=900&q=85",
    intro: "Garlic is a bulb from the Allium family, related to onions and leeks. It is used worldwide to build savoury flavour.",
    nutrition: [
      ["Energy", "149 kcal / 100 g"],
      ["Carbohydrate", "33 g / 100 g"],
      ["Fibre", "2.1 g / 100 g"],
      ["Key compound", "Allicin forms when chopped"]
    ],
    benefits: [
      ["Adds flavour to meals", "Garlic can help create satisfying dishes with less reliance on excess salt."],
      ["Contains sulphur compounds", "Compounds formed when garlic is crushed have been widely studied."],
      ["Some blood-pressure research", "Supplement studies suggest possible modest effects in some groups, but results are not a substitute for treatment."]
    ],
    risks: [
      ["Digestive symptoms", "Garlic can cause gas, reflux or abdominal discomfort, especially in larger amounts."],
      ["Bleeding considerations", "Concentrated garlic supplements may affect bleeding risk or interact with medicines."],
      ["Allergy can occur", "Avoid garlic if you have a known allergy and seek medical guidance for reactions."]
    ],
    how: "Crush or chop garlic and let it stand briefly before cooking if desired. Use it in sauces, vegetables, soups and marinades.",
    evidence: "Evidence for garlic supplements and health outcomes is variable. Normal food use should not be confused with supplement dosing.",
    sourceNote: "Starter guide. Add references and professional review before publication."
  },
  {
    slug: "oats",
    name: "Oats",
    category: "Grains",
    tagline: "A versatile whole grain and source of beta-glucan fibre.",
    image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=900&q=85",
    intro: "Oats are whole grains commonly eaten as porridge, muesli and baked goods. They provide carbohydrates, fibre and a soluble fibre called beta-glucan.",
    nutrition: [
      ["Energy", "389 kcal / 100 g dry"],
      ["Protein", "16.9 g / 100 g"],
      ["Fibre", "10.6 g / 100 g"],
      ["Notable fibre", "Beta-glucan"]
    ],
    benefits: [
      ["Source of soluble fibre", "Oat beta-glucan can help support healthy blood cholesterol levels when eaten as part of an appropriate diet."],
      ["Can support fullness", "Fibre-rich foods may help meals feel more satisfying."],
      ["Easy to use", "Oats work in breakfasts, baking, savoury patties and homemade snacks."]
    ],
    risks: [
      ["Check for gluten cross-contact", "People with coeliac disease should choose oats labelled gluten-free and follow clinical advice."],
      ["Added sugar can change the picture", "Flavoured instant oat products may contain significant added sugar."],
      ["Increase fibre gradually", "A sudden increase in fibre may cause bloating or gas; drink enough fluids."]
    ],
    how: "Try plain rolled or steel-cut oats with fruit, nuts or yoghurt. Check labels on flavoured products and choose certified gluten-free oats if medically required.",
    evidence: "The cholesterol-lowering effect of oat beta-glucan is among the better-established food-fibre findings, within the context of an overall diet.",
    sourceNote: "Starter guide. Check current dietary and coeliac guidance before publishing."
  },
  {
    slug: "dark-chocolate",
    name: "Dark Chocolate",
    category: "Snacks",
    tagline: "Cocoa-rich chocolate with a naturally bittersweet taste.",
    image: "https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=900&q=85",
    intro: "Dark chocolate is made from cocoa solids, cocoa butter and usually some sugar. The proportion of cocoa and the amount of sugar vary by product.", nutrition: [["Energy", "Varies by brand"], ["Cocoa solids", "Varies by product"], ["Minerals", "May contain iron & magnesium"], ["Sugar", "Check the label"]], benefits: [["Cocoa contains flavanols", "Cocoa flavanols have been studied for effects on blood-vessel function."], ["Can be enjoyed mindfully", "A small portion can fit into an overall balanced eating pattern."], ["Product composition matters", "Cocoa percentage alone does not tell the whole nutrition story; check sugar and portion size."]], risks: [["Energy-dense food", "Large portions can add substantial calories and saturated fat."], ["May contain caffeine and theobromine", "Sensitive people may notice effects, particularly when eating it late in the day."], ["Can trigger individual symptoms", "Some people report reflux, migraine triggers or skin concerns; responses vary."]], how: "Enjoy a modest portion and compare labels for cocoa content, sugar and serving size. It is a treat, not a required health food.", evidence: "Research on cocoa flavanols does not mean all dark chocolate products provide proven health benefits. Product composition and dose matter.", sourceNote: "Starter guide. Do not make disease-prevention claims without strong, current evidence."
  },
  {
    slug: "almonds",
    name: "Almonds",
    category: "Seeds & Nuts",
    tagline: "Crunchy tree nuts that provide fibre, protein and unsaturated fats.",
    image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=85",
    intro: "Almonds are edible seeds from the almond tree. They can be eaten whole, sliced, ground into flour or blended into nut butter.",
    nutrition: [
      ["Energy", "579 kcal / 100 g"],
      ["Protein", "21.2 g / 100 g"],
      ["Fibre", "12.5 g / 100 g"],
      ["Fat", "Mostly unsaturated"]
    ],
    benefits: [
      ["Provide unsaturated fats", "Almonds contain mostly unsaturated fats, which can fit into heart-healthy dietary patterns."],
      ["Source of fibre and protein", "These nutrients contribute to fullness and make almonds a satisfying snack."],
      ["Contain vitamin E", "Almonds are a notable food source of vitamin E."]
    ],
    risks: [
      ["Tree-nut allergy", "Almonds can cause serious allergic reactions in people with tree-nut allergy."],
      ["Energy dense", "Portion size matters because nuts are calorie dense."],
      ["Choking risk for young children", "Whole nuts may be unsafe for very young children; use age-appropriate forms."]
    ],
    how: "Enjoy a small handful, add chopped almonds to porridge or salads, or use smooth almond butter. Choose unsalted varieties more often.",
    evidence: "Evidence supports nuts as part of healthy dietary patterns, but no single nut prevents or treats disease.",
    sourceNote: "Starter guide. Verify nutrition values with a consistent food-composition database."
  }
];
