import { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { Link } from "react-router-dom";
import heroIllustration from "../assets/campus-hero-illustration.png";
import "../styles/Hero.css";

function Hero({ searchQuery, setSearchQuery }) {
  const words = ["Sell", "Buy", "Exchange"];

  const [wordIndex, setWordIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[wordIndex];

    const timer = setTimeout(
      () => {
        if (!isDeleting) {
          if (displayText.length < currentWord.length) {
            setDisplayText(currentWord.substring(0, displayText.length + 1));
          } else {
            setIsDeleting(true);
          }
        } else {
          if (displayText.length > 0) {
            setDisplayText(currentWord.substring(0, displayText.length - 1));
          } else {
            setIsDeleting(false);
            setWordIndex((previous) => (previous + 1) % words.length);
          }
        }
      },
      isDeleting ? 90 : displayText === currentWord ? 1100 : 160,
    );

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, wordIndex]);

  const handleSearch = (event) => {
    event.preventDefault();
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section className="hero">
      <div className="hero-container">
        <div className="hero-content">
          <p className="hero-tag">TRUSTED BY COLLEGE STUDENTS</p>

          <h1 className="hero-heading">
            <span className="animated-word">
              {displayText}
              <span className="typing-cursor">|</span>
            </span>
            <br />
            Everything Students
            <br />
            Need
          </h1>

          <p className="hero-description">
            Find great deals on textbooks, stationery, hostel essentials,
            electronics, and more from your campus community.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search for books..."
              aria-label="Search products"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />

            <button type="submit" aria-label="Search">
              <FiSearch />
            </button>
          </form>

          <div className="hero-buttons">
            <a href="#products" className="explore-btn">
              Explore Products
            </a>

            <Link to="/sell" className="start-selling-btn">
              Sell an Item
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src={heroIllustration}
            alt="College student with books, laptop and college essentials"
            className="hero-illustration"
          />
        </div>
      </div>
    </section>
  );
}

export default Hero;
