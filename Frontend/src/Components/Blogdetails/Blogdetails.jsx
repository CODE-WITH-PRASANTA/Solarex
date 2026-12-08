
import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";

import BlogdetailsImg2 from "../../assets/Blog-Details1st.webp";
import BlogdetailsImg3 from "../../assets/BlogDetails2nd.webp";

import {
  CalendarDays,
  Clock3,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Sun,
  Zap,
  House,
  Leaf,
  ShieldCheck,
  CheckCircle2,
  Wrench,
  Cpu,
  Lightbulb,
  Settings,
  TrendingUp,
  Droplets,
  Gauge,
  BookOpen,
  Sparkles,
  CircleCheck,
} from "lucide-react";

import "./Blogdetails.css";

const articles = {
  installation: {
    id: "installation",
    category: "INSTALLATION",
    date: "November 28, 2026",
    readTime: "5 min read",
    title: "A Complete Guide to Rooftop Solar Panel Installation",
    subtitle: "Everything you need to know before installing solar panels on your rooftop.",
    excerpt:
      "Thinking about switching to solar energy? Rooftop solar installation is a smart way to generate clean electricity, reduce dependence on conventional power and make better use of your available roof space. Here's everything you should understand before getting started.",
    image: BlogdetailsImg2,
    secondaryImage: BlogdetailsImg3,
    author: "Solar Experts",
    intro:
      "Solar energy is becoming an increasingly practical choice for homeowners and businesses. With a properly planned rooftop system, you can generate electricity directly from sunlight and use renewable energy throughout your property.",
    benefits: [
      { icon: Zap, title: "Lower Bills", text: "Reduce dependence on grid electricity." },
      { icon: House, title: "Energy Freedom", text: "Generate power on your own rooftop." },
      { icon: Leaf, title: "Clean Energy", text: "Choose a more sustainable lifestyle." },
      { icon: TrendingUp, title: "Long-Term Value", text: "Make your property energy-ready." },
    ],
    sections: [
      {
        heading: "1. Understand Your Electricity Requirements",
        paragraphs: [
          "Before choosing a solar system, take a look at your electricity bills and understand how much energy your household or business uses. Your monthly consumption helps determine an appropriate system capacity.",
          "Consider the appliances you use daily, your peak electricity requirements and whether your energy consumption may increase in the future."
        ],
        bullets: [
          "Review your recent electricity bills.",
          "Identify high-consumption appliances.",
          "Consider your daytime electricity usage.",
          "Discuss the appropriate system capacity with a solar professional."
        ]
      },
      {
        heading: "2. Check Your Rooftop Space and Sunlight",
        paragraphs: [
          "A good rooftop installation begins with a proper site assessment. Available roof space, sunlight exposure, shading from nearby buildings and trees, and the roof's structural condition all influence the installation plan.",
          "A professional site inspection helps identify a suitable panel layout and the best possible placement for your solar system."
        ],
        bullets: [
          "Check available rooftop area.",
          "Identify trees and structures that create shade.",
          "Assess roof condition and structural suitability.",
          "Plan panel orientation and placement."
        ]
      },
      {
        heading: "3. Choose the Right Solar Components",
        paragraphs: [
          "A rooftop solar system is made up of several components that work together. Solar panels capture sunlight, an inverter converts the generated electricity into usable power, and mounting structures keep the panels securely positioned.",
          "Choosing suitable, quality components is important for system performance, reliability and long-term maintenance."
        ],
        bullets: [
          "Solar photovoltaic panels.",
          "A compatible solar inverter.",
          "Strong mounting and support structures.",
          "Appropriate cables, protection and electrical equipment."
        ]
      },
      {
        heading: "4. Professional Installation and Connection",
        paragraphs: [
          "Once the system design and components are finalized, the installation team prepares the mounting structure, positions the solar panels and completes the electrical connections.",
          "Testing and commissioning should be completed before the system is put into regular operation. Where applicable, grid connection and approvals must follow the relevant local requirements."
        ],
        bullets: [
          "Mounting structure installation.",
          "Solar panel placement and alignment.",
          "Inverter and electrical connections.",
          "System inspection and commissioning."
        ]
      },
      {
        heading: "5. Monitoring and Regular Maintenance",
        paragraphs: [
          "Your solar journey does not end after installation. Periodic inspections, cleaning when needed and performance monitoring help keep the system operating properly.",
          "Keep an eye on inverter indicators and energy generation. If you notice unusual performance changes, arrange a professional inspection."
        ],
        bullets: [
          "Keep panels reasonably clean.",
          "Monitor energy generation regularly.",
          "Inspect visible wiring and mounting structures.",
          "Arrange professional servicing when required."
        ]
      }
    ],
    conclusion:
      "Installing rooftop solar is an important step towards cleaner and more independent energy use. With the right planning, quality components and professional installation, you can build a solar system that serves your property for years to come.",
    quote: "A brighter tomorrow begins with the energy choices we make today.",
    related: ["technology", "maintenance"]
  },

  technology: {
    id: "technology",
    category: "TECHNOLOGY",
    date: "November 21, 2026",
    readTime: "7 min read",
    title: "How Smart Solar Technology Is Changing Energy Consumption",
    subtitle: "Discover how modern inverters, intelligent monitoring and connected solar systems are transforming the way we use energy.",
    excerpt:
      "Solar technology has moved far beyond simply converting sunlight into electricity. Today's smart solar systems combine intelligent inverters, digital monitoring and advanced energy management to help homeowners and businesses understand and manage their power consumption.",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1800&q=90",
    secondaryImage:
      "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1000&q=85",
    author: "SageOdisha Team",
    intro:
      "The next generation of solar energy is becoming smarter, more connected and more informative. With modern solar technology, users can gain better visibility into electricity generation and understand how energy moves through their property.",
    benefits: [
      { icon: Cpu, title: "Smart Systems", text: "Connected and intelligent components." },
      { icon: Gauge, title: "Live Monitoring", text: "Understand system performance." },
      { icon: Zap, title: "Energy Control", text: "Make informed energy decisions." },
      { icon: Lightbulb, title: "Better Insights", text: "Understand your consumption patterns." },
    ],
    sections: [
      {
        heading: "1. Smart Solar Inverters",
        paragraphs: [
          "Modern solar inverters do more than convert direct current generated by solar panels into alternating current used by household appliances. Many models also provide monitoring features and system information.",
          "Depending on the model, users can view generation data, inverter status and performance information through connected applications."
        ],
        bullets: [
          "Convert solar energy into usable electricity.",
          "Display system operating information.",
          "Support performance monitoring.",
          "Provide alerts for certain system issues."
        ]
      },
      {
        heading: "2. Real-Time Solar Monitoring",
        paragraphs: [
          "Digital monitoring platforms help users understand how much electricity their solar system generates. Some platforms also display energy consumption and grid import or export information.",
          "This visibility can help users identify changes in generation and make better decisions about when to operate energy-intensive appliances."
        ],
        bullets: [
          "View solar generation information.",
          "Track available performance data.",
          "Understand daily and monthly patterns.",
          "Identify unusual changes in system output."
        ]
      },
      {
        heading: "3. Intelligent Energy Management",
        paragraphs: [
          "Smart energy management helps coordinate electricity generation, consumption and, where supported, battery storage. This makes it easier to understand how available solar power can be used around your property.",
          "Some connected systems offer automation features that can help manage compatible appliances and energy loads."
        ],
        bullets: [
          "Understand daytime solar generation.",
          "Manage compatible electrical loads.",
          "Coordinate supported battery storage.",
          "Make informed decisions about electricity use."
        ]
      },
      {
        heading: "4. Battery Storage and Solar Integration",
        paragraphs: [
          "Battery storage can allow suitable solar installations to store excess electricity for later use. This can be particularly useful when solar generation and electricity demand occur at different times.",
          "Battery compatibility, capacity, inverter configuration and local installation requirements should all be considered before choosing a storage solution."
        ],
        bullets: [
          "Store available solar electricity.",
          "Use stored energy when generation is low.",
          "Choose compatible battery systems.",
          "Plan storage according to actual energy needs."
        ]
      },
      {
        heading: "5. The Future of Connected Solar Energy",
        paragraphs: [
          "As solar technology continues to evolve, connected monitoring, improved inverters and integrated energy management are making renewable energy systems more informative and flexible.",
          "Choosing technology that matches your property, electricity requirements and future plans is more important than simply selecting the newest equipment."
        ],
        bullets: [
          "Explore compatible monitoring platforms.",
          "Choose reliable inverter technology.",
          "Consider future battery integration.",
          "Prioritize long-term system support."
        ]
      }
    ],
    conclusion:
      "Smart solar technology is making renewable energy easier to understand and manage. With the right combination of monitoring, compatible equipment and thoughtful energy planning, property owners can make more informed decisions about their electricity.",
    quote: "The future of energy is not just renewable. It is intelligent, connected and efficient.",
    related: ["installation", "maintenance"]
  },

  maintenance: {
    id: "maintenance",
    category: "MAINTENANCE",
    date: "November 15, 2026",
    readTime: "4 min read",
    title: "Simple Ways to Keep Your Solar Panels Performing at Their Best",
    subtitle: "Practical solar panel cleaning, inspection and maintenance tips for long-lasting system performance.",
    excerpt:
      "A well-maintained solar installation can continue generating clean electricity efficiently. Dust, bird droppings, leaves and other surface deposits may affect sunlight reaching your panels, making regular observation and appropriate cleaning important.",
    image:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1800&q=90",
    secondaryImage:
      "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1000&q=85",
    author: "Maintenance Team",
    intro:
      "Solar panels are designed for outdoor conditions, but that does not mean they should be ignored after installation. Regular observation and appropriate maintenance help identify potential issues before they become bigger problems.",
    benefits: [
      { icon: Droplets, title: "Clean Panels", text: "Remove accumulated surface dirt." },
      { icon: ShieldCheck, title: "Safe System", text: "Identify visible installation issues." },
      { icon: Gauge, title: "Track Output", text: "Monitor electricity generation." },
      { icon: Wrench, title: "Regular Care", text: "Maintain important components." },
    ],
    sections: [
      {
        heading: "1. Keep Your Solar Panels Clean",
        paragraphs: [
          "Dust, pollen, bird droppings and other deposits can accumulate on the surface of solar panels. Depending on the local environment and rainfall, cleaning may be needed from time to time.",
          "Always follow the panel manufacturer's cleaning instructions. Use appropriate methods and avoid abrasive materials or harsh chemicals that could damage the surface."
        ],
        bullets: [
          "Observe visible dust and dirt accumulation.",
          "Use suitable cleaning equipment and methods.",
          "Avoid harsh chemicals and abrasive materials.",
          "Never climb onto a roof without appropriate safety arrangements."
        ]
      },
      {
        heading: "2. Check Your Solar Energy Generation",
        paragraphs: [
          "Monitoring your solar system regularly helps you understand its normal performance. Compare energy generation over similar periods while considering changing weather and seasonal sunlight.",
          "If output changes unexpectedly, check the available inverter information and contact a qualified technician when necessary."
        ],
        bullets: [
          "Review inverter display information.",
          "Check monitoring application data if available.",
          "Compare similar weather and seasonal periods.",
          "Investigate unusual performance changes."
        ]
      },
      {
        heading: "3. Inspect Mounting Structures and Visible Wiring",
        paragraphs: [
          "Solar panels depend on secure mounting structures and properly installed electrical connections. Periodic professional inspections can help identify corrosion, loose components or visible damage.",
          "Do not touch electrical connections or attempt repairs yourself. Solar installations can remain electrically active during daylight."
        ],
        bullets: [
          "Look for visible structural damage.",
          "Check for signs of corrosion.",
          "Arrange professional wiring inspections.",
          "Address unusual noises or visible damage promptly."
        ]
      },
      {
        heading: "4. Keep the Surrounding Area Clear",
        paragraphs: [
          "Nearby trees, new construction and other structures can create shadows on solar panels. Over time, even small changes in surrounding conditions may influence the sunlight reaching your system.",
          "Keep an eye on growing branches and newly developed shading areas. Any trimming or roof work should be carried out safely."
        ],
        bullets: [
          "Observe new shading from trees.",
          "Keep surrounding areas reasonably clear.",
          "Watch for leaves and debris accumulation.",
          "Review panel exposure after nearby construction."
        ]
      },
      {
        heading: "5. Schedule Professional Solar Servicing",
        paragraphs: [
          "Professional servicing helps assess components that may not be safely accessible to property owners. A qualified technician can inspect the inverter, electrical connections, mounting hardware and other relevant equipment.",
          "Follow the manufacturer's recommendations and your installer's maintenance schedule for the best care of your solar system."
        ],
        bullets: [
          "Arrange periodic professional inspections.",
          "Follow equipment maintenance recommendations.",
          "Keep installation and service records.",
          "Use qualified technicians for electrical work."
        ]
      }
    ],
    conclusion:
      "Good solar maintenance starts with simple observation and responsible care. Keep track of system performance, maintain clean panels using recommended methods and arrange professional servicing whenever necessary.",
    quote: "A little attention today can help your solar investment perform better tomorrow.",
    related: ["installation", "technology"]
  }
};

const relatedData = {
  installation: {
    title: "A Complete Guide to Rooftop Solar Panel Installation",
    category: "INSTALLATION",
    date: "November 28, 2026",
    image: BlogdetailsImg2,
    description: "Understand solar planning, rooftop assessment, components and installation."
  },
  technology: {
    title: "How Smart Solar Technology Is Changing Energy Consumption",
    category: "TECHNOLOGY",
    date: "November 21, 2026",
    image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=850&q=85",
    description: "Explore smart inverters, connected monitoring and intelligent energy management."
  },
  maintenance: {
    title: "Simple Ways to Keep Your Solar Panels Performing at Their Best",
    category: "MAINTENANCE",
    date: "November 15, 2026",
    image: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=850&q=85",
    description: "Learn practical cleaning, monitoring and maintenance techniques."
  }
};

const Blogdetails = () => {
  const pageRef = useRef(null);
  const location = useLocation();

  const requestedId = location.state?.articleId || "installation";
  const article = articles[requestedId] || articles.installation;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    const elements = pageRef.current?.querySelectorAll(".blog-reveal");

    if (!elements?.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [article.id]);

  const benefits = article.benefits;
  const relatedArticles = article.related.map((id) => ({
    id,
    ...relatedData[id]
  }));

  return (
    <main className="blog-details-page" ref={pageRef}>
      <div className="blog-details-container">

        {/* BREADCRUMB */}
        <div className="blog-breadcrumb blog-reveal">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/blog">Blog</Link>
          <span>/</span>
          <span className="breadcrumb-current">{article.category}</span>
        </div>

        {/* HERO */}
        <section className="blog-details-hero blog-reveal">
          <img
            src={article.image}
            alt={article.title}
            className="blog-details-hero-img"
          />

          <div className="blog-hero-overlay">
            <span className="blog-hero-label">
              <Sun size={15} />
              {article.category}
            </span>

            <div className="blog-hero-caption">
              <span>OUR SOLAR JOURNAL</span>
              <h2>{article.title}</h2>
            </div>
          </div>
        </section>

        {/* META */}
        <div className="blog-details-meta blog-reveal">
          <div className="blog-meta-item">
            <CalendarDays size={16} />
            <span>{article.date}</span>
          </div>

          <span className="blog-meta-divider" />

          <div className="blog-meta-item">
            <Clock3 size={16} />
            <span>{article.readTime}</span>
          </div>

          <span className="blog-meta-divider" />

          <div className="blog-meta-item">
            <BookOpen size={16} />
            <span>Solar Insights</span>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="blog-details-layout">

          <article className="blog-details-article">

            <div className="blog-article-heading blog-reveal">
              <span className="blog-article-kicker">
                <Sparkles size={15} />
                FEATURED ARTICLE
              </span>

              <h1 className="blog-details-title">
                {article.title}
              </h1>

              <p className="blog-details-subtitle">
                {article.subtitle}
              </p>
            </div>

            <p className="blog-details-intro blog-reveal">
              {article.intro}
            </p>

            <p className="blog-details-description blog-reveal">
              {article.excerpt}
            </p>

            {/* BENEFITS */}
            <section className="blog-benefits-section blog-reveal">
              <div className="blog-section-top">
                <span>WHY IT MATTERS</span>
                <h2 className="blog-section-heading">
                  The Benefits of <span>Solar Energy</span>
                </h2>
                <p>
                  Discover how the right solar solutions can make a difference
                  to your property and energy choices.
                </p>
              </div>

              <div className="blog-benefits-grid">
                {benefits.map((benefit, index) => {
                  const Icon = benefit.icon;

                  return (
                    <div
                      className="blog-benefit-item"
                      key={benefit.title}
                      style={{ "--benefit-delay": `${index * 90}ms` }}
                    >
                      <div className="blog-benefit-icon">
                        <Icon size={23} strokeWidth={2} />
                      </div>

                      <h3>{benefit.title}</h3>
                      <p>{benefit.text}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ARTICLE SECTIONS */}
            {article.sections.map((section, index) => (
              <section
                className="blog-content-section blog-reveal"
                key={section.heading}
              >
                <div className="blog-content-number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="blog-content-inner">
                  <h2>{section.heading}</h2>

                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex}>{paragraph}</p>
                  ))}

                  <div className="blog-check-list">
                    {section.bullets.map((bullet) => (
                      <div key={bullet}>
                        <CheckCircle2 size={17} />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ))}

            {/* ARTICLE CONCLUSION */}
            <section className="blog-details-extra blog-reveal">
              <span className="blog-article-kicker">
                <Sun size={15} />
                FINAL THOUGHTS
              </span>

              <h2 className="blog-section-heading">
                Building a <span>Brighter Future</span>
              </h2>

              <p>{article.conclusion}</p>
            </section>

            {/* QUOTE */}
            <div className="blog-details-bottom blog-reveal">
              <div className="blog-bottom-icon">
                <Leaf size={25} />
              </div>

              <div>
                <h3>A Better Tomorrow Starts Today</h3>
                <p>{article.quote}</p>
              </div>
            </div>

            {/* AUTHOR */}
            <div className="blog-author-card blog-reveal">
              <div className="blog-author-avatar">
                <Sun size={25} />
              </div>

              <div>
                <span>ARTICLE BY</span>
                <h3>{article.author}</h3>
                <p>Sharing knowledge and ideas for a cleaner energy future.</p>
              </div>
            </div>

            <Link to="/blog" className="blog-back-link">
              <ArrowLeft size={17} />
              Back to All Articles
            </Link>

          </article>

          {/* SIDEBAR */}
          <aside className="blog-details-sidebar">

            <div className="blog-sidebar-image blog-reveal">
              <img
                src={article.secondaryImage}
                alt="Solar energy installation"
                loading="lazy"
              />

              <div className="blog-sidebar-image-caption">
                <Sun size={17} />
                <span>Clean Energy. Better Tomorrow.</span>
              </div>
            </div>

            {/* TABLE OF CONTENTS */}
            <div className="blog-sidebar-toc blog-reveal">
              <span className="blog-sidebar-eyebrow">IN THIS ARTICLE</span>
              <h3>What You'll Learn</h3>

              {article.sections.map((section, index) => (
                <a href={`#blog-section-${index}`} key={section.heading}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {section.heading.replace(/^\d+\.\s*/, "")}
                </a>
              ))}
            </div>

            <div className="blog-sidebar-quote blog-reveal">
              <span className="blog-quote-mark">“</span>

              <p>{article.quote}</p>

              <span className="blog-quote-author">
                — SageOdisha Team
              </span>
            </div>

            <div className="blog-sidebar-note blog-reveal">
              <div className="blog-sidebar-note-icon">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3>Thinking About Solar?</h3>
                <p>Let our team help you explore the right solar solution.</p>
              </div>

              <Link to="/contact" aria-label="Contact us">
                <ArrowUpRight size={20} />
              </Link>
            </div>

          </aside>
        </div>

        {/* RELATED ARTICLES */}
        <section className="blog-related-section">
          <div className="blog-related-heading blog-reveal">
            <div>
              <span className="blog-article-kicker">
                <Sparkles size={15} />
                KEEP EXPLORING
              </span>

              <h2>
                Related <span>Articles</span>
              </h2>

              <p>
                Discover more insights, ideas and inspiration from the world
                of solar energy.
              </p>
            </div>

            <Link to="/blog" className="blog-view-all">
              View All Blogs <ArrowRight size={17} />
            </Link>
          </div>

          <div className="blog-related-grid">
            {relatedArticles.map((item, index) => (
              <Link
                to="/blog-details"
                state={{ articleId: item.id }}
                className="blog-related-card blog-reveal"
                key={item.id}
                style={{ "--related-delay": `${index * 100}ms` }}
              >
                <div className="blog-related-image">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                  />

                  <span className="blog-related-category">
                    {item.category}
                  </span>

                  <span className="blog-related-arrow">
                    <ArrowUpRight size={20} />
                  </span>
                </div>

                <div className="blog-related-content">
                  <div className="blog-related-date">
                    <CalendarDays size={14} />
                    {item.date}
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <span className="blog-related-read">
                    Read Article <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </main>
  );
};

export default Blogdetails;
