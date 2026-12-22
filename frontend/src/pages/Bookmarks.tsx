import { observeSwipeTexture } from "../styles/observeSwipeTexture";
import { Sketch } from "../components/Sketch";
import { useOutletContext } from "react-router";
import type { Theme } from "../api/user.api";
import { NewsFeed } from '../components/NewsFeed';

export function Bookmarks() {
  const theme = useOutletContext<Theme>();
  const midnight = theme === "Midnight";
  return <>
    <h1 ref={theme === "Swipe" ? observeSwipeTexture : undefined}>{theme === "Swipe" ? <> For another moment. <Sketch kind="bookmark" size={70} /></> : midnight ? "Saved for later." : "Bookmarks"}{midnight && <small>Return to the stories you bookmarked.</small>}</h1>
    <NewsFeed collection="bookmarks" />
  </>;
}
