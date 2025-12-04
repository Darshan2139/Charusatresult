import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Download,
  FileText,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ResultRow {
  studentId: string;
  name: string;
  programme: string;
  semester: number;
  sgpa: number;
  cgpa: number;
  backlogs: number;
  exam: string;
  institute: string;
  degree: string;
  isDiploma?: boolean;
}

interface ResultsPanelProps {
  results: ResultRow[];
  isLoading?: boolean;
  isEmpty?: boolean;
  formData?: {
    institute: string;
    degree: string;
    semester: number;
    exam: string;
    studentIdStart: string;
    studentIdEnd: string;
    includeDiploma: boolean;
    diplomaIdStart?: string;
    diplomaIdEnd?: string;
  };
  onExport?: (results: ResultRow[]) => void;
  onSave?: (data: any) => void;
  onViewMarksheet?: (studentId: string) => void;
}

type SortField = "sgpa" | "cgpa" | "studentId" | null;
type SortOrder = "asc" | "desc";
type FilterType = "all" | "regular" | "diploma";

export function ResultsPanel({
  results,
  isLoading = false,
  isEmpty = false,
  formData,
  onExport,
  onSave,
  onViewMarksheet,
}: ResultsPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredResults = useMemo(() => {
    let filtered = results;

    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (row) =>
          row.studentId.toLowerCase().includes(search) ||
          row.name.toLowerCase().includes(search)
      );
    }

    // Diploma filter
    if (filterType === "regular") {
      filtered = filtered.filter((row) => !row.isDiploma);
    } else if (filterType === "diploma") {
      filtered = filtered.filter((row) => row.isDiploma);
    }

    // Sort
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];

        if (typeof aVal === "string" && typeof bVal === "string") {
          return sortOrder === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
        }

        return 0;
      });
    }

    return filtered;
  }, [results, searchTerm, filterType, sortField, sortOrder]);

  const paginatedResults = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredResults.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredResults, currentPage]);

  const totalPages = Math.ceil(filteredResults.length / itemsPerPage);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown size={16} className="text-muted-foreground" />;
    }
    return (
      <ArrowUpDown
        size={16}
        className={cn(
          sortOrder === "asc" ? "rotate-0" : "rotate-180",
          "text-primary"
        )}
      />
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          <p className="mt-4 text-muted-foreground">
            Loading results... This may take a moment.
          </p>
        </div>
      </div>
    );
  }

  if (isEmpty || results.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText size={48} className="mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground mb-2">No results yet</p>
        <p className="text-sm text-muted-foreground">
          Submit the form above to start scraping results
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder="Search by ID or name..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9"
          />
        </div>

        <Select value={filterType} onValueChange={(value) => {
          setFilterType(value as FilterType);
          setCurrentPage(1);
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Students</SelectItem>
            <SelectItem value="regular">Regular Only</SelectItem>
            <SelectItem value="diploma">Diploma Only</SelectItem>
          </SelectContent>
        </Select>

        <Button
          onClick={() => onExport?.(filteredResults)}
          variant="outline"
          className="w-full"
          disabled={filteredResults.length === 0}
        >
          <Download size={16} className="mr-2" />
          Export CSV
        </Button>

        <Button
          onClick={() =>
            onSave?.({
              formData,
              results: filteredResults,
            })
          }
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
          disabled={filteredResults.length === 0}
        >
          <Save size={16} className="mr-2" />
          Save Results
        </Button>
      </div>

      {/* Results Info */}
      <div className="text-sm text-muted-foreground">
        Showing {paginatedResults.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} -{" "}
        {Math.min(currentPage * itemsPerPage, filteredResults.length)} of{" "}
        {filteredResults.length} results
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-900">
              <TableHead className="w-24">
                <button
                  onClick={() => handleSort("studentId")}
                  className="flex items-center gap-2 hover:text-primary transition"
                >
                  Student ID
                  <SortIcon field="studentId" />
                </button>
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Programme</TableHead>
              <TableHead className="text-center">Sem</TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort("sgpa")}
                  className="flex items-center gap-2 hover:text-primary transition"
                >
                  SGPA
                  <SortIcon field="sgpa" />
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort("cgpa")}
                  className="flex items-center gap-2 hover:text-primary transition"
                >
                  CGPA
                  <SortIcon field="cgpa" />
                </button>
              </TableHead>
              <TableHead className="text-center">Backlogs</TableHead>
              <TableHead>Exam</TableHead>
              <TableHead>Institute</TableHead>
              <TableHead>Degree</TableHead>
              <TableHead className="text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedResults.map((row, idx) => (
              <TableRow key={`${row.studentId}-${idx}`}>
                <TableCell className="font-medium text-sm">{row.studentId}</TableCell>
                <TableCell className="text-sm">{row.name}</TableCell>
                <TableCell className="text-sm">{row.programme}</TableCell>
                <TableCell className="text-center text-sm">{row.semester}</TableCell>
                <TableCell className="text-sm font-medium">{row.sgpa.toFixed(2)}</TableCell>
                <TableCell className="text-sm font-medium">{row.cgpa.toFixed(2)}</TableCell>
                <TableCell className="text-center text-sm">{row.backlogs}</TableCell>
                <TableCell className="text-sm">{row.exam}</TableCell>
                <TableCell className="text-sm">{row.institute}</TableCell>
                <TableCell className="text-sm">{row.degree}</TableCell>
                <TableCell className="text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewMarksheet?.(row.studentId)}
                  >
                    <FileText size={16} />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={16} />
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
