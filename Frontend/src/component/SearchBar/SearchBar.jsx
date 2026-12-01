import { useState } from "react";

export default function SearchBar({ initialValue = "", onSearch }) {
  const [query, setQuery] = useState(initialValue);

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(query.trim());
  }

  return (
    <form className="ut-search" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search listings"
        aria-label="Search listings"
      />
      <button type="submit">Search</button>
    </form>
  );
}
