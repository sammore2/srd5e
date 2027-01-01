// Subclass features. The SRD pack stores them as plain class features with no subclass marker, so
// they are matched here by the SRD subclass table; rows the pack lacks come from the SRD text itself.
// An addon tells which features belong to its own subclasses (addon-content.mjs).
import { SUBCLASS_FEATURES } from './subclass-features-data.mjs';
import { addonEntry } from './addon-content.mjs';
import { classFeatureIdentifier } from './class-feature-identity.mjs';

const SRD = 'SRD 5.2 (CC-BY-4.0)';
const normalize = (value) => String(value || '').trim().toLocaleLowerCase();
export const subclassSlug = (value) => normalize(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dataOf = (item) => item?.system || item?.data || {};

function addonSubclassFeatureGrants(classIdentifier, subclassName, toLevel, existingItems, packEntries) {
  const key = `${classIdentifier}:${subclassSlug(subclassName)}`;
  const identifiers = addonEntry('subclassFeatures', key);
  if (!identifiers) return [];
  const owned = existingItems.map(dataOf).filter((data) => data.classIdentifier === classIdentifier);
  return packEntries
    .filter(({ data = {} }) => data.source && data.source !== SRD && identifiers.includes(classFeatureIdentifier(data))
      // A pack may file a feature under another class; its addon says which.
      && (data.classIdentifier === classIdentifier || addonEntry('misfiledFeatures', data.identifier))
      && Number(data.levelGained) <= Number(toLevel)
      && !owned.some((item) => classFeatureIdentifier(item) === classFeatureIdentifier(data)
        && Number(item.levelGained) === Number(data.levelGained)))
    .sort((left, right) => Number(left.data.levelGained) - Number(right.data.levelGained))
    .map((entry) => ({ name: entry.name, imgUrl: entry.imgUrl || '',
      data: { ...entry.data, classIdentifier, subclassName, subclassFeature: true } }));
}

/**
 * Feature items to create for a subclass up to `toLevel`. Earlier levels are
 * included so characters that took the subclass before this existed catch up.
 */
export function subclassFeatureGrants(classIdentifier, subclassName, toLevel, existingItems = [], packEntries = []) {
  const subclass = normalize(subclassName);
  if (!subclass) return [];
  const srdRows = SUBCLASS_FEATURES
    .filter((row) => row.classIdentifier === classIdentifier && normalize(row.subclassName) === subclass);
  if (!srdRows.length) return addonSubclassFeatureGrants(classIdentifier, subclassName, toLevel, existingItems, packEntries);
  return srdRows
    .filter((row) => row.levelGained <= Number(toLevel))
    .filter((row) => !existingItems.some((item) => normalize(item.name) === normalize(row.name)
      && [undefined, '', classIdentifier].includes(dataOf(item).classIdentifier)))
    .map((row) => {
      const pack = packEntries.find((entry) => normalize(entry.name) === normalize(row.name)
        && entry.data?.classIdentifier === classIdentifier && Number(entry.data?.levelGained) === row.levelGained);
      return {
        name: row.name,
        imgUrl: pack?.imgUrl || '',
        data: {
          ...(pack?.data || { identifier: row.identifier, description: row.description, source: SRD,
            weight: 0, quantity: 1, rarity: 'common', attunement: 'none' }),
          classIdentifier, levelGained: row.levelGained, subclassName: row.subclassName, subclassFeature: true,
        },
      };
    });
}
