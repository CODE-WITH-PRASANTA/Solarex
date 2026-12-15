
import React, { useEffect, useMemo, useState } from "react";
import Blogmg1 from '../../assets/Blog1stimg.webp'
import BlogImg2 from '../../assets/BlogImg2.webp'
import  BlogImg3 from '../../assets/Blogimg3.webp'
import  BlogImg4 from '../../assets/Blogimg4.webp'
import "./BlogMain.css";

const blogData = [
  {
    id: 1,
    title: "Rooftop Solar Installation in Dhenkanal,Odisha – A Greener Future",
    date: "15 Nov 2026",
    category: "Solar Projects",
    description:
      "As the world moves towards clean and sustainable energy, rooftop solar installation is becoming a popular choice in Dhenkanal,Odisha .",
    image:
      Blogmg1,
    readTime: "5 min read",
  },
  {
    id: 2,
    title: "Our 1 MW Solar Farm Project Successfully Completed",
    date: "10 Nov 2026",
    category: "Solar Projects",
    description:
      "A milestone achievement in renewable energy with a 1 MW solar power plant, delivering sustainable electricity and long-term value.",
    image:
      BlogImg2,
    readTime: "6 min read",
  },
  {
    id: 3,
    title: "Top 5 Benefits of Solar Energy for Your Business",
    date: "05 Nov 2026",
    category: "Solar Tips",
    description:
      "Switch to solar and enjoy long-term savings, energy independence and more. Discover why businesses are choosing solar power.",
    image:
      BlogImg3,
    readTime: "4 min read",
  },
  {
    id: 4,
    title: "India's Solar Growth Reaches New Heights",
    date: "28 Oct 2026",
    category: "Industry News",
    description:
      "India continues to accelerate its renewable energy journey with ambitious solar initiatives and expanding clean energy infrastructure.",
    image:
      BlogImg4,
    readTime: "7 min read",
  },
  {
    id: 5,
    title: "Benefits of Solar Energy Today",
    date: "20 Oct 2026",
    category: "Green Energy",
    description:
      "Explore how clean solar energy can reduce carbon emissions, lower electricity costs and create a greener future for everyone.",
    image:
      "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=1000&auto=format&fit=crop&q=85",
    readTime: "5 min read",
  },
];

const categories = [
  "Solar Projects",
  "Solar Tips",
  "Industry News",
  "Green Energy",
];

const BlogMain = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // Scroll reveal animation
  useEffect(() => {
    const elements = document.querySelectorAll(
      ".BlogMain-reveal"
    );

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) =>
        element.classList.add("BlogMain-visible")
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("BlogMain-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [activeCategory, searchText, showSearch]);

  // Filter articles
  const filteredBlogs = useMemo(() => {
    return blogData.filter((blog) => {
      const matchesCategory =
        activeCategory === "All" ||
        blog.category === activeCategory;

      const matchesSearch =
        blog.title.toLowerCase().includes(searchText.toLowerCase()) ||
        blog.description.toLowerCase().includes(searchText.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchText]);

  // Category selection
  const handleCategory = (category) => {
    setActiveCategory(category);
  };

  // Recent post navigation
  const handleRecentPost = (id) => {
    const element = document.getElementById(
      `BlogMain-post-${id}`
    );

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  // Search toggle
  const handleSearchToggle = () => {
    setShowSearch((previous) => {
      if (previous) {
        setSearchText("");
      }
      return !previous;
    });
  };

  return (
    <section className="BlogMain">

      {/* Background Decorations */}
      <div className="BlogMain-background-shape BlogMain-shape-one"></div>
      <div className="BlogMain-background-shape BlogMain-shape-two"></div>

      <div className="BlogMain-container">

        {/* Main Content */}
        <main className="BlogMain-main">

          {/* Heading */}
          <div className="BlogMain-heading BlogMain-reveal">

            <span className="BlogMain-subtitle">
              OUR KNOWLEDGE & EXPERTISE
            </span>

            <h1>
              Latest <span>Solar</span> Insights
            </h1>

            <div className="BlogMain-heading-line">
              <span></span>
            </div>

            <p>
              Explore the latest solar projects, renewable energy
              innovations and expert insights for a sustainable future.
            </p>

          </div>

          {/* Toolbar */}
          <div className="BlogMain-toolbar BlogMain-reveal">

            <div className="BlogMain-results">
              <span className="BlogMain-results-dot"></span>

              {activeCategory === "All"
                ? "Latest Articles"
                : activeCategory}
            </div>

            <button
              className={`BlogMain-search-toggle ${
                showSearch ? "BlogMain-search-active" : ""
              }`}
              onClick={handleSearchToggle}
              type="button"
              aria-label="Toggle blog search"
              aria-expanded={showSearch}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                width="18"
                height="18"
              >
                <circle cx="11" cy="11" r="7"></circle>
                <path d="m16 16 4 4"></path>
              </svg>
              Search
            </button>

          </div>

          {/* Search */}
          {showSearch && (
            <div className="BlogMain-search-box">

              <input
                type="search"
                placeholder="Search solar articles..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                aria-label="Search solar articles"
                autoFocus
              />

              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}

            </div>
          )}

          {/* Blog Articles */}
          <div className="BlogMain-list">

            {filteredBlogs.length > 0 ? (
              filteredBlogs.map((blog, index) => (
                <article
                  className="BlogMain-item BlogMain-reveal"
                  id={`BlogMain-post-${blog.id}`}
                  key={blog.id}
                  style={{
                    transitionDelay: `${Math.min(index * 90, 270)}ms`,
                  }}
                >

                  {/* Image */}
                  <div className="BlogMain-image">

                    <img
                      src={blog.image}
                      alt={blog.title}
                      loading={index > 1 ? "lazy" : "eager"}
                    />

                    <span className="BlogMain-image-overlay"></span>

                    <span className="BlogMain-image-category">
                      {blog.category}
                    </span>

                  </div>

                  {/* Content */}
                  <div className="BlogMain-content">

                    <div className="BlogMain-meta">

                      <span className="BlogMain-date">
                        <svg
                          viewBox="0 0 24 24"
                          width="15"
                          height="15"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <rect
                            x="3"
                            y="5"
                            width="18"
                            height="16"
                            rx="2"
                          />
                          <path d="M16 3v4M8 3v4M3 10h18" />
                        </svg>

                        {blog.date}
                      </span>

                      <span className="BlogMain-read-time">
                        {blog.readTime}
                      </span>

                    </div>

                    <h2>{blog.title}</h2>

                    <p>{blog.description}</p>

                    <button
                      type="button"
                      className="BlogMain-read-more"
                      onClick={() => handleRecentPost(blog.id)}
                    >
                      Read More
                      <span>→</span>
                    </button>

                  </div>

                </article>
              ))
            ) : (

              <div className="BlogMain-empty">

                <div className="BlogMain-empty-icon">✦</div>

                <h3>No Articles Found</h3>

                <p>
                  No articles match your current search or category.
                  Try another category or search term.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("All");
                    setSearchText("");
                  }}
                >
                  View All Articles
                </button>

              </div>

            )}

          </div>

        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="BlogMain-sidebar">

          {/* Categories */}
          <div className="BlogMain-sidebar-section BlogMain-reveal">

            <div className="BlogMain-sidebar-title">
              <h3>Categories</h3>
              <span></span>
            </div>

            <div className="BlogMain-category-list">

              <button
                type="button"
                className={`BlogMain-category-item ${
                  activeCategory === "All"
                    ? "BlogMain-category-active"
                    : ""
                }`}
                onClick={() => handleCategory("All")}
                aria-pressed={activeCategory === "All"}
              >
                <span className="BlogMain-category-icon">✦</span>
                <span>All Articles</span>
                <span className="BlogMain-category-arrow">›</span>
              </button>

              {categories.map((category, index) => (
                <button
                  type="button"
                  key={category}
                  className={`BlogMain-category-item ${
                    activeCategory === category
                      ? "BlogMain-category-active"
                      : ""
                  }`}
                  onClick={() => handleCategory(category)}
                  aria-pressed={activeCategory === category}
                >

                  <span className="BlogMain-category-icon">
                    {["☀", "✧", "▦", "♧"][index]}
                  </span>

                  <span>{category}</span>

                  <span className="BlogMain-category-arrow">›</span>

                </button>
              ))}

            </div>

          </div>

          {/* Recent Posts */}
          <div className="BlogMain-sidebar-section BlogMain-recent-section BlogMain-reveal">

            <div className="BlogMain-sidebar-title">
              <h3>Recent Posts</h3>
              <span></span>
            </div>

            <div className="BlogMain-recent-list">

              {blogData.map((blog) => (
                <button
                  type="button"
                  key={blog.id}
                  className="BlogMain-recent-item"
                  onClick={() => handleRecentPost(blog.id)}
                  title={blog.title}
                >

                  <span>{blog.title}</span>

                  <span className="BlogMain-recent-arrow">→</span>

                </button>
              ))}

            </div>

          </div>

          {/* Sidebar Highlight */}
          <div className="BlogMain-sidebar-highlight BlogMain-reveal">

            <div className="BlogMain-highlight-icon">☀</div>

            <span>POWERING A GREENER TOMORROW</span>

            <h3>
              A Brighter Future
              <br />
              Starts With Solar.
            </h3>

            <div className="BlogMain-highlight-line"></div>

            <p>
              Discover innovative solar solutions and make
              a sustainable difference.
            </p>

          </div>

        </aside>

      </div>

    </section>
  );
};

export default BlogMain;
