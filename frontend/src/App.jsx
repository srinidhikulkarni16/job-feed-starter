
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All");

  useEffect(() => {
    fetch("/jobs.json")
      .then(res => res.json())
      .then(data => setJobs(Array.isArray(data) ? data : data.jobs || []))
      .catch(console.error);
  }, []);

  // Convert different names of the same city into one name
  const normalizeCity = city => {
    const name = city.trim().toLowerCase();

    const aliases = {
      bangalore: "bengaluru",
      bengaluru: "bengaluru",
      bangaluru: "bengaluru",

      pune: "pune",

      delhi: "delhi",
      "new delhi": "delhi",

      gurgaon: "gurugram",
      gurugram: "gurugram"
    };

    return aliases[name] || name;
  };

  const isFresher = (exp = "") => {
    if (/fresher|intern|entry.level/i.test(exp)) return true;

    const nums = exp.match(/\d+/g);
    return nums ? Math.min(...nums.map(Number)) <= 1 : false;
  };

  const fresherJobs = jobs.filter(job => isFresher(job.experience));

  // Create unique city names
  const cities = [
    "All",
    ...new Map(
      fresherJobs.map(job => {
        const name = normalizeCity(job.city);
        return [
          name,
          name.replace(/\b\w/g, c => c.toUpperCase())
        ];
      })
    ).values()
  ];

  // Filter jobs
  const filtered = fresherJobs
    .filter(job =>
      (city === "All" || normalizeCity(job.city) === normalizeCity(city)) &&
      `${job.title} ${job.company}`.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(b.posted_on) - new Date(a.posted_on));

  const clearFilters = () => {
    setSearch("");
    setCity("All");
  };

  return (
    <>
      <header>
        <h2>Pehla Kadam<span>.</span></h2>
        <a href="#jobs">Explore Jobs</a>
      </header>

      <section className="hero">
        <span className="tag">YOUR CAREER STARTS HERE</span>
        <h1>Every big career starts with a <span>first step.</span></h1>
        <p>Discover opportunities made for freshers. Find your place, build your future.</p>
        <a href="#jobs" className="hero-btn">Explore Opportunities</a>
      </section>

      <main id="jobs">
        <div className="section-heading">
          <div>
            <span className="tag">FRESHER OPPORTUNITIES</span>
            <h2>Find your opportunity</h2>
            <p>Explore jobs and take your first step.</p>
          </div>
          <strong>{filtered.length} Jobs</strong>
        </div>

        <div className="filters">
          <input
            placeholder="Search role or company..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select value={city} onChange={e => setCity(e.target.value)}>
            {cities.map(c => <option key={c}>{c}</option>)}
          </select>

          <button onClick={clearFilters}>Clear</button>
        </div>

        <div className="job-list">
          {filtered.length ? filtered.map((job, i) => (
            <article className="job-card" key={job.id || i}>
              <div className="job-top">
                <span className="job-badge">Fresher Friendly</span>
                <span className="date">{job.posted_on}</span>
              </div>

              <h3>{job.title}</h3>
              <p className="company">{job.company}</p>

              <div className="details">
                <span>{job.city}</span>
                <span>{job.experience}</span>
              </div>

              <a
                href={job.url}
                target="_blank"
                rel="noreferrer"
                className="apply"
              >
                Apply Now
              </a>
            </article>
          )) : (
            <div className="empty">
              <h3>No jobs found</h3>
              <p>Try another search or clear your filters.</p>
              <button onClick={clearFilters}>View all jobs</button>
            </div>
          )}
        </div>
      </main>

      <footer>
        <h3>Pehla Kadam<span>.</span></h3>
        <p>Small steps. Big beginnings.</p>
      </footer>
    </>
  );
}

export default App;
