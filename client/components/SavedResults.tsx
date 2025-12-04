import { useState, useEffect } from "react";
import { supabase, ResultData } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trash2, Download, ChevronRight, Calendar, Database } from "lucide-react";
import { cn } from "@/lib/utils";

interface SavedResultsProps {
  onLoadResults?: (data: ResultData) => void;
}

export function SavedResults({ onLoadResults }: SavedResultsProps) {
  const { user } = useAuth();
  const [savedResults, setSavedResults] = useState<ResultData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchSavedResults();
    }
  }, [user]);

  const fetchSavedResults = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("result_scrapes")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSavedResults(data || []);
    } catch (error) {
      console.error("Error fetching saved results:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteResult = async (id: string) => {
    try {
      const { error } = await supabase
        .from("result_scrapes")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setSavedResults(savedResults.filter((r) => r.id !== id));
    } catch (error) {
      console.error("Error deleting result:", error);
    }
  };

  const exportToCSV = (result: ResultData) => {
    if (!result.results_data || typeof result.results_data !== "object") return;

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

    const data = Array.isArray(result.results_data) ? result.results_data : [];

    const csvContent = [
      headers.join(","),
      ...data.map((row: any) =>
        [
          row.studentId || "",
          row.name || "",
          row.programme || "",
          row.semester || "",
          row.sgpa?.toFixed(2) || "",
          row.cgpa?.toFixed(2) || "",
          row.backlogs || "",
          row.exam || "",
          row.institute || "",
          row.degree || "",
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `results-${result.created_at.split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (savedResults.length === 0) {
    return (
      <div className="text-center py-12">
        <Database size={48} className="mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500 mb-2">No saved results yet</p>
        <p className="text-sm text-gray-400">
          Scrape results and save them to see them here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Recent Scrapes
      </h3>
      <div className="grid gap-3 max-h-96 overflow-y-auto">
        {savedResults.map((result) => (
          <Card
            key={result.id}
            className="p-4 hover:shadow-lg transition-all duration-300 transform hover:scale-102 cursor-pointer group border-l-4 border-l-blue-600 animate-in fade-in slide-in-from-bottom duration-500"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <p className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  {result.institute} — {result.degree}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Semester {result.semester} • {result.exam}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => exportToCSV(result)}
                  className="hover:bg-blue-100 dark:hover:bg-blue-900"
                >
                  <Download size={16} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteResult(result.id)}
                  className="hover:bg-red-100 dark:hover:bg-red-900 text-red-600"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Calendar size={14} />
                {new Date(result.created_at).toLocaleDateString()}
              </div>
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 px-2 py-1 rounded">
                {result.results_count} results
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
