import React, { useState, useEffect } from "react";

function App() {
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
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false);
  const [isDomainComplete, setIsDomainComplete] = useState(false);
  const [lastResponseKeys, setLastResponseKeys] = useState(null);
  
  const domains = [
    "Social Sciences",
    "Physical Sciences", 
    "Health Sciences",
    "Life Sciences"
  ];

  // Scroll animation observer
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
  }, [mapping, results]);

  const handleSubmit = async () => {
    console.log("🚀 Starting classification...");
    setIsButtonClicked(true);
    try {
      console.log("📤 Sending request to backend...");
      const res = await fetch("https://peer-match--expertise-api-flask-server.modal.run/run_pipeline", {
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
      setResults([]);
      setCoiResults(null);
      setIsAnalysisComplete(true);

      console.log("✅ State updated - label:", data.label, "mapping:", data.mapping);
    } catch (error) {
      console.error("❌ ERROR in handleSubmit:", error);
      alert(`Error: ${error.message}`);
    } finally {
      // Always release the spinner flag
      setIsButtonClicked(false);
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
      const res = await fetch("https://peer-match--expertise-api-flask-server.modal.run/run_pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ manuscript, authors, institutions, domain: selectedDomain }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      console.log("📦 Domain analysis response:", data);
      setLastResponseKeys(Object.keys(data || {}));

      // --- Safe guards for table rendering ---
      const authorsArr = Array.isArray(data.authors) ? data.authors : [];
      setResults(authorsArr);

      const cr = data.coi_results ?? {};
      const direct_conflicts = Array.isArray(cr.direct_conflicts) ? cr.direct_conflicts : [];
      const coworker_conflicts = Array.isArray(cr.coworker_conflicts) ? cr.coworker_conflicts : [];
      const rejected_authors = Array.isArray(cr.rejected_authors) ? cr.rejected_authors : [];

      setCoiResults({
        total_checked: typeof cr.total_checked === 'number' ? cr.total_checked : authorsArr.length,
        total_rejected: typeof cr.total_rejected === 'number' ? cr.total_rejected : rejected_authors.length,
        direct_conflicts,
        coworker_conflicts,
        rejected_authors,
      });

      setIsDomainComplete(true);
    } catch (error) {
      console.error("ERROR", error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsDomainAnalysisClicked(false);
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
    setIsAnalysisComplete(false);
    setIsDomainComplete(false);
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
    <div className="min-h-screen font-sans">
      {/* Modern Floating Background Elements */}
      <div className="floating-elements">
        <div className="element-1"></div>
        <div className="element-2"></div>
        <div className="element-3"></div>
      </div>
      
      {/* Hero Section */}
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
          
          <p className="text-xl text-foreground mb-12 max-w-4xl mx-auto leading-relaxed font-serif opacity-80">
            A platform has been developed to streamline editors' workflows by enhancing their peer-reviewer database management. 
            Built on comprehensive data spanning 2020-2024, the platform analyzes research abstracts, automatically classifies them by subject area,
            evaluates authors' credentials and expertise, detects potential conflicts of interest, and generates suggestions for suitable peer-reviewers based on these analyses.
          </p>

          {/* Instructions Card */}
          <div className="glass-card p-10 rounded-3xl max-w-4xl mx-auto mb-16 slide-up-panel">
            <div className="flex items-center justify-center mb-8">
              <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
              <h3 className="text-2xl font-serif font-semibold mx-6 text-primary">Platform Instructions</h3>
              <div className="w-16 h-1 bg-gradient-to-r from-secondary to-primary rounded-full"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              <div className="space-y-6">
                <div className="flex items-start gap-4 scroll-reveal-left stagger-1">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-xl flex items-center justify-center text-sm font-bold">1</div>
                  <div>
                    <h4 className="font-serif font-semibold text-lg mb-2">Submit Manuscript</h4>
                    <p className="text-muted-foreground">Enter your research abstract in the text field below</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 scroll-reveal-left stagger-2">
                  <div className="flex-shrink-0 w-10 h-10 bg-secondary text-secondary-foreground rounded-xl flex items-center justify-center text-sm font-bold">2</div>
                  <div>
                    <h4 className="font-serif font-semibold text-lg mb-2">Author Information</h4>
                    <p className="text-muted-foreground">Provide author names and institutional affiliations, comma separated</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4 scroll-reveal-right stagger-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-accent text-accent-foreground rounded-xl flex items-center justify-center text-sm font-bold">3</div>
                  <div>
                    <h4 className="font-serif font-semibold text-lg mb-2">Analyze & Classify</h4>
                    <p className="text-muted-foreground">Run classification to categorize your manuscript by filed and domain</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 scroll-reveal-right stagger-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-xl flex items-center justify-center text-sm font-bold">4</div>
                  <div>
                    <h4 className="font-serif font-semibold text-lg mb-2">Find Reviewers</h4>
                    <p className="text-muted-foreground">Select your domain and receive reviewer recommendations</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
                <p className="text-sm text-muted-foreground mt-2 italic">Separated by comma</p>
              </div>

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
                <p className="text-sm text-muted-foreground mt-2 italic">Separated by comma</p>
              </div>
            </div>

            <div className="pt-6 scroll-reveal stagger-3">
              <button 
                className={`w-full ${isAnalysisComplete ? 'btn-success' : 'btn-primary'} text-xl py-6`}
                onClick={handleSubmit}
                disabled={!manuscript || !authors || !institutions}
              >
                {isAnalysisComplete ? (
                  "Complete"
                ) : isButtonClicked ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="spinner"></div>
                    Loading...
                  </div>
                ) : (
                  "Run Classification"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Classification Results */}
        {mapping && (
          <div className="glass-card p-12 rounded-3xl mb-12 slide-up-panel">
            <div className="flex items-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-secondary">Classification Results</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-secondary/20 to-transparent ml-6"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-card to-card/50 p-6 rounded-2xl border border-border/30 scroll-reveal-left stagger-1">
                <div className="text-sm font-medium text-muted-foreground mb-2">Topic Classification</div>
                <div className="font-serif font-bold text-xl text-primary mb-1">{mapping.topic_id}</div>
                <div className="text-base font-medium">{mapping.matched_topic_name}</div>
              </div>
              
              <div className="bg-gradient-to-br from-card to-card/50 p-6 rounded-2xl border border-border/30 scroll-reveal stagger-2">
                <div className="text-sm font-medium text-muted-foreground mb-2">Research Field</div>
                <div className="font-serif font-bold text-xl text-secondary mb-1">{mapping.subfield_name}</div>
                <div className="text-base font-medium">{mapping.field_name}</div>
              </div>
              
              <div className="bg-gradient-to-br from-card to-card/50 p-6 rounded-2xl border border-border/30 scroll-reveal-right stagger-3">
                <div className="text-sm font-medium text-muted-foreground mb-2">Academic Domain</div>
                <div className="font-serif font-bold text-xl text-accent mb-1">{mapping.domain_name}</div>
              </div>
              
              {Array.isArray(mapping.keywords) && mapping.keywords.length > 0 && (
                <div className="bg-gradient-to-br from-card to-card/50 p-6 rounded-2xl border border-border/30 md:col-span-2 lg:col-span-2 scroll-reveal-left stagger-4">
                  <div className="text-sm font-medium text-muted-foreground mb-2">Research Keywords</div>
                  <div className="flex flex-wrap gap-2">
                    {mapping.keywords.map((keyword, index) => (
                      <span key={index} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {mapping.summary && (
                <div className="bg-gradient-to-br from-card to-card/50 p-6 rounded-2xl border border-border/30 lg:col-span-3 scroll-reveal-right stagger-4">
                  <div className="text-sm font-medium text-muted-foreground mb-2">Classification Summary</div>
                  <div className="text-base leading-relaxed font-serif">{mapping.summary}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Domain Selection */}
        {showDomainSelection && (
          <div className="glass-card p-12 rounded-3xl mb-12 slide-up-panel">
            <div className="flex items-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-accent">Reviewer Discovery</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-accent/20 to-transparent ml-6"></div>
            </div>
            
            <div className="bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5 border border-primary/20 rounded-2xl p-8 mb-10 scroll-reveal-left">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center flex-shrink-0 animate-pulse-soft">
                  <span className="text-xl">📚</span>
                </div>
                <div>
                  <h3 className="font-serif font-semibold text-xl mb-3 text-primary">Ready for Reviewer Matching</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Your manuscript has been successfully classified. Please select an academic domain below to discover 
                    qualified reviewers with expertise in your research area. Our algorithm will analyze reviewer 
                    profiles and automatically screen for conflicts of interest.
                  </p>
                </div>
              </div>
            </div>
            
            <h3 className="text-xl font-serif font-semibold mb-6 text-foreground scroll-reveal-right">
              Select Academic Domain:
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              {domains.map((domain, index) => (
                <label 
                  key={domain} 
                  className={`flex items-center gap-4 p-6 rounded-2xl border-2 cursor-pointer transition-all duration-500 
                    scroll-reveal ${index % 2 === 0 ? 'scroll-reveal-left' : 'scroll-reveal-right'} stagger-${(index % 4) + 1}
                    ${selectedDomain === domain 
                      ? 'border-primary bg-gradient-to-r from-primary/10 to-secondary/10 shadow-lg'
                      : selectedDomain && selectedDomain !== domain 
                      ? 'border-border/20 bg-gray-100/50 opacity-50 cursor-not-allowed'
                      : 'border-border/50 hover:border-primary/30 hover:bg-primary/5 cursor-pointer'}`}
                >
                  <input
                    type="radio"
                    name="domain-selection"
                    value={domain}
                    checked={selectedDomain === domain}
                    disabled={selectedDomain && selectedDomain !== domain}
                    onChange={() => {
                      if (!selectedDomain) {
                        setSelectedDomain(domain);
                      }
                    }}
                    className="w-5 h-5 text-primary border-2 border-primary/30 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <span className={`font-serif font-medium text-lg ${selectedDomain && selectedDomain !== domain ? 'text-gray-400' : ''}`}>
                    {domain}
                  </span>
                </label>
              ))}
            </div>
            
            <div className="scroll-reveal">
              <button 
                className={`w-full ${isDomainComplete ? 'btn-success' : isDomainAnalysisClicked ? 'btn-secondary' : 'btn-secondary'} text-xl py-6`}
                onClick={handleDomainAnalysis}
                disabled={!selectedDomain || isDomainAnalysisClicked}
              >
                {isDomainComplete ? (
                  "Complete"
                ) : isDomainAnalysisClicked ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="spinner"></div>
                    Loading...
                  </div>
                ) : (
                  "Find reviewers"
                )}
              </button>
            </div>
          </div>
        )}

        {isDomainComplete && Array.isArray(results) && results.length === 0 && (
          <div className="glass-card p-8 rounded-3xl mb-12 border border-warning/30">
            <h3 className="text-xl font-serif font-semibold mb-2 text-warning">No reviewer rows parsed</h3>
            <p className="text-muted-foreground">
              The request succeeded but the response did not contain a recognized authors array. Fields present: {Array.isArray(lastResponseKeys) ? lastResponseKeys.join(', ') : '—'}
            </p>
          </div>
        )}

        {/* COI Analysis Results */}
        {Array.isArray(results) && results.length > 0 && coiResults && (
          <div className="glass-card p-12 rounded-3xl mb-12 slide-up-panel">
            <div className="flex items-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-warning">Conflict of Interest Analysis</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-warning/20 to-transparent ml-6"></div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-10">
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6 rounded-2xl text-center scroll-reveal-left stagger-1">
                <div className="text-3xl font-bold text-primary font-serif">{coiResults?.total_checked ?? 0}</div>
                <div className="text-sm text-muted-foreground font-medium mt-1">Total Evaluated</div>
              </div>
              <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 p-6 rounded-2xl text-center scroll-reveal-left stagger-2">
                <div className="text-3xl font-bold text-destructive font-serif">{coiResults?.total_rejected ?? 0}</div>
                <div className="text-sm text-muted-foreground font-medium mt-1">Conflicts Found</div>
              </div>
              <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 p-6 rounded-2xl text-center scroll-reveal stagger-3">
                <div className="text-3xl font-bold text-destructive font-serif">{coiResults?.direct_conflicts?.length ?? 0}</div>
                <div className="text-sm text-muted-foreground font-medium mt-1">Direct</div>
              </div>
              <div className="bg-gradient-to-br from-accent/10 to-accent/5 p-6 rounded-2xl text-center scroll-reveal-right stagger-1">
                <div className="text-3xl font-bold text-accent font-serif">{coiResults?.coworker_conflicts?.length ?? 0}</div>
                <div className="text-sm text-muted-foreground font-medium mt-1">Institutional</div>
              </div>
            </div>
            
            {coiResults?.rejected_authors?.length > 0 && (
              <div className="bg-gradient-to-br from-destructive/5 to-warning/5 border border-destructive/20 rounded-2xl p-8 scroll-reveal">
                <h3 className="text-xl font-serif font-semibold mb-6 text-destructive flex items-center gap-3">
                  <span className="w-6 h-6 bg-destructive rounded-full flex items-center justify-center text-destructive-foreground text-sm">!</span>
                  Excluded Reviewers
                </h3>
                <div className="overflow-x-auto">
                  <table className="academic-table table-fixed w-full" aria-label="Excluded reviewers due to conflicts">
                    <thead>
                      <tr>
                        <th scope="col" className="font-serif">Author Name</th>
                        <th scope="col" className="font-serif">Conflict Type</th>
                        <th scope="col" className="font-serif">Reference ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coiResults.rejected_authors.map((author, i) => (
                        <tr key={author.paper_id || author.author || i}>
                          <td className="font-medium break-all">{author.author}</td>
                          <td>
                            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                              author.conflict_type === 'direct' ? 'bg-destructive/20 text-destructive' :
                              author.conflict_type === 'coworker' ? 'bg-accent/20 text-accent' :
                              'bg-primary/20 text-primary'
                            }`}>
                              {(author.conflict_type || '').replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td className="font-mono text-sm text-muted-foreground break-all">{author.paper_id}</td>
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
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-yellow-100 p-4 mb-4 rounded border">
            <h4 className="font-bold">🔍 Debug Info:</h4>
            <p>Results length: {Array.isArray(results) ? results.length : 0}</p>
            <p>Is array: {Array.isArray(results) ? 'Yes' : 'No'}</p>
            <p>Domain complete: {isDomainComplete ? 'Yes' : 'No'}</p>
            <p>COI total checked: {coiResults?.total_checked ?? 'N/A'}</p>
            {Array.isArray(results) && results.length > 0 && (
              <p>First author: {results[0]?.author || 'N/A'}</p>
            )}
          </div>
        )}

        {Array.isArray(results) && results.length > 0 && (
          <div className="glass-card p-12 rounded-3xl mb-12 scroll-reveal">
            <div className="flex items-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-accent">Recommended Reviewers</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-accent/20 to-transparent ml-6"></div>
            </div>
            
            <div className="bg-gradient-to-r from-accent/5 to-secondary/5 border border-accent/20 rounded-2xl p-8 mb-10 scroll-reveal-left">
              <p className="text-muted-foreground text-lg leading-relaxed font-serif">
                The following researchers have been matched for your manuscript. 
              </p>
            </div>
            
            <div className="overflow-x-auto scroll-reveal-right">
              <table className="academic-table table-fixed w-full" aria-label="Recommended reviewers">
                <thead>
                  <tr>
                    <th scope="col" className="font-serif">Name</th>
                    <th scope="col" className="font-serif">Score</th>
                    <th scope="col" className="font-serif">Domain</th>
                    <th scope="col" className="font-serif">Profile</th>
                    <th scope="col" className="font-serif">ORCID</th>
                    <th scope="col" className="font-serif">Paper</th>
                    <th scope="col" className="font-serif">H-index</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => {
                    const score = typeof r.score === 'number' ? r.score : 0;
                    const scorePct = Math.min(Math.max(score * 100, 0), 100);
                    return (
                      <tr key={r.orcid || r.author_id || `${r.author}-${i}`} className={`scroll-reveal stagger-${(i % 4) + 1}`}>
                        <td className="font-semibold text-lg break-all">{r.author}</td>
                        <td>
                          <div className="flex items-center gap-3">
                            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-bold text-sm">
                              {typeof r.score === 'number' ? score.toFixed(3) : '—'}
                            </span>
                            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000"
                                style={{ width: `${scorePct}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="text-muted-foreground font-medium">{r.domain || "Unknown"}</td>
                        <td className="break-all">
                          {r.author_id ? (
                            <a 
                              href={r.author_id} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-primary hover:text-secondary transition-colors duration-300 font-medium underline decoration-primary/30 hover:decoration-secondary"
                            >
                              View Profile
                              <span className="text-xs">↗</span>
                            </a>
                          ) : (
                            <span className="text-muted-foreground italic">N/A</span>
                          )}
                        </td>
                        <td className="break-all">
                          {r.orcid ? (
                            <a 
                              href={r.orcid}
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors duration-300 font-medium underline decoration-secondary/30 hover:decoration-primary font-mono text-sm"
                            >
                              {r.orcid}
                              <span className="text-xs">↗</span>
                            </a>
                          ) : (
                            <span className="text-muted-foreground italic">N/A</span>
                          )}
                        </td>
                        <td className="break-all">
                          {r.paper_id ? (
                            <a 
                              href={r.paper_id}
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-accent hover:text-primary transition-colors duration-300 font-medium underline decoration-accent/30 hover:decoration-primary font-mono text-sm"
                            >
                              View Paper
                              <span className="text-xs">↗</span>
                            </a>
                          ) : (
                            <span className="text-muted-foreground italic">N/A</span>
                          )}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-accent/20 to-secondary/20 text-accent font-bold text-sm">
                              {typeof r.h_index === 'number' ? r.h_index : 0}
                            </span>
                            {typeof r.h_index === 'number' && r.h_index > 50 && (
                              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-semibold">
                                High Impact
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Clear and Restart */}
        {(mapping || (Array.isArray(results) && results.length > 0)) && (
          <div className="text-center scroll-reveal">
            <button 
              className="btn-danger text-xl px-12 py-6"
              onClick={handleClearAndRestart}
            >
              Reset Analysis
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;