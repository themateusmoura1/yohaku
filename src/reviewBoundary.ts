export function reviewFixturesEnabled(isDevelopment: boolean, envValue: string | undefined) {
  return isDevelopment && envValue === '1';
}

export const REVIEW_FIXTURES = reviewFixturesEnabled(typeof __DEV__ !== 'undefined' && __DEV__, process.env.EXPO_PUBLIC_REVIEW_FIXTURES);
