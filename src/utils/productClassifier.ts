import { Product } from '../types/scanner';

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
