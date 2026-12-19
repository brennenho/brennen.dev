import { SITE_URL } from "@/lib/site";
import type { Tweet } from "react-tweet/api";

const id = "2017000862326149516";
const text =
  "Messing around in Figma as I reimagine my personal site (again)\n\nNot totally sold on the Notion theming yet";
const photoUrl = "https://t.co/ftkmtUvMXY";
const size = { w: 3024, h: 1964, resize: "fit" };

const newBeginningsImage = "/img/musings/new-beginnings-tweet.png";

const newBeginningsTweet = {
  __typename: "Tweet",
  id_str: id,
  created_at: "2026-01-29T22:24:14.299Z",
  lang: "en",
  text: `${text} ${photoUrl}`,
  display_text_range: [0, text.length],
  user: {
    id_str: "1898593431452356608",
    name: "Brennen Ho",
    screen_name: "brennenho_",
    profile_image_url_https: "/img/musings/brennenho-avatar.jpg",
    profile_image_shape: "Circle",
    verified: false,
    is_blue_verified: false,
  },
  favorite_count: 4,
  conversation_count: 0,
  news_action_type: "conversation",
  isEdited: false,
  isStaleEdit: false,
  edit_control: {
    edit_tweet_ids: [id],
    editable_until_msecs: "1769729054299",
    is_edit_eligible: false,
    edits_remaining: "0",
  },
  mediaDetails: [
    {
      type: "photo",
      media_url_https: `${SITE_URL}${newBeginningsImage}`,
      ext_alt_text:
        "Figma mockup of Brennen’s Notion-inspired homepage in dark mode, with a dotted mountain banner and a sidebar of musings.",
      original_info: { width: size.w, height: size.h, focus_rects: [] },
      sizes: { large: size, medium: size, small: size, thumb: size },
      ext_media_availability: { status: "Available" },
      ext_media_color: { palette: [] },
      url: photoUrl,
      display_url: "pic.x.com/ftkmtUvMXY",
      expanded_url: `https://x.com/brennenho_/status/${id}/photo/1`,
      indices: [text.length + 1, text.length + 1 + photoUrl.length],
    },
  ],
} satisfies Tweet;

export const localTweets = new Map([
  [
    newBeginningsTweet.id_str,
    { tweet: newBeginningsTweet, image: newBeginningsImage },
  ],
]);
