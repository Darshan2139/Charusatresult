import { useState } from "react";
import { Header } from "@/components/Header";
import { ScraperForm, ScraperFormData } from "@/components/ScraperForm";
import { ResultsPanel, ResultRow } from "@/components/ResultsPanel";
import { SavedResults } from "@/components/SavedResults";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { AlertCircle, CheckCircle, LogOut } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";

export default function Index() {
  const { user, signOut } = useAuth();
  const [results, setResults] = useState<ResultRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [hasResults, setHasResults] = useState(false);
  const [currentFormData, setCurrentFormData] = useState<ScraperFormData | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const generateDemoResults = (data: ScraperFormData): ResultRow[] => {
    const rows: ResultRow[] = [];

    const parseId = (id: string) => {
      const match = id.match(/(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    };

    const startNum = parseId(data.studentIdStart);
    const endNum = parseId(data.studentIdEnd);

    for (let i = startNum; i <= Math.min(startNum + 50, endNum); i++) {
      const prefix = data.studentIdStart.replace(/\d+$/, "");
      const studentId = `${prefix}${i.toString().padStart(3, "0")}`;

      rows.push({
        studentId,
        name: `Student ${i}`,
        programme: data.degree,
        semester: data.semester,
        sgpa: Math.random() * 2 + 6,
        cgpa: Math.random() * 2 + 6.5,
        backlogs: Math.random() > 0.7 ? Math.floor(Math.random() * 3) : 0,
        exam: data.exam,
        institute: data.institute,
        degree: data.degree,
        isDiploma: false,
      });
    }

    if (data.includeDiploma && data.diplomaIdStart && data.diplomaIdEnd) {
      const diplomaStart = parseId(data.diplomaIdStart);
      const diplomaEnd = parseId(data.diplomaIdEnd);

      for (let i = diplomaStart; i <= Math.min(diplomaStart + 20, diplomaEnd); i++) {
        const prefix = data.diplomaIdStart.replace(/\d+$/, "");
        const diplomaId = `${prefix}${i.toString().padStart(3, "0")}`;

        rows.push({
          studentId: diplomaId,
          name: `Diploma Student ${i}`,
          programme: `${data.degree} (Diploma)`,
          semester: data.semester,
          sgpa: Math.random() * 2 + 6,
          cgpa: Math.random() * 2 + 6.5,
          backlogs: Math.random() > 0.7 ? Math.floor(Math.random() * 3) : 0,
          exam: data.exam,
          institute: data.institute,
          degree: data.degree,
          isDiploma: true,
        });
      }
    }

    return rows;
  };

  const handleStartScraping = async (formData: ScraperFormData) => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const newResults = generateDemoResults(formData);
      setResults(newResults);
      setCurrentFormData(formData);
      setHasResults(true);
      setSuccess(
        `Successfully scraped ${newResults.length} results from ${formData.institute}`
      );

      setTimeout(() => {
        const resultsSection = document.getElementById("results-panel");
        resultsSection?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to scrape results");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveResults = async (data: { formData: ScraperFormData; results: ResultRow[] }) => {
    if (!user) {
      setError("You must be signed in to save results");
      return;
    }

    setIsSaving(true);
    try {
      const { error: insertError } = await supabase.from("result_scrapes").insert([
        {
          user_id: user.id,
          institute: data.formData.institute,
          degree: data.formData.degree,
          semester: data.formData.semester,
          exam: data.formData.exam,
          student_id_start: data.formData.studentIdStart,
          student_id_end: data.formData.studentIdEnd,
          include_diploma: data.formData.includeDiploma,
          diploma_id_start: data.formData.diplomaIdStart,
          diploma_id_end: data.formData.diplomaIdEnd,
          results_count: data.results.length,
          results_data: data.results,
        },
      ]);

      if (insertError) throw insertError;

      setSuccess(`✨ Saved ${data.results.length} results successfully!`);
      toast.success("Results saved to your account");
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to save results";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportExcel = (resultSet: ResultRow[]) => {
    const headers = [
      "Student ID",
      "Name",
      "Programme",
      "Semester",
      "SGPA",
      "CGPA",
      "Backlogs",
      "Exam",
      "Institute",
      "Degree",
    ];

    const csvContent = [
      headers.join(","),
      ...resultSet.map((row) =>
        [
          row.studentId,
          row.name,
          row.programme,
          row.semester,
          row.sgpa.toFixed(2),
          row.cgpa.toFixed(2),
          row.backlogs,
          row.exam,
          row.institute,
          row.degree,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `results-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    toast.success("Results exported successfully!");
  };

  const handleViewMarksheet = (studentId: string) => {
    setSuccess(`Opening marksheet for ${studentId}...`);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign out");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Header />

      {/* Auth User Header */}
      {user && (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 py-3 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Logged in as</p>
              <p className="font-medium text-gray-900 dark:text-white">{user.email}</p>
            </div>
            <Button
              variant="outline"
              onClick={handleSignOut}
              className="flex items-center gap-2"
            >
              <LogOut size={16} />
              Sign Out
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Alerts */}
        {error && (
          <Alert
            variant="destructive"
            className="mb-6 bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 animate-in slide-in-from-top duration-300"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-700 dark:text-red-200">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 animate-in slide-in-from-top duration-300">
            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-green-800 dark:text-green-200">
              {success}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form Section */}
          <div className="lg:col-span-2">
            {/* Form Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8 mb-8 animate-in fade-in duration-500 border border-gray-200 dark:border-gray-700">
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Search Results
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Fill in the form below to start scraping university results
                </p>
              </div>

              <ScraperForm
                onSubmit={handleStartScraping}
                isLoading={isLoading}
              />

              {isLoading && (
                <div className="mt-4 text-center">
                  <button
                    onClick={() => setIsLoading(false)}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
                  >
                    Cancel Scraping
                  </button>
                </div>
              )}
            </div>

            {/* Results Panel */}
            {hasResults && (
              <div
                id="results-panel"
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8 animate-in fade-in slide-in-from-bottom duration-500 border border-gray-200 dark:border-gray-700"
              >
                <div className="mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                    Results
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {results.length} records found
                  </p>
                </div>

                <ResultsPanel
                  results={results}
                  isLoading={isLoading}
                  isEmpty={results.length === 0}
                  formData={currentFormData || undefined}
                  onExport={handleExportExcel}
                  onSave={handleSaveResults}
                  onViewMarksheet={handleViewMarksheet}
                />
              </div>
            )}
          </div>

          {/* Sidebar - Saved Results */}
          {user && (
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sticky top-8 animate-in fade-in duration-500 border border-gray-200 dark:border-gray-700">
                <SavedResults />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
