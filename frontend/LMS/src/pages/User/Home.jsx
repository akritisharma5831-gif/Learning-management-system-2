// Home.jsx - Fixed logic
import CourseSection from "@/components/CourseSection";
import SearchResult from "@/components/SearchResult";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [SearchInput, setSearchInput] = useState(urlSearch);
  const [ActiveSearch, setActiveSearch] = useState(urlSearch);

  useEffect(() => {
    if (urlSearch !== ActiveSearch) {
      setSearchInput(urlSearch);
      setActiveSearch(urlSearch);
    }
  }, [urlSearch]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    setActiveSearch(SearchInput);
    if (SearchInput) {
      setSearchParams({ search: SearchInput });
    } else {
      setSearchParams({});
    }
  };

  const resetFilter = () => {
    setSearchInput("");
    setActiveSearch("");
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <SearchResult
        SearchInput={SearchInput}
        setSearchInput={setSearchInput}
        handleSubmit={handleSubmit}
        onReset={resetFilter}
        hasActiveSearch={!!ActiveSearch} // ✅ Fixed: ActiveSearch not SearchInput
      />
      <CourseSection ActiveSearch={ActiveSearch} />
    </div>
  );
};

export default Home;
