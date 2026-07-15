import Link from "next/link";

const plans = [
  {
    name: "Plan 999",
    speed: "35 Mbps",
    price: "₱999",
    category: "Fiber + Cignal",
    description: "Unlimited internet with Cignal entertainment.",
    features: [
      "Up to 35 Mbps",
      "Average speed: 28 Mbps",
      "Minimum speed: 10.5 Mbps",
      "80% reliability",
      "Cignal included",
    ],
  },
  {
    name: "Plan 1399",
    speed: "200 Mbps",
    price: "₱1,399",
    category: "Fiber Unli All",
    description: "Fast internet with Cignal and landline.",
    features: [
      "Up to 200 Mbps",
      "Average speed: 160 Mbps",
      "Minimum speed: 60 Mbps",
      "80% reliability",
      "Cignal and landline",
    ],
  },
  {
    name: "Plan 1599",
    speed: "300 Mbps",
    price: "₱1,599",
    category: "Fiber Netflix",
    description: "Fiber internet with Netflix and landline.",
    features: [
      "Up to 300 Mbps",
      "Average speed: 240 Mbps",
      "Minimum speed: 90 Mbps",
      "80% reliability",
      "Netflix and landline",
    ],
    popular: true,
  },
  {
    name: "Plan 1699",
    speed: "500 Mbps",
    price: "₱1,699",
    category: "Fiber Unli",
    description: "High-speed fiber internet with landline.",
    features: [
      "Up to 500 Mbps",
      "Average speed: 400 Mbps",
      "Minimum speed: 150 Mbps",
      "80% reliability",
      "Landline included",
    ],
  },
  {
    name: "Plan 1799",
    speed: "500 Mbps",
    price: "₱1,799",
    category: "Fiber Unli All",
    description: "Fast fiber internet with Cignal and landline.",
    features: [
      "Up to 500 Mbps",
      "Average speed: 400 Mbps",
      "Minimum speed: 150 Mbps",
      "80% reliability",
      "Cignal and landline",
    ],
  },
  {
    name: "Plan 2099",
    speed: "700 Mbps",
    price: "₱2,099",
    category: "Fiber Unli",
    description: "Ideal for large families and multiple devices.",
    features: [
      "Up to 700 Mbps",
      "Average speed: 560 Mbps",
      "Minimum speed: 210 Mbps",
      "80% reliability",
      "Landline included",
    ],
  },
  {
    name: "Plan 2499",
    speed: "700 Mbps",
    price: "₱2,499",
    category: "Fiber Unli All",
    description: "Fiber with Cignal, Netflix, HBO Max, and landline.",
    features: [
      "Up to 700 Mbps",
      "Average speed: 560 Mbps",
      "Minimum speed: 210 Mbps",
      "80% reliability",
      "Entertainment bundle",
    ],
  },
  {
    name: "Plan 2699",
    speed: "1 Gbps",
    price: "₱2,699",
    category: "Fiber Unli",
    description: "Gigabit fiber internet with landline.",
    features: [
      "Up to 1 Gbps",
      "Average speed: 800 Mbps",
      "Minimum speed: 300 Mbps",
      "80% reliability",
      "Landline included",
    ],
  },
  {
    name: "Plan 3199",
    speed: "1 Gbps",
    price: "₱3,199",
    category: "Fiber Unli All",
    description: "Complete fiber and entertainment package.",
    features: [
      "Up to 1 Gbps",
      "Average speed: 800 Mbps",
      "Minimum speed: 300 Mbps",
      "80% reliability",
      "Cignal, Netflix, HBO Max, StreamTV, and landline",
    ],
  },
];

export default function Plans() {
  return (
    <section className="plans-section" id="plans">
      <div className="section-heading">
        <span>Available Monthly Plans</span>
        <h2>Choose the plan that fits your home.</h2>
        <p>
          Select from internet-only, entertainment, and bundled fiber plans.
        </p>
      </div>

      <div className="plans-grid">
        {plans.map((plan) => (
          <article
            className={`plan-card glass ${
              plan.popular ? "popular-plan" : ""
            }`}
            key={`${plan.name}-${plan.category}`}
          >
            {plan.popular && (
              <span className="popular-label">Recommended</span>
            )}

            <span className="plan-category">{plan.category}</span>

            <div className="plan-header">
              <h3>{plan.name}</h3>
              <span className="plan-signal">◔</span>
            </div>

            <div className="plan-speed">{plan.speed}</div>

            <div className="plan-price">
              {plan.price}
              <small>/month</small>
            </div>

            <p>{plan.description}</p>

            <ul>
              {plan.features.map((feature) => (
                <li key={feature}>
                  <span>✓</span>
                  {feature}
                </li>
              ))}
            </ul>

            <Link
              href={`/installation?plan=${encodeURIComponent(plan.name)}`}
              className={
                plan.popular
                  ? "plan-select-button primary-plan-button"
                  : "plan-select-button"
              }
            >
              Select this plan
              <span>→</span>
            </Link>
          </article>
        ))}
      </div>

      <p className="plans-note">
        Promo availability, installation fees, speed boost duration, and
        bundled services may vary by area.
      </p>
    </section>
  );
}