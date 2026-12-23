import { useState } from "react";
import "./App.css";

function App() {
  // State variables
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [repos, setRepos] = useState([]);
  const [starredRepos, setStarredRepos] = useState([]);

  // Handle API errors
  const checkResponse = (response) => {
    if (response.status === 403 || response.status === 429) {
      throw new Error("GitHub API rate limit reached. Please try again later.");
    }

    if (response.status === 404) {
      throw new Error("GitHub user not found.");
    }

    if (!response.ok) {
      throw new Error("Something went wrong. Please try again.");
    }
  };

  // Search GitHub profile
  const handleSearch = async () => {
    if (!username.trim()) {
      setError("Please enter a GitHub username");
      setUser(null);
      setRepos([]);
      setStarredRepos([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setUser(null);
      setRepos([]);
      setStarredRepos([]);

      // Fetch user profile
      const response = await fetch(
        `https://api.github.com/users/${username.trim()}`,
      );

      checkResponse(response);

      const data = await response.json();
      setUser(data);

      // Fetch all public repositories
      let allRepos = [];
      let page = 1;

      while (true) {
        const repoResponse = await fetch(
          `https://api.github.com/users/${username.trim()}/repos?sort=updated&per_page=100&page=${page}`,
        );

        checkResponse(repoResponse);

        const repoData = await repoResponse.json();

        allRepos = [...allRepos, ...repoData];

        if (repoData.length < 100) {
          break;
        }

        page++;
      }

      setRepos(allRepos);

      // Fetch all starred repositories
      let allStarredRepos = [];
      let starredPage = 1;

      while (true) {
        const starredResponse = await fetch(
          `https://api.github.com/users/${username.trim()}/starred?per_page=100&page=${starredPage}`,
        );

        checkResponse(starredResponse);

        const starredData = await starredResponse.json();

        allStarredRepos = [...allStarredRepos, ...starredData];

        if (starredData.length < 100) {
          break;
        }

        starredPage++;
      }

      setStarredRepos(allStarredRepos);
    } catch (err) {
      if (err.message === "Failed to fetch") {
        setError("Network error. Please check your internet connection.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Calculate total stars
  const totalStars = repos.reduce((total, repo) => {
    return total + repo.stargazers_count;
  }, 0);

  // Calculate language usage
  const languageData = repos.reduce((languages, repo) => {
    const language = repo.language;

    if (language) {
      languages[language] = (languages[language] || 0) + 1;
    }

    return languages;
  }, {});

  // UI
  return (
    <main>
      <h1>GitHub Profile Viewer</h1>

      <p>Explore any GitHub developer profile</p>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter GitHub username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <button type="button" onClick={handleSearch} disabled={loading}>
          {loading ? "Searching..." : "Search Profile"}
        </button>
      </div>

      {loading && <p>Loading profile...</p>}

      {error && <p className="error-message">{error}</p>}

      {user && (
        <section>
          <img src={user.avatar_url} alt="GitHub profile" width="120" />

          <h2>{user.name || user.login}</h2>
          <p>@{user.login}</p>
          <p>{user.bio || "No bio available"}</p>

          {/* Profile Stats */}
          <div className="stats">
            <div className="stat-card">
              <h3>{user.followers}</h3>
              <p>Followers</p>
            </div>

            <div className="stat-card">
              <h3>{user.following}</h3>
              <p>Following</p>
            </div>

            <div className="stat-card">
              <h3>{user.public_repos}</h3>
              <p>Repositories</p>
            </div>
          </div>

          {/* Total Stars */}
          <div className="stat-card">
            <h3>{totalStars}</h3>
            <p>Total Stars</p>
          </div>

          <a href={user.html_url} target="_blank" rel="noreferrer">
            Visit GitHub Profile
          </a>

          {/* Public Repositories */}
          <h2>Public Repositories</h2>

          <div className="repo-list">
            {repos.length > 0 ? (
              repos.map((repo) => (
                <div className="repo-card" key={repo.id}>
                  <h3>{repo.name}</h3>

                  <p>{repo.description || "No description available"}</p>

                  <div className="repo-details">
                    <span>⭐ {repo.stargazers_count} Stars</span>
                    <span>🍴 {repo.forks_count} Forks</span>
                    <span>{repo.language || "Not specified"}</span>
                  </div>

                  <a href={repo.html_url} target="_blank" rel="noreferrer">
                    View Repository
                  </a>
                </div>
              ))
            ) : (
              <p>No public repositories found.</p>
            )}
          </div>

          {/* Starred Repositories */}
          <h2>Starred Repositories</h2>

          <div className="repo-list">
            {starredRepos.length > 0 ? (
              starredRepos.map((repo) => (
                <div className="repo-card" key={repo.id}>
                  <h3>{repo.full_name}</h3>

                  <p>{repo.description || "No description available"}</p>

                  <div className="repo-details">
                    <span>⭐ {repo.stargazers_count} Stars</span>
                    <span>🍴 {repo.forks_count} Forks</span>
                    <span>{repo.language || "Not specified"}</span>
                  </div>

                  <a href={repo.html_url} target="_blank" rel="noreferrer">
                    View Repository
                  </a>
                </div>
              ))
            ) : (
              <p>No starred repositories found.</p>
            )}
          </div>

          {/* Language Usage Chart */}
          <h2>Language Usage</h2>

          <div className="language-list">
            {Object.entries(languageData).length > 0 ? (
              Object.entries(languageData).map(([language, count]) => {
                const percentage = (count / repos.length) * 100;

                return (
                  <div className="language-card" key={language}>
                    <div className="language-info">
                      <h3>{language}</h3>

                      <p>
                        {count} {count === 1 ? "Repository" : "Repositories"}
                      </p>
                    </div>

                    <div className="language-bar">
                      <div
                        className="language-progress"
                        style={{
                          width: `${percentage}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p>No language data available.</p>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
