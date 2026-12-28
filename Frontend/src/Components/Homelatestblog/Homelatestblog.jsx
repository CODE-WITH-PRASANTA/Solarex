
import React, { useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  UserRound,
  Sun,
  Leaf,
  BookOpen,
  TrendingUp,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./Homelatestblog.css";

const blogPosts = [
  {
    id: 1,
    category: "SOLAR ENERGY",
    date: "December 04, 2026",
    readTime: "6 min read",
    title: "Why Solar Energy Is Becoming the Future of Indian Homes",
    description:
      "Discover how solar energy is transforming modern Indian homes, reducing electricity expenses and creating a cleaner, more sustainable future.",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=90",
    author: "SageOdisha Team",
    featured: true,
  },
  {
    id: 2,
    category: "INSTALLATION",
    date: "November 28, 2026",
    readTime: "5 min read",
    title: "A Complete Guide to Solarex rooftop Solar Panel Installation",
    description:
      "Everything you need to know about choosing solar panels, understanding installation requirements and starting your solar journey.",
    image:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=900&q=85",
    author: "Solar Experts",
  },
  {
    id: 3,
    category: "TECHNOLOGY",
    date: "November 21, 2026",
    readTime: "7 min read",
    title: "How Solarex Smart Solar Technology Is Changing Energy Consumption",
    description:
      "Explore modern solar inverters, intelligent energy monitoring and advanced solutions that make renewable energy smarter.",
    image:
      "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=900&q=85",
    author: "SageOdisha Team",
  },
  {
    id: 4,
    category: "MAINTENANCE",
    date: "November 15, 2026",
    readTime: "4 min read",
    title: "Simple Ways to Keep Your Solar Panels Performing at Their Best",
    description:
      "Learn practical solar panel cleaning and maintenance tips to help keep your solar power system performing efficiently.",
    image:
      "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=900&q=85",
    author: "Maintenance Team",
  },
];

const Homelatestblog = () => {
  useEffect(() => {
    const elements = document.querySelectorAll(".homeblog-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("homeblog-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="home-latest-blog">

      {/* Decorative Elements */}
      <div className="homeblog-decoration homeblog-decoration-one">
        <Leaf />
      </div>

      <div className="homeblog-decoration homeblog-decoration-two">
        <Sun />
      </div>

      <div className="homeblog-container">

        {/* SECTION HEADER */}

        <div className="homeblog-header homeblog-reveal">

          <div className="homeblog-header-content">

            <span className="homeblog-label">
              <BookOpen size={15} />
              OUR LATEST INSIGHTS
            </span>

            <h2>
              Ideas That Inspire.
              <br />
              <span>Knowledge That Powers.</span>
            </h2>

            <p>
              Stay informed with the latest solar innovations,
              expert insights and practical knowledge to help
              you make smarter energy decisions.
            </p>

          </div>

          <div className="homeblog-header-decoration">
            <div className="homeblog-decoration-circle">
              <TrendingUp size={33} />
            </div>

            <span>Explore. Learn. Grow.</span>
          </div>

        </div>

        {/* FEATURED BLOG */}

        <div className="homeblog-featured homeblog-reveal">

          <div className="homeblog-featured-image">

            <img
              src={blogPosts[0].image}
              alt={blogPosts[0].title}
              loading="lazy"
            />

            <span className="homeblog-featured-badge">
              <Sun size={14} />
              FEATURED ARTICLE
            </span>

          </div>

          <div className="homeblog-featured-content">

            <div className="homeblog-meta">
              <span className="homeblog-category">
                {blogPosts[0].category}
              </span>

              <span>
                <CalendarDays size={14} />
                {blogPosts[0].date}
              </span>
            </div>

            <h3>{blogPosts[0].title}</h3>

            <p>{blogPosts[0].description}</p>

            <div className="homeblog-author-row">

              <div className="homeblog-author">
                <span className="homeblog-author-icon">
                  <UserRound size={17} />
                </span>

                <div>
                  <strong>{blogPosts[0].author}</strong>
                  <small>
                    <Clock3 size={12} />
                    {blogPosts[0].readTime}
                  </small>
                </div>
              </div>

              <Link
                to="/blog-details"
                className="homeblog-read-featured"
                aria-label="Read featured blog"
              >
                <ArrowUpRight size={21} />
              </Link>

            </div>

          </div>

        </div>

        {/* LATEST BLOG HEADING */}

        <div className="homeblog-list-heading homeblog-reveal">

          <div>
            <span className="homeblog-small-label">
              FRESH FROM OUR JOURNAL
            </span>

            <h3>
              Latest <span>Articles</span>
            </h3>
          </div>

          <Link to="/blog" className="homeblog-view-all">
            View All Articles
            <ArrowRight size={17} />
          </Link>

        </div>

        {/* BLOG CARDS */}

        <div className="homeblog-grid">

          {blogPosts.slice(1).map((post, index) => (

            <article
              className="homeblog-card homeblog-reveal"
              key={post.id}
              style={{
                transitionDelay: `${index * 120}ms`,
              }}
            >

              <Link
                to="/blog-details"
                className="homeblog-card-image"
                aria-label={`Read ${post.title}`}
              >

                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                />

                <span className="homeblog-card-category">
                  {post.category}
                </span>

                <span className="homeblog-card-arrow">
                  <ArrowUpRight size={20} />
                </span>

              </Link>

              <div className="homeblog-card-content">

                <div className="homeblog-card-meta">
                  <span>
                    <CalendarDays size={13} />
                    {post.date}
                  </span>

                  <span>
                    <Clock3 size={13} />
                    {post.readTime}
                  </span>
                </div>

                <Link
                  to="/blog-details"
                  className="homeblog-card-title"
                >
                  {post.title}
                </Link>

                <p>{post.description}</p>

                <div className="homeblog-card-footer">

                  <span className="homeblog-card-author">
                    <UserRound size={15} />
                    {post.author}
                  </span>

                  <Link
                    to="/blog-details"
                    className="homeblog-read-more"
                  >
                    Read Article
                    <ArrowRight size={15} />
                  </Link>

                </div>

              </div>

            </article>

          ))}

        </div>

        {/* BOTTOM CTA */}

        <div className="homeblog-bottom homeblog-reveal">

          <div className="homeblog-bottom-icon">
            <Sun size={27} />
          </div>

          <div className="homeblog-bottom-text">
            <h3>
              Want to Discover More About <span>Solar Energy?</span>
            </h3>

            <p>
              Explore our complete collection of articles,
              expert advice and renewable energy insights.
            </p>
          </div>

          <Link to="/blog" className="homeblog-bottom-button">
            Explore All Blogs
            <ArrowUpRight size={18} />
          </Link>

        </div>

      </div>
    </section>
  );
};

export default Homelatestblog;
