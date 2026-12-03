"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCheck, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import ShopBar from "../components/shop/ShopBar";
import FreeDeliveryBar from "../components/shop/FreeDeliveryBar";
import StarRating from "../components/shop/StarRating";
import { useBasket } from "./basket-store";
import { getAverageRating, getProductDetails } from "./product-details";
import {
  CATEGORY_FILTERS,
  PRODUCTS,
  SORT_OPTIONS,
  categoryLabel,
  filterProducts,
  formatItemCount,
  formatPrice,
  SHOP_NAME,
  type CategoryFilter,
  type SortOrder,
} from "./shop-data";

export default function ShopCatalog() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<SortOrder>("featured");
  const { lines, totals, itemCount } = useBasket();
  const searchId = useId();
  const sortId = useId();

  const products = filterProducts(PRODUCTS, { query, category, sort });

  return (
    <div className="site">
      <SiteHeader />
      <ShopBar current="shop" />

      <main className="wrap shop-main">
        <nav className="breadcrumb shop-breadcrumb" aria-label="Breadcrumb">
          <Link href="/scenarios/">Scenarios</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{SHOP_NAME}</span>
        </nav>

        <section className="shop-intro">
          <h1>{SHOP_NAME}</h1>
          <p>
            Westford Foods is a supermarket. You can buy food, household goods, toys, clothes, things for the home and
            technology such as a television or a laptop. Search for an item, or choose a department. Nothing here costs real
            money.
          </p>
        </section>

        <section className="shop-controls" aria-label="Search and filter products">
          <div className="shop-search">
            <label htmlFor={searchId}>Search the shop</label>
            <div className="shop-search__field">
              <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
              <input
                id={searchId}
                type="search"
                className="shop-input"
                placeholder="For example: tea, laptop or teddy"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoComplete="off"
              />
            </div>
          </div>

          <div className="shop-sort">
            <label htmlFor={sortId}>Sort by</label>
            <select id={sortId} className="shop-input" value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="shop-departments">
            <p className="shop-departments__label" id="departments-label">
              Departments
            </p>
            <div className="shop-filters" role="group" aria-labelledby="departments-label">
            {CATEGORY_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className={`shop-filter ${category === filter.id ? "is-active" : ""}`}
                aria-pressed={category === filter.id}
                onClick={() => setCategory(filter.id)}
              >
                {filter.label}
              </button>
            ))}
            </div>
          </div>
        </section>

        <p className="shop-results" aria-live="polite">
          Showing {products.length} of {PRODUCTS.length} products
        </p>

        {products.length === 0 ? (
          <div className="shop-empty">
            <p>
              {query.trim() ? (
                <>
                  No products match <strong>&ldquo;{query.trim()}&rdquo;</strong>. Check the spelling, or try a shorter word.
                </>
              ) : (
                "No products found in this category."
              )}
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Show all products
            </button>
          </div>
        ) : (
          <ul className="product-grid">
            {products.map((product) => {
              const inBasket = lines[product.id] ?? 0;
              const details = getProductDetails(product.id);
              const rating = details ? getAverageRating(details.reviews) : 0;
              const href = `/shop/${product.id}/`;
              return (
                <li key={product.id} className="product-card">
                  <Link href={href} className="product-card__image" tabIndex={-1} aria-hidden="true">
                    <Image src={product.image} alt="" fill sizes="(max-width: 420px) 90vw, 260px" />
                  </Link>
                  <div className="product-card__body">
                    <h2 className="product-card__name">
                      <Link href={href}>{product.name}</Link>
                    </h2>
                    {details ? (
                      <p className="product-card__rating">
                        <StarRating rating={rating} size="sm" /> <span>({details.reviews.length})</span>
                      </p>
                    ) : null}
                    <p className="product-card__price">{formatPrice(product.pricePence)}</p>
                    <p className="product-card__category">{categoryLabel(product.category)}</p>
                  </div>
                  <Link href={href} className="product-card__add" aria-label={`View ${product.name}`}>
                    View item <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                  </Link>
                  <p className="product-card__in-basket" aria-live="polite">
                    {inBasket > 0 ? (
                      <>
                        <FontAwesomeIcon icon={faCheck} aria-hidden="true" /> {inBasket} in your basket
                      </>
                    ) : null}
                  </p>
                </li>
              );
            })}
          </ul>
        )}

        {itemCount > 0 ? (
          <div className="shop-next">
            <div className="shop-next__delivery">
              <p className="shop-next__count">
                You have <strong>{formatItemCount(itemCount)}</strong> in your basket ({formatPrice(totals.subtotalPence)}).
              </p>
              <FreeDeliveryBar totals={totals} compact />
            </div>
            <Link href="/basket/" className="btn btn-primary">
              Go to Basket <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </Link>
          </div>
        ) : null}

        <p className="photo-credits-note">
          Product photos from Wikimedia Commons, used under Creative Commons and public domain licences.{" "}
          <Link href="/shop/credits/">See photo credits</Link>
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
