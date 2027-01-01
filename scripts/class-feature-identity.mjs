import { addonEntry } from './addon-content.mjs';

/** The SRD identifier of a class feature; an addon tells which of its own stands for which. The stored item keeps its own. */
export function classFeatureIdentifier(data = {}) {
  return addonEntry('featureIdentifiers', `${data.classIdentifier}:${data.identifier}`) || data.identifier;
}

/** Use on read paths. Resource writes must continue spreading the original item data. */
export function classFeatureData(data = {}) {
  const identifier = classFeatureIdentifier(data);
  return identifier === data.identifier ? data : { ...data, identifier };
}
