import "../styles/Categories.css";

import booksImage from "../assets/categories/books.png";
import electronicsImage from "../assets/categories/electronics.png";
import stationeryImage from "../assets/categories/stationery.png";
import hostelImage from "../assets/categories/hostel.png";
import calculatorsImage from "../assets/categories/calculators.png";
import notesImage from "../assets/categories/notes.png";

const categories = [
  { name: "Books", image: booksImage, count: "120+" },
  { name: "Electronics", image: electronicsImage, count: "85+" },
  { name: "Stationery", image: stationeryImage, count: "60+" },
  { name: "Hostel Essentials", image: hostelImage, count: "40+" },
  { name: "Calculators", image: calculatorsImage, count: "25+" },
  { name: "Notes", image: notesImage, count: "100+" },
];

function Categories({ selectedCategory, setSelectedCategory }) {
  const handleCategoryClick = (categoryName) => {
    setSelectedCategory((previous) =>
      previous === categoryName ? "" : categoryName,
    );

    setTimeout(() => {
      document.getElementById("products")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  return (
    <section className="categories-section" id="categories">
      <div className="categories-container">
        <div className="categories-heading">
          <span className="section-tag">EXPLORE CATEGORIES</span>

          <h2>
            Find What You <span>Need</span>
          </h2>

          <p>
            Explore a wide range of products available from students across your
            campus.
          </p>

          <button
            className="all-categories-btn"
            type="button"
            onClick={() => setSelectedCategory("")}
          >
            All Categories
          </button>
        </div>

        <div className="categories-grid">
          {categories.map((category) => (
            <button
              className={`category-card ${
                selectedCategory === category.name ? "selected" : ""
              }`}
              key={category.name}
              type="button"
              onClick={() => handleCategoryClick(category.name)}
              aria-pressed={selectedCategory === category.name}
            >
              <div className="category-image">
                <img src={category.image} alt={category.name} />
              </div>

              <h3>{category.name}</h3>

              <p>{category.count} Products</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Categories;
