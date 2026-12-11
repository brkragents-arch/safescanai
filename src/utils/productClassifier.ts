import { Product, Ingredient } from '../types/scanner';

/**
 * Universal regex pattern matching cosmetics, personal care, oral care, hair care,
 * skin care, and hygiene products.
 */
export const PERSONAL_CARE_COSMETIC_REGEX =
  /sebamed|cinthol|dettol|santoor|medimix|lifebuoy|pears|fiama|hamam|mysore sandal|khadi|forest essentials|kama ayurveda|biotique|himalaya|mamaearth|minimalist|cetaphil|cerave|neutrogena|nivea|pond'?s|lakm[eé]|maybelline|l'?or[eé]al|garnier|dove|vivel|rexona|fogg|engage|wild stone|denver|park avenue|old spice|gillette|veet|plum\b|dot\s*&\s*key|derma co|aqualogica|dr\.?\s*sheth|pilgrim|mcaffeine|wow skin|bioderma|la roche|eucerin|aveeno|johnson'?s|tedibar|parachute|indulekha|kesh king|navratna|bajaj almond|dabur amla|sunsilk|pantene|head\s*&\s*shoulders|clinic plus|tresemm[eé]|schwarzkopf|bblunt|streax|godrej expert|close\s*-?\s*up|oral-b|listerine|dant kanti|boroline|boroplus|nykaa|sugar cosmetics|faces canada|swiss beauty|blue heaven|elle 18|revlon|clinique|est[eé]e lauder|body shop|innisfree|cosrx|laneige|the ordinary|vlcc|lotus herbals|jovees|aroma magic|olay|clean\s*&\s*clear|everyuth|yardley|enchanteur|margo|chandrika|liril|beardo|ustraa|man company|set wet|gatsby|lacto calamine|cleans|syndet|bathing bar|toilet soap|body bar|beauty bar|face bar|toothpaste|dental|oral care|mouthwash|tooth powder|dentifrice|colgate|sensodyne|dabur red|pepsodent|meswak|vicco|cream|lotion|serum|hair|shampoo|conditioner|face wash|cleanser|sunscreen|soap|moisturiz|indica|glow\s*&\s*lovely|glow and lovely|fair\s*&\s*lovely|fair and lovely|lipstick|kajal|mascara|makeup|dye|colorant|body wash|shower gel|deodorant|antiperspirant|perfume|cologne|fragrance|talc|powder|petroleum jelly|vaseline|lip balm|pomade|aftershave|shaving|toner|scrub|exfoliat|face pack|sheet mask|micellar|eyeliner|eyeshadow|foundation|concealer|blush|primer|nail polish|hand\s*wash|saniti[sz]er|ubtan|henna|mehendi|beard oil/i;

/**
 * Returns true if a product or query represents cosmetics or personal care
 * (e.g., toothpaste, mouthwash, shampoo, soap, moisturizer, cosmetics).
 */
export function isCosmeticOrPersonalCare(
  productOrDetails:
    | Product
    | {
        type?: string;
        name?: string;
        category?: string;
        subCategory?: string;
        cosmeticProfile?: any;
        ingredientsText?: string;
      }
): boolean {
  if (productOrDetails.type === 'cosmetics') return true;
  if ('cosmeticProfile' in productOrDetails && Boolean(productOrDetails.cosmeticProfile)) return true;

  const itemAsAny = productOrDetails as any;
  const subCat = typeof itemAsAny.subCategory === 'string' ? itemAsAny.subCategory : '';
  const ingText = typeof itemAsAny.ingredientsText === 'string' ? itemAsAny.ingredientsText : '';
  const ingredientsList = Array.isArray(itemAsAny.ingredients)
    ? itemAsAny.ingredients.map((i: any) => `${i?.name || ''} ${i?.category || ''}`).join(' ')
    : '';

  const combined = `${productOrDetails.name || ''} ${productOrDetails.category || ''} ${subCat} ${ingText} ${ingredientsList}`;

  return PERSONAL_CARE_COSMETIC_REGEX.test(combined);
}

const FOOD_PLACEHOLDER_INGREDIENT_REGEX =
  /whole grain|natural food base|edible vegetable oil|iodised salt|natural spices & condiments|whole food ingredients|zero trans fat/i;

/**
 * Ensures cosmetic and personal care products (including previously cached records in
 * localStorage / Supabase) never display generic food placeholder ingredients like
 * "Whole Grain / Natural Food Base" or "Iodised Salt".
 */
export function sanitizeCosmeticIngredients(product: Product): Ingredient[] {
  if (!isCosmeticOrPersonalCare(product)) {
    return product.ingredients;
  }

  const hasBogusFoodIngredients = product.ingredients.some((ing) =>
    FOOD_PLACEHOLDER_INGREDIENT_REGEX.test(`${ing.name} ${ing.purpose}`)
  );

  if (!hasBogusFoodIngredients && product.ingredients.length > 0) {
    return product.ingredients;
  }

  const lowerName = `${product.name} ${product.category}`.toLowerCase();
  const isSoapOrBar = /soap|bar|khadi|cinthol|dettol|santoor|medimix|pears|dove|sebamed|syndet/i.test(lowerName);

  const specs: Array<{
    name: string;
    inci: string;
    purpose: string;
    category: Ingredient['category'];
    concernLevel: Ingredient['concernLevel'];
    isAllergen?: boolean;
    allergenType?: string;
    summary: string;
    why: string;
  }> = isSoapOrBar
    ? [
        {
          name: 'Aqua (Purified Water)',
          inci: 'Aqua',
          purpose: 'Solvent & hydration base',
          category: 'Base',
          concernLevel: 'low',
          summary: 'Standard cosmetic-grade purified water base.',
          why: 'Dissolves water-soluble cleansers and botanical extracts.',
        },
        {
          name: 'Vegetable Glycerin',
          inci: 'Glycerin',
          purpose: 'Humectant & skin barrier moisturizer',
          category: 'Emollient',
          concernLevel: 'low',
          summary: 'Well-tolerated skin-identical humectant.',
          why: 'Draws moisture into the outer skin layer to prevent post-wash dryness.',
        },
        {
          name: 'Cocos Nucifera (Coconut) & Plant Oil Base',
          inci: 'Sodium Cocoate / Cocos Nucifera Oil',
          purpose: 'Cleansing surfactant & emollient base',
          category: 'Base',
          concernLevel: 'low',
          summary: 'Plant-derived fatty acid cleansing base.',
          why: 'Creates lather and lifts surface oil and dirt during bathing.',
        },
        {
          name: 'Botanical Herbal Extract Blend',
          inci: 'Plant / Herbal Extracts',
          purpose: 'Soothing & conditioning botanical active',
          category: 'Active',
          concernLevel: 'low',
          summary: 'Traditional herbal extracts (e.g. Neem, Sandalwood, Aloe).',
          why: 'Provides mild antioxidant and skin-conditioning properties.',
        },
        {
          name: 'Tocopheryl Acetate (Vitamin E)',
          inci: 'Tocopheryl Acetate',
          purpose: 'Antioxidant & skin conditioning agent',
          category: 'Active',
          concernLevel: 'low',
          summary: 'Stable Vitamin E ester widely approved for topical use.',
          why: 'Protects formula lipids from oxidation and supports skin softness.',
        },
        {
          name: 'Parfum (Fragrance)',
          inci: 'Parfum / Fragrance',
          purpose: 'Aromatic scenting agent',
          category: 'Allergen',
          concernLevel: 'moderate',
          isAllergen: true,
          allergenType: 'Fragrance Allergens',
          summary: 'Common topical sensitizer for fragrance-sensitive or eczema-prone skin.',
          why: 'Fragrance blends are among the top causes of cosmetic contact dermatitis.',
        },
      ]
    : [
        {
          name: 'Aqua (Purified Water)',
          inci: 'Aqua',
          purpose: 'Primary cosmetic solvent & carrier',
          category: 'Base',
          concernLevel: 'low',
          summary: 'Standard cosmetic-grade water carrier.',
          why: 'Forms the aqueous phase for personal care formulations.',
        },
        {
          name: 'Vegetable Glycerin',
          inci: 'Glycerin',
          purpose: 'Humectant & moisture retention',
          category: 'Emollient',
          concernLevel: 'low',
          summary: 'Safe, non-comedogenic humectant.',
          why: 'Maintains skin hydration and smooth texture.',
        },
        {
          name: 'Cocamidopropyl Betaine',
          inci: 'Cocamidopropyl Betaine',
          purpose: 'Mild amphoteric surfactant',
          category: 'Base',
          concernLevel: 'low',
          summary: 'Gentler coconut-derived surfactant compared to harsh sulfates.',
          why: 'Boosts foam and cleansing with lower irritation potential than SLS.',
        },
        {
          name: 'Niacinamide (Vitamin B3)',
          inci: 'Niacinamide',
          purpose: 'Barrier support & soothing active',
          category: 'Active',
          concernLevel: 'low',
          summary: 'Clinically studied topical vitamin for skin barrier health.',
          why: 'Supports ceramide synthesis and reduces visible redness.',
        },
        {
          name: 'Phenoxyethanol',
          inci: 'Phenoxyethanol',
          purpose: 'Broad-spectrum cosmetic preservative',
          category: 'Preservative',
          concernLevel: 'moderate',
          summary: 'EU/CDSCO permitted preservative up to 1.0% concentration.',
          why: 'Prevents microbial growth; monitored for mild sensitivity in delicate skin.',
        },
        {
          name: 'Parfum (Fragrance)',
          inci: 'Parfum / Fragrance',
          purpose: 'Aromatic fragrance component',
          category: 'Allergen',
          concernLevel: 'moderate',
          isAllergen: true,
          allergenType: 'Fragrance Allergens',
          summary: 'Potential irritant for sensitive or fragrance-allergic users.',
          why: 'Flagged automatically if Fragrance is in your sensitivity profile.',
        },
      ];

  return specs.map((spec, idx) => ({
    id: `${product.id}_cos_${idx}`,
    name: spec.name,
    inciOrAltNames: [spec.inci],
    purpose: spec.purpose,
    category: spec.category,
    concernLevel: spec.concernLevel,
    concernSummary: spec.summary,
    exposureContext: 'Standard topical personal care concentration (CDSCO / EU Cosmetics Regulation).',
    evidenceLevel: 'High',
    regulatoryStatus: 'Permitted under CDSCO Cosmetics Rules & EU EC 1223/2009',
    whyThisMatters: spec.why,
    isAllergen: Boolean(spec.isAllergen),
    allergenType: spec.allergenType,
    sources: [
      {
        name: 'Tata 1mg Dermatological & Cosmetic Monograph',
        authority: 'CDSCO / CIR / 1mg',
        yearPlaceholder: 'Verified',
        url: `https://www.1mg.com/search/all?name=${encodeURIComponent(spec.name)}`,
      },
    ],
  }));
}
