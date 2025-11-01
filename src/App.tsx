import { useState } from "react";
import { GoogleGenAI } from "@google/genai";

// Access your API key from the environment variables
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Correct Initialization for the new SDK
const genAI = new GoogleGenAI({ apiKey: API_KEY });

// --- UI Components ---

// A simple magnifying glass icon SVG
const SearchIcon = () => (
  <svg
    className="h-5 w-5 text-gray-400"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
      clipRule="evenodd"
    />
  </svg>
);

// The main App component
function App() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [dorks, setDorks] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  // --- LOGIC (Unchanged as requested) ---
  const generateDorks = async () => {
    if (!searchTerm) {
      setError("Please enter a search term.");
      return;
    }

    setLoading(true);
    setHasSearched(true); // Triggers the UI to switch to results view
    setError(null);
    setDorks([]);

    try {
      const response = await genAI.models.generateContent({
        model: "gemini-2.5-flash",
        contents: searchTerm,
        config: {
          systemInstruction: `You are an expert at creating Google Dorks. Your task is to generate a list of 10 diverse and effective Google Dorks based on the user's input. You must return the response *only* as a raw JSON array of strings. Do not include any other text, explanation, or markdown. Your entire response must be a valid JSON array.`,
          responseMimeType: "application/json",
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("No text returned from the AI model.");
      }
      const generatedDorks: string[] = JSON.parse(text);
      setDorks(generatedDorks);
    } catch (err) {
      console.error("Error generating dorks:", err);
      setError(
        "Failed to generate dorks. The AI may have returned an invalid format. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    generateDorks();
  };

  // --- RENDER ---
  return (
    <div className="bg-white min-h-screen font-sans">
      {/* Conditionally render based on whether a search has been performed */}
      {!hasSearched ? (
        // Initial "Homepage" View
        <div className="flex flex-col items-center justify-center min-h-screen px-4">
          <h1 className="text-6xl md:text-8xl font-light mb-8 select-none">
            <span className="text-blue-500">A</span>
            <span className="text-red-500">I</span>
            <span className="text-yellow-500"> </span>
            <span className="text-blue-500">D</span>
            <span className="text-green-500">o</span>
            <span className="text-red-500">r</span>
            <span className="text-yellow-500">k</span>
            <span className="text-blue-500">s</span>
          </h1>
          <div className="w-full max-w-xl lg:max-w-2xl">
            <form
              onSubmit={handleSearch}
              className="relative border border-gray-200 rounded-full hover:shadow-md focus-within:shadow-md transition-shadow"
            >
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <SearchIcon />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent rounded-full py-3 pl-12 pr-4 focus:outline-none text-gray-800"
              />
            </form>
            <div className="flex justify-center mt-7 space-x-4">
              <button
                type="submit"
                onClick={() => generateDorks()}
                disabled={loading}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-md text-sm"
              >
                {loading ? "Generating..." : "Generate Dorks"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        // "Search Results" View
        <div>
          <header className="border-b border-gray-200 p-4 sticky top-0 bg-white z-10">
            <div className="flex items-center space-x-4 max-w-4xl mx-auto">
              <a
                href="/"
                className="text-2xl font-light select-none hidden sm:block"
              >
                <span className="text-blue-500">A</span>
                <span className="text-red-500">I</span>
                <span className="text-yellow-500"> </span>
                <span className="text-blue-500">D</span>
                <span className="text-green-500">o</span>
                <span className="text-red-500">r</span>
                <span className="text-yellow-500">k</span>
                <span className="text-blue-500">s</span>
              </a>
              <form onSubmit={handleSearch} className="relative flex-grow">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border border-gray-300 rounded-full py-2 pl-4 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <SearchIcon />
                </button>
              </form>
            </div>
          </header>

          <main className="max-w-4xl mx-auto p-4 sm:p-6">
            {loading && <p className="text-gray-600">Generating results...</p>}
            {error && <p className="text-red-600">{error}</p>}

            <div className="space-y-6">
              {dorks.map((dork, index) => (
                <div key={index} className="flex flex-col">
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(
                      dork
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="text-sm text-green-700">
                      https://www.google.com/search
                    </span>
                    <h3 className="text-xl text-blue-800 hover:underline break-words">
                      {dork}
                    </h3>
                  </a>
                  <p className="text-gray-600 text-sm mt-1">
                    Click to perform an advanced Google search for your query.
                    This dork was generated by AI to help refine your search.
                  </p>
                </div>
              ))}
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
