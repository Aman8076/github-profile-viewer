import { useState } from "react";
import "./App.css";
function App() {
  // State variables
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [repos, setRepos] = useState([]);

  // Search GitHub profile
  const handleSearch = async () => {
    if (!username.trim()) {
      setError("Please enter a GitHub username");
      setUser(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setUser(null);
      setRepos([]);

      const response = await fetch(
        `https://api.github.com/users/${username.trim()}`,
      );

      if (!response.ok) {
        throw new Error("GitHub user not found");
      }

      const data = await response.json();

      setUser(data);

      // Fetch user's public repositories
      const repoResponse = await fetch(
        `https://api.github.com/users/${username.trim()}/repos?sort=updated&per_page=10`,
      );

      if (!repoResponse.ok) {
        throw new Error("Unable to fetch repositories");
      }

      const repoData = await repoResponse.json();

      setRepos(repoData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

          <a href={user.html_url} target="_blank" rel="noreferrer">
            Visit GitHub Profile
          </a>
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
        </section>
      )}
    </main>
  );
}

export default App;
