const MONAD_TWITTER_LOGO_URL = "https://pbs.twimg.com/profile_images/1945153889881243648/CehOdEnT_400x400.jpg";
const MONAD_LOGO_SRC = "/logos/monad.png";

export function getNormalizedLogoSrc(src: string): string {
  const trimmed = src.trim();
  return trimmed === MONAD_TWITTER_LOGO_URL ? MONAD_LOGO_SRC : trimmed;
}
