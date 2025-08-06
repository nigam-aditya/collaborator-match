import React, { useState, useEffect } from "react";

const Index = () => {
  const [manuscript, setManuscript] = useState("");
  const [authors, setAuthors] = useState("");
  const [institutions, setInstitutions] = useState("");
  const [label, setLabel] = useState("");
  const [mapping, setMapping] = useState(null);
  const [results, setResults] = useState([]);
  const [coiResults, setCoiResults] = useState(null);
  const [isButtonClicked, setIsButtonClicked] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState("");
  const [showDomainSelection, setShowDomainSelection] = useState(false);
  const [isDomainAnalysisClicked, setIsDomainAnalysisClicked] = useState(false);
  
  const domains = [
    "Social Sciences",
    "Physical Sciences",
    "Health Sciences",
    "Life Sciences"
  ];

  const handleSubmit = async () => {
    console.log("🚀 Starting classification...");
    setIsButtonClicked(true);
    try {
      console.log("📤 Sending request to backend...");
      const res = await fetch("https://stilladiyogi--expertise-api-flask-server.modal.run/run_pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ manuscript, authors, institutions }),
      });

      console.log("📥 Response received, status:", res.status);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      console.log("📦 Classification response:", data);
      
      if (data.error) {
        throw new Error(`Backend error: ${data.error}`);
      }
      
      setLabel(data.label);
      setMapping(data.mapping);
      setShowDomainSelection(true);
      // Clear previous results when starting fresh
      setResults([]);
      setCoiResults(null);
      
      console.log("✅ State updated - label:", data.label, "mapping:", data.mapping);
    } catch (error) {
      console.error("❌ ERROR in handleSubmit:", error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleDomainAnalysis = async () => {
    if (!selectedDomain) {
      alert("Please select a domain first.");
      return;
    }
    
    setIsDomainAnalysisClicked(true);
    try {
      console.log("🔍 Sending domain analysis request with domain:", selectedDomain);
      const res = await fetch("https://stilladiyogi--expertise-api-flask-server.modal.run/run_pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ manuscript, authors, institutions, domain: selectedDomain }),
      });

      const data = await res.json();
      console.log("📦 Domain analysis response:", data);
      setResults(data.authors);
      setCoiResults(data.coi_results);
    } catch (error) {
      console.error("ERROR", error);
    }
  };

  const handleClearAndRestart = () => {
    setManuscript("");
    setAuthors("");
    setInstitutions("");
    setLabel("");
    setMapping(null);
    setResults([]);
    setCoiResults(null);
    setIsButtonClicked(false);
    setSelectedDomain("");
    setShowDomainSelection(false);
    setIsDomainAnalysisClicked(false);
  };

  useEffect(() => {
    console.log("📦 Final results received:", results);
  }, [results]);

  useEffect(() => {
    console.log("🏷️ Label updated:", label);
  }, [label]);

  useEffect(() => {
    console.log("🗺️ Mapping updated:", mapping);
  }, [mapping]);

  useEffect(() => {
    console.log("👁️ Show domain selection:", showDomainSelection);
  }, [showDomainSelection]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 animate-pulse"></div>
        <div className="relative max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="animate-float">
            <h1 className="text-6xl font-bold mb-6 hero-gradient">
              Peer Reviewer Matching Platform
            </h1>
          </div>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Advanced AI-powered system for academic peer review matching. Our platform analyzes manuscript abstracts, 
            author information, and institutional affiliations to identify the most qualified reviewers while 
            automatically detecting conflicts of interest.
          </p>
          <div className="glass-card p-6 rounded-2xl max-w-2xl mx-auto animate-slide-up">
            <h3 className="text-lg font-semibold mb-4 text-primary">How to Use This Platform:</h3>
            <div className="space-y-3 text-left text-muted-foreground">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground">1</span>
                <p>Enter your manuscript abstract in the text area below</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-secondary rounded-full flex items-center justify-center text-xs font-bold text-secondary-foreground">2</span>
                <p>List all author names (one per line) and their institutional affiliations</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-accent rounded-full flex items-center justify-center text-xs font-bold text-accent-foreground">3</span>
                <p>Click "Run Classification" to analyze and categorize your manuscript</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground">4</span>
                <p>Select your preferred domain and get personalized reviewer recommendations</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 pb-20">
        {/* Input Section */}
        <div className="glass-card p-8 rounded-2xl mb-8 animate-slide-up">
          <h2 className="text-2xl font-bold mb-6 text-primary">Manuscript Information</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Manuscript Abstract
              </label>
              <textarea
                className="input-field min-h-[150px] resize-y"
                rows={6}
                value={manuscript}
                onChange={(e) => setManuscript(e.target.value)}
                placeholder="Paste your manuscript abstract here..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Author Names (one per line)
              </label>
              <textarea
                className="input-field min-h-[120px] resize-y"
                rows={5}
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                placeholder="Enter author names, one per line..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Author Institutions (one per line)
              </label>
              <textarea
                className="input-field min-h-[100px] resize-y"
                rows={4}
                value={institutions}
                onChange={(e) => setInstitutions(e.target.value)}
                placeholder="Enter institution names, one per line..."
              />
            </div>

            <button 
              className={`w-full ${isButtonClicked ? 'btn-success' : 'btn-primary'} text-lg animate-glow`}
              onClick={handleSubmit}
            >
              {isButtonClicked ? "✓ Classification Complete" : "🚀 Run Classification"}
            </button>
          </div>
        </div>

        {/* Classification Results */}
        {mapping && (
          <div className="glass-card p-8 rounded-2xl mb-8 animate-slide-up">
            <h2 className="text-2xl font-bold mb-6 text-secondary">
              📊 Manuscript Classification Results
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-card/50 p-4 rounded-xl border border-border/30">
                <div className="text-sm text-muted-foreground">Topic ID</div>
                <div className="font-semibold text-lg">{mapping.topic_id}</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30">
                <div className="text-sm text-muted-foreground">Topic Name</div>
                <div className="font-semibold text-lg">{mapping.matched_topic_name}</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30">
                <div className="text-sm text-muted-foreground">Subfield</div>
                <div className="font-semibold text-lg">{mapping.subfield_name}</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30">
                <div className="text-sm text-muted-foreground">Field</div>
                <div className="font-semibold text-lg">{mapping.field_name}</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30">
                <div className="text-sm text-muted-foreground">Domain</div>
                <div className="font-semibold text-lg">{mapping.domain_name}</div>
              </div>
              {mapping.keywords && mapping.keywords.length > 0 && (
                <div className="bg-card/50 p-4 rounded-xl border border-border/30">
                  <div className="text-sm text-muted-foreground">Keywords</div>
                  <div className="font-semibold text-lg">{mapping.keywords.join(", ")}</div>
                </div>
              )}
              {mapping.summary && (
                <div className="bg-card/50 p-4 rounded-xl border border-border/30 md:col-span-2">
                  <div className="text-sm text-muted-foreground">Summary</div>
                  <div className="font-semibold">{mapping.summary}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Domain Selection */}
        {showDomainSelection && (
          <div className="glass-card p-8 rounded-2xl mb-8 animate-slide-up">
            <h2 className="text-2xl font-bold mb-6 text-accent">
              🎯 Step 2: Find Reviewers
            </h2>
            <div className="bg-primary/10 border border-primary/30 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">📋</span>
                <span className="font-semibold text-primary">Next Step</span>
              </div>
              <p className="text-muted-foreground">
                Select a domain below and click "Find Reviewers" to get your personalized reviewer recommendations.
              </p>
            </div>
            
            <h3 className="text-lg font-semibold mb-4 text-foreground">
              Restrict reviewers to one domain:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {domains.map((domain) => (
                <label 
                  key={domain} 
                  className="flex items-center gap-3 p-4 rounded-xl border border-border/50 cursor-pointer transition-all duration-300 hover:border-primary/50 hover:bg-primary/5"
                >
                  <input
                    type="radio"
                    value={domain}
                    checked={selectedDomain === domain}
                    onChange={() => setSelectedDomain(domain)}
                    className="w-4 h-4 text-primary"
                  />
                  <span className="font-medium">{domain}</span>
                </label>
              ))}
            </div>
            <button 
              className={`w-full ${isDomainAnalysisClicked ? 'btn-success' : 'btn-secondary'} text-lg`}
              onClick={handleDomainAnalysis}
              disabled={!selectedDomain}
            >
              {isDomainAnalysisClicked ? "🔍 Finding Reviewers..." : "🎯 Find Reviewers"}
            </button>
          </div>
        )}

        {/* COI Results */}
        {results.length > 0 && coiResults && (
          <div className="glass-card p-8 rounded-2xl mb-8 animate-slide-up">
            <h2 className="text-2xl font-bold mb-6 text-warning">
              ⚠️ COI Test Results
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-card/50 p-4 rounded-xl border border-border/30 text-center">
                <div className="text-2xl font-bold text-primary">{coiResults.total_checked}</div>
                <div className="text-xs text-muted-foreground">Total Checked</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30 text-center">
                <div className="text-2xl font-bold text-destructive">{coiResults.total_rejected}</div>
                <div className="text-xs text-muted-foreground">Total Rejected</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30 text-center">
                <div className="text-2xl font-bold text-destructive">{coiResults.direct_conflicts.length}</div>
                <div className="text-xs text-muted-foreground">Direct Conflicts</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30 text-center">
                <div className="text-2xl font-bold text-warning">{coiResults.indirect_conflicts.length}</div>
                <div className="text-xs text-muted-foreground">Indirect Conflicts</div>
              </div>
              <div className="bg-card/50 p-4 rounded-xl border border-border/30 text-center">
                <div className="text-2xl font-bold text-accent">{coiResults.coworker_conflicts.length}</div>
                <div className="text-xs text-muted-foreground">Coworker Conflicts</div>
              </div>
            </div>
            
            {coiResults.rejected_authors.length > 0 && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4 text-destructive">
                  🚫 Rejected Authors
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="text-left p-3 font-semibold">Author</th>
                        <th className="text-left p-3 font-semibold">Conflict Type</th>
                        <th className="text-left p-3 font-semibold">Paper ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coiResults.rejected_authors.map((author, i) => (
                        <tr key={i} className="border-b border-border/30">
                          <td className="p-3">{author.author}</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              author.conflict_type === 'direct' ? 'bg-destructive/20 text-destructive' :
                              author.conflict_type === 'indirect' ? 'bg-warning/20 text-warning' :
                              author.conflict_type === 'coworker' ? 'bg-accent/20 text-accent' :
                              'bg-primary/20 text-primary'
                            }`}>
                              {author.conflict_type.replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3 font-mono text-sm">{author.paper_id}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Reviewer Results */}
        {results.length > 0 && (
          <div className="glass-card p-8 rounded-2xl mb-8 animate-slide-up">
            <h2 className="text-2xl font-bold mb-6 text-accent">
              🏆 Top Ranked Reviewers
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left p-4 font-semibold">Author</th>
                    <th className="text-left p-4 font-semibold">Score</th>
                    <th className="text-left p-4 font-semibold">Domain</th>
                    <th className="text-left p-4 font-semibold">Author ID</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={i} className="border-b border-border/30 hover:bg-card/30 transition-colors duration-300">
                      <td className="p-4 font-medium">{r.author}</td>
                      <td className="p-4">
                        <span className="px-3 py-1 rounded-full bg-primary/20 text-primary font-semibold">
                          {r.score?.toFixed(3)}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">{r.domain || "Unknown"}</td>
                      <td className="p-4">
                        <a 
                          href={r.author_id} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary-glow transition-colors duration-300 underline decoration-primary/30 hover:decoration-primary-glow"
                        >
                          {r.author_id}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Clear and Restart */}
        {(mapping || results.length > 0) && (
          <div className="text-center animate-slide-up">
            <button 
              className="btn-danger text-lg"
              onClick={handleClearAndRestart}
            >
              🔄 Clear and Restart
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;