import { useOutletContext } from "react-router";
import type { Theme } from "../api/user.api";
import { Link, useParams } from 'react-router';
import { categories } from '../api/news.api';
import { NewsFeed } from '../components/NewsFeed';

export function Category() {
  const midnight = useOutletContext<Theme>() === "Midnight";
  const { category } = useParams();
  const selected = categories.find(name => name.toLowerCase() === category?.toLowerCase());
  if (!selected) return <>
    <h1>Category not found</h1>
    <Link to="/home">Browse all stories</Link>
  </>;

  return <>
    <h1 data-category={selected}>{midnight ? selected : selected}{midnight && <small>The latest stories in this section.</small>}</h1>
    <NewsFeed category={selected} />
  </>;
}
