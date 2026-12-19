import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import { Tweet } from "./tweet";

it("renders the New Beginnings tweet with local images and the original link", () => {
  const url = "https://x.com/brennenho_/status/2017000862326149516";
  const html = renderToStaticMarkup(<Tweet url={url} />);

  expect(html).toContain("Messing around in Figma");
  expect(html).toContain(`href="${url}"`);
  expect(html).toContain('src="/img/musings/brennenho-avatar.jpg"');
  expect(html).toContain(
    encodeURIComponent("/img/musings/new-beginnings-tweet.png"),
  );
  expect(html).not.toContain("twimg.com");
});
