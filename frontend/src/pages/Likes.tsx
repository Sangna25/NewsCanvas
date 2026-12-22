import { Sketch } from "../components/Sketch";
import { useOutletContext } from "react-router";
import type { Theme } from "../api/user.api";
import { NewsFeed } from '../components/NewsFeed';

export function Likes() {
  const theme = useOutletContext<Theme>();
  const midnight = theme === "Midnight";
  return <>
    <h1>{theme === "Swipe" ? <> Stories you love. <Sketch kind="heart" size={70} /></> : midnight ? "Stories you love." : "Likes"}{midnight && <small>Your collection of liked stories.</small>}</h1>
    <NewsFeed collection="likes" />
  </>;
}
