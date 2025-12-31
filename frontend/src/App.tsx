import { useState, FormEvent } from 'react';
import { useUrlShortener, ShortenedUrl } from './hooks/useUrlShortener';
import './App.css';

function App() {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [result, setResult] = useState<ShortenedUrl | null>(null);
  const [copied, setCopied] = useState(false);
  
  const { shortenUrl, loading, error } = useUrlShortener();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const shortened = await shortenUrl(url, customCode);
    if (shortened) {
      setResult(shortened);
      setUrl('');
      setCustomCode('');
    }
  };

  const copyToClipboard = async () => {
    if (result?.shortUrl) {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>🔗 URL Shortener</h1>
        <p>Create short, memorable links in seconds</p>
      </header>

      <form onSubmit={handleSubmit} className="shorten-form">
        <div className="input-group">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter your long URL"
            required
            aria-label="URL to shorten"
          />
        </div>
        
        <div className="input-group">
          <input
            type="text"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="Custom code (optional)"
            pattern="[a-zA-Z0-9-_]{3,20}"
            aria-label="Custom short code"
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Shortening...' : 'Shorten URL'}
        </button>
      </form>

      {error && <div className="error" role="alert">{error}</div>}

      {result && (
        <div className="result" data-testid="result">
          <h2>Your shortened URL:</h2>
          <div className="short-url">
            <a href={result.shortUrl} target="_blank" rel="noopener noreferrer">
              {result.shortUrl}
            </a>
            <button onClick={copyToClipboard} className="copy-btn">
              {copied ? '✓ Copied!' : 'Copy'}
            </button>
          </div>
          <p className="original">Original: {result.originalUrl}</p>
        </div>
      )}
    </div>
  );
}

export default App;
