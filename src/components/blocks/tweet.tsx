import { localTweets } from "@/content/tweets";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { EmbeddedTweet, Tweet as LiveTweet } from "react-tweet";

type TweetProps = {
  className?: string;
  id?: string;
  url?: string;
};

function getTweetId({ id, url }: Pick<TweetProps, "id" | "url">) {
  if (id) return id;

  return url?.match(/\/status(?:es)?\/(?<id>\d+)/)?.groups?.id;
}

export function Tweet({ className, id, url }: TweetProps) {
  const tweetId = getTweetId({ id, url });

  if (!tweetId) return null;

  const local = localTweets.get(tweetId);

  return (
    <figure className={cn("my-3 flex justify-center", className)}>
      <div className="w-full max-w-[440px]">
        {local ? (
          <EmbeddedTweet
            tweet={local.tweet}
            components={{
              // react-tweet rewrites photo URLs for X's CDN. Keep the local path intact.
              MediaImg: ({ alt, className, draggable }) => (
                <Image
                  src={local.image}
                  alt={alt}
                  className={className}
                  draggable={draggable}
                  fill
                  sizes="(max-width: 480px) 100vw, 406px"
                />
              ),
            }}
          />
        ) : (
          <LiveTweet id={tweetId} />
        )}
      </div>
    </figure>
  );
}
