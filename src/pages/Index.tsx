import React, { useState, useEffect } from "react";

function App() {
  const [manuscript, setManuscript] = useState("");
  const [authors, setAuthors] = useState("");
  // const [institutions, setInstitutions] = useState("");
  const [keywords, setKeywords] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Scroll animation observer (kept as is for styles/animations)
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    const scrollElements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .slide-up-panel');
    scrollElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [results]);

const handleSubmit = async () => {
  setIsLoading(true);
  setError(null);
  setResults([]);
  
  try {
    // 1. Start the job and get job ID
    const startRes = await fetch("https://peer-match--expertise-api-flask-server.modal.run/start_pipeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ manuscript, authors, keywords }),
    });
    
    if (!startRes.ok) throw new Error(`HTTP error! status: ${startRes.status}`);
    const startData = await startRes.json();
    
    if (startData.error) throw new Error(startData.error);
    
    const jobId = startData.job_id;
    console.log("Job started with ID:", jobId);
    
    // 2. Poll for results every 5 seconds
    const pollInterval = setInterval(async () => {
      try {
        const pollRes = await fetch(`https://peer-match--expertise-api-flask-server.modal.run/check_result/${jobId}`);
        const pollData = await pollRes.json();
        
        if (pollData.status === "completed") {
          // Job is done!
          clearInterval(pollInterval);
          setResults(pollData.authors || []);
          setIsLoading(false);
        } else if (pollData.status === "error") {
          // Job failed
          clearInterval(pollInterval);
          setError(pollData.error || "Job failed");
          setIsLoading(false);
        }
        // If status is "pending", do nothing - keep polling
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 5000); // Check every 5 seconds
    
    // Optional: Add timeout (e.g., 10 minutes)
    // setTimeout(() => {
    //   clearInterval(pollInterval);
    //   setError("Job timed out after 10 minutes");
    //   setIsLoading(false);
    // }, 10 * 60 * 1000);
    
  } catch (err) {
    setError(err.message || "Unknown error");
    setIsLoading(false);
  }
};


  const handleClear = () => {
    setManuscript("");
    setAuthors("");
    // setInstitutions("");
    setKeywords("");
    setResults([]);
    setError(null);
  };

  return (
    <div className="min-h-screen font-sans">
      {/* Keep all existing floating background elements and sections */}
      <div className="floating-elements">
        <div className="element-1"></div>
        <div className="element-2"></div>
        <div className="element-3"></div>
      </div>

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5"></div>
        <div className="relative max-w-6xl mx-auto px-8 py-24 text-center">
          <div>
            <h1 className="text-7xl font-bold mb-8 text-foreground leading-tight font-serif">
              Academic Peer Reviewer
              <br />
              Matching Platform
            </h1>
          </div>

          {/*
          <div className="glass-card p-10 rounded-3xl max-w-4xl mx-auto mb-16 slide-up-panel">
          </div>
          */}

        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-8 pb-24">
        
        {/* Input Section */}
        <div className="glass-card p-12 rounded-3xl mb-12 slide-up-panel">
          <div className="flex items-center mb-10">
            <h2 className="text-3xl font-serif font-bold text-primary">Manuscript Submission</h2>
            <div className="flex-1 h-px bg-gradient-to-r from-primary/20 to-transparent ml-6"></div>
          </div>
          
          <div className="space-y-8">
            <div className="scroll-reveal-left stagger-1">
              <label className="block text-lg font-semibold mb-4 text-foreground">
                Research Abstract
              </label>
              <textarea
                className="simple-input min-h-[180px] resize-y text-base leading-relaxed"
                rows={8}
                value={manuscript}
                onChange={(e) => setManuscript(e.target.value)}
                placeholder="Please enter your manuscript abstract here"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              <div className="scroll-reveal-left stagger-2">
                <label className="block text-lg font-semibold mb-4 text-foreground">
                  Author Names
                </label>
                <textarea
                  className="simple-input min-h-[140px] resize-y"
                  rows={6}
                  value={authors}
                  onChange={(e) => setAuthors(e.target.value)}
                  placeholder="Dr. Jane Smith, Prof. John Doe"
                />
                <p className="text-sm text-muted-foreground mt-2 italic">One per line</p>
              </div>
              
              {/* 
              <div className="scroll-reveal-right stagger-2">
                <label className="block text-lg font-semibold mb-4 text-foreground">
                  Institutional Affiliations
                </label>
                <textarea
                  className="simple-input min-h-[140px] resize-y"
                  rows={6}
                  value={institutions}
                  onChange={(e) => setInstitutions(e.target.value)}
                  placeholder="University of Manchester"
                />
                <p className="text-sm text-muted-foreground mt-2 italic">One per line</p>
              </div>
              */} 

              <div className="scroll-reveal-left stagger-2">
                <label className="block text-lg font-semibold mb-4 text-foreground">
                  Keywords
                </label>
                <textarea
                  className="simple-input min-h-[140px] resize-y"
                  rows={6}
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="Sentiment Analysis, BERT"
                />
                <p className="text-sm text-muted-foreground mt-2 italic">One per line</p>
              </div>  

            </div>
               


            <div className="pt-6 scroll-reveal stagger-3">
              <button 
                className={`w-full btn-primary text-xl py-6`}
                onClick={handleSubmit}
                disabled={isLoading || !manuscript || !authors}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="spinner"></div>
                    Finding Reviewers...
                  </div>
                ) : (
                  "Find Reviewers"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="glass-card p-6 mb-6 text-red-600 rounded-lg border border-red-400">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* 
        <div>results.length: {results.length}</div>
        <pre>{JSON.stringify(results, null, 2)}</pre>
        */}

        {/* Reviewer Results Table without scroll reveal */}
        {results.length > 0 && (
          <div className="glass-card p-12 rounded-3xl mb-12">
            <div className="flex items-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-accent">Recommended Reviewers</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-accent/20 to-transparent ml-6"></div>
            </div>

            <div className="bg-gradient-to-r from-accent/5 to-secondary/5 border border-accent/20 rounded-2xl p-8 mb-10">
              <p className="text-muted-foreground text-lg leading-relaxed font-serif">
                The following researchers have been matched for your manuscript.
              </p>
            </div>

            <div className="overflow-x-auto">
            <table className="academic-table w-full" aria-label="Recommended reviewers">
              <colgroup>
                <col style={{ width: "22%" }} />
                <col style={{ width: "8%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "24%" }} />
                <col style={{ width: "7%" }} />
                <col style={{ width: "25%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th className="font-serif text-left">Name</th>
                  <th className="font-serif text-left">Score</th>
                  <th className="font-serif text-left">Author ID</th>
                  <th className="font-serif text-left">ORCID</th>
                  <th className="font-serif text-left">H-index</th>
                  <th className="font-serif text-left">Relevant Work</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={r.orcid || r.author_id || `${r.author}-${i}`}>
                    <td className="font-semibold text-lg break-all" style={{ whiteSpace: "nowrap" }}>{r.author}</td>
                    <td style={{ textAlign: "center" }}>{typeof r.score === "number" ? r.score.toFixed(3) : "—"}</td>
                    <td>
                      {r.author_id ? (
                        <a href={r.author_id} target="_blank" rel="noopener noreferrer"
                          className="text-primary underline decoration-primary/30 hover:decoration-secondary">
                          View Profile ↗
                        </a>
                      ) : "N/A"}
                    </td>
                    <td style={{ overflowWrap: "anywhere" }}>
                      {r.orcid ? (
                        <a href={r.orcid} target="_blank" rel="noopener noreferrer"
                          className="text-secondary underline decoration-secondary/30 hover:decoration-primary font-mono text-sm">
                          {r.orcid}
                        </a>
                      ) : "N/A"}
                    </td>
                    <td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                      {typeof r.h_index === "number" ? r.h_index : "N/A"}
                    </td>
                    <td style={{ overflowWrap: "anywhere" }}>
                      {r.paper_id ? (
                        <a href={r.paper_id} target="_blank" rel="noopener noreferrer"
                          className="text-primary underline decoration-primary/30 hover:decoration-secondary font-mono text-sm">
                          {r.paper_id}
                        </a>
                      ) : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            </div>
          </div>
        )}


        {/* Clear Button */}
        {(results.length > 0 || manuscript || authors || keywords) && (
          <div className="text-center scroll-reveal">
            <button
              className="btn-danger text-xl px-12 py-6"
              onClick={handleClear}
            >
              Clear
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
